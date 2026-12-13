import { jest } from '@jest/globals';
import { ErrorCodes } from '../../../../common/errors';
import { UserWithPassword } from '../../../auth/application/ports/user-repository.port';
import { UserProfile, UserSettings } from '../../domain/types';
import { GetMyAccountUseCase } from './get-my-account.use-case';

const userWithPassword: UserWithPassword = {
  id: 'user-1',
  email: 'test@example.com',
  role: 'USER',
  emailVerifiedAt: null,
  blockedAt: null,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  passwordHash: 'hashed-password',
};

const safeUser = {
  id: userWithPassword.id,
  email: userWithPassword.email,
  role: userWithPassword.role,
  emailVerifiedAt: userWithPassword.emailVerifiedAt,
  blockedAt: userWithPassword.blockedAt,
  createdAt: userWithPassword.createdAt,
  updatedAt: userWithPassword.updatedAt,
};

const profile: UserProfile = {
  id: 'profile-1',
  userId: 'user-1',
  displayName: null,
  avatarUrl: null,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

const settings: UserSettings = {
  id: 'settings-1',
  userId: 'user-1',
  interfaceLocale: 'en',
  themePreference: 'SYSTEM',
  notificationsEnabled: false,
  reminderTime: '18:00',
  timezone: 'UTC',
  audioAutoplayEnabled: false,
  lessonSize: 20,
  nativeLanguage: 'en',
  activeTargetLanguage: null,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

function createUseCase(options?: {
  user?: UserWithPassword | null;
  profile?: UserProfile | null;
  settings?: UserSettings | null;
}) {
  const findById = jest
    .fn()
    .mockResolvedValue(
      options?.user === undefined ? userWithPassword : options.user,
    );
  const findProfileByUserId = jest
    .fn()
    .mockResolvedValue(
      options?.profile === undefined ? profile : options.profile,
    );
  const createProfileForUser = jest.fn().mockResolvedValue(profile);
  const findSettingsByUserId = jest
    .fn()
    .mockResolvedValue(
      options?.settings === undefined ? settings : options.settings,
    );
  const createSettingsForUser = jest.fn().mockResolvedValue(settings);
  const myStudyLanguagesExecute = jest.fn().mockResolvedValue([]);

  const useCase = new GetMyAccountUseCase(
    {
      findById,
      findByEmail: jest.fn(),
      create: jest.fn(),
      createOAuthUser: jest.fn(),
      markEmailVerified: jest.fn(),
      updatePasswordHash: jest.fn(),
      deleteById: jest.fn(),
    },
    {
      findByUserId: findProfileByUserId,
      createForUser: createProfileForUser,
      update: jest.fn(),
    },
    {
      findByUserId: findSettingsByUserId,
      createForUser: createSettingsForUser,
      update: jest.fn(),
      findWithNotificationsEnabled: jest.fn(),
    },
    {
      execute: myStudyLanguagesExecute,
    } as never,
  );

  return {
    useCase,
    findById,
    findProfileByUserId,
    createProfileForUser,
    findSettingsByUserId,
    createSettingsForUser,
    myStudyLanguagesExecute,
  };
}

describe('GetMyAccountUseCase', () => {
  it('rejects missing user with UNAUTHORIZED', async () => {
    const { useCase } = createUseCase({ user: null });

    await expect(useCase.execute({ userId: 'missing' })).rejects.toMatchObject({
      code: ErrorCodes.UNAUTHORIZED,
    });
  });

  it('returns account for a blocked user without loading study languages', async () => {
    const blockedAt = new Date('2026-06-01T00:00:00.000Z');
    const blockedUser = { ...userWithPassword, blockedAt };
    const { useCase, myStudyLanguagesExecute } = createUseCase({
      user: blockedUser,
    });

    const result = await useCase.execute({ userId: 'user-1' });

    expect(myStudyLanguagesExecute).not.toHaveBeenCalled();
    expect(result).toEqual({
      user: { ...safeUser, blockedAt },
      profile,
      settings,
      studyLanguages: [],
      needsStudyLanguageOnboarding: false,
      hasPassword: true,
    });
  });

  it('creates profile when missing', async () => {
    const { useCase, createProfileForUser } = createUseCase({
      profile: null,
    });

    await useCase.execute({ userId: 'user-1' });

    expect(createProfileForUser).toHaveBeenCalledWith('user-1');
  });

  it('creates settings when missing', async () => {
    const { useCase, createSettingsForUser } = createUseCase({
      settings: null,
    });

    await useCase.execute({ userId: 'user-1' });

    expect(createSettingsForUser).toHaveBeenCalledWith('user-1');
  });

  it('returns MyAccount with user, profile, and settings', async () => {
    const { useCase } = createUseCase();

    const result = await useCase.execute({ userId: 'user-1' });

    expect(result).toEqual({
      user: safeUser,
      profile,
      settings,
      studyLanguages: [],
      needsStudyLanguageOnboarding: true,
      hasPassword: true,
    });
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('sets needsStudyLanguageOnboarding false when study languages exist', async () => {
    const studyLanguages = [
      {
        id: 'study-1',
        userId: 'user-1',
        languageCode: 'es',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        isActive: true,
        language: {
          code: 'es',
          englishName: 'Spanish',
          nativeName: 'Español',
          flag: '🇪🇸',
          popularSortOrder: 2,
        },
      },
    ];
    const { useCase, myStudyLanguagesExecute } = createUseCase();
    myStudyLanguagesExecute.mockResolvedValue(studyLanguages);

    const result = await useCase.execute({ userId: 'user-1' });

    expect(result.needsStudyLanguageOnboarding).toBe(false);
    expect(result.studyLanguages).toEqual(studyLanguages);
  });

  it('does not create profile or settings when they already exist', async () => {
    const { useCase, createProfileForUser, createSettingsForUser } =
      createUseCase();

    await useCase.execute({ userId: 'user-1' });

    expect(createProfileForUser).not.toHaveBeenCalled();
    expect(createSettingsForUser).not.toHaveBeenCalled();
  });
});
