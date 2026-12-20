import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/prisma';
import {
  UpdateUserSettingsInput,
  UserSettingsRepositoryPort,
} from '../../application/ports/user-settings-repository.port';
import { ThemePreference, UserSettings } from '../../domain/types';
import { toUserSettings } from '../mappers/user-settings.mapper';

@Injectable()
export class PrismaUserSettingsRepository implements UserSettingsRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findByUserId(userId: string): Promise<UserSettings | null> {
    const settings = await this.prisma.userSettings.findUnique({
      where: { userId },
    });

    return settings ? toUserSettings(settings) : null;
  }

  async createForUser(userId: string): Promise<UserSettings> {
    const settings = await this.prisma.userSettings.create({
      data: { userId },
    });

    return toUserSettings(settings);
  }

  async update(input: UpdateUserSettingsInput): Promise<UserSettings> {
    const data: {
      interfaceLocale?: string;
      themePreference?: ThemePreference;
      notificationsEnabled?: boolean;
      reminderTime?: string;
      timezone?: string;
      audioAutoplayEnabled?: boolean;
      lessonSize?: number;
      nativeLanguage?: string;
      activeTargetLanguage?: string | null;
      showAllSourceLanguages?: boolean;
    } = {};

    if (input.interfaceLocale !== undefined) {
      data.interfaceLocale = input.interfaceLocale;
    }

    if (input.themePreference !== undefined) {
      data.themePreference = input.themePreference;
    }

    if (input.notificationsEnabled !== undefined) {
      data.notificationsEnabled = input.notificationsEnabled;
    }

    if (input.reminderTime !== undefined) {
      data.reminderTime = input.reminderTime;
    }

    if (input.timezone !== undefined) {
      data.timezone = input.timezone;
    }

    if (input.audioAutoplayEnabled !== undefined) {
      data.audioAutoplayEnabled = input.audioAutoplayEnabled;
    }

    if (input.lessonSize !== undefined) {
      data.lessonSize = input.lessonSize;
    }

    if (input.nativeLanguage !== undefined) {
      data.nativeLanguage = input.nativeLanguage;
    }

    if (input.activeTargetLanguage !== undefined) {
      data.activeTargetLanguage = input.activeTargetLanguage;
    }

    if (input.showAllSourceLanguages !== undefined) {
      data.showAllSourceLanguages = input.showAllSourceLanguages;
    }

    const settings = await this.prisma.userSettings.update({
      where: { userId: input.userId },
      data,
    });

    return toUserSettings(settings);
  }

  async findWithNotificationsEnabled(): Promise<UserSettings[]> {
    const settings = await this.prisma.userSettings.findMany({
      where: {
        notificationsEnabled: true,
        user: {
          blockedAt: null,
          deletedAt: null,
        },
      },
    });

    return settings.map(toUserSettings);
  }
}
