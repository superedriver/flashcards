import { jest } from '@jest/globals';
import { ErrorCodes } from '../../../../common/errors';
import { AuthUser } from '../../../auth/domain/types';
import { Deck } from '../../domain/types';
import { UnpublishDeckUseCase } from './unpublish-deck.use-case';

const owner: AuthUser = {
  id: 'owner-1',
  email: 'owner@example.com',
  role: 'USER',
};

const otherUser: AuthUser = {
  id: 'other-1',
  email: 'other@example.com',
  role: 'USER',
};

function createDeck(overrides: Partial<Deck> = {}): Deck {
  return {
    id: 'deck-1',
    ownerId: 'owner-1',
    title: 'Test Deck',
    description: null,
    visibility: 'PUBLIC',
    moderationStatus: 'APPROVED',
    isOfficial: false,
    sourceDeckId: null,
    targetLanguage: null,
    sourceLanguage: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    deletedAt: null,
    ...overrides,
  };
}

function createUseCase(deck: Deck | null) {
  const unpublish = jest
    .fn()
    .mockResolvedValue(
      createDeck({ visibility: 'PRIVATE', moderationStatus: 'NONE' }),
    );

  const useCase = new UnpublishDeckUseCase({
    create: jest.fn(),
    findById: jest.fn().mockResolvedValue(deck),
    findByOwner: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
    publish: jest.fn(),
    unpublish,
    findPublicApprovedById: jest.fn(),
    searchPublicApproved: jest.fn(),
    createCopiedDeck: jest.fn(),
    countByOwnerAndTargetLanguage: jest.fn(),
  });

  return { useCase, unpublish };
}

describe('UnpublishDeckUseCase', () => {
  it('throws DECK_NOT_FOUND when deck is missing', async () => {
    const { useCase } = createUseCase(null);

    await expect(
      useCase.execute({ currentUser: owner, deckId: 'missing' }),
    ).rejects.toMatchObject({ code: ErrorCodes.DECK_NOT_FOUND });
  });

  it('throws DECK_FORBIDDEN for non-owner', async () => {
    const { useCase } = createUseCase(createDeck());

    await expect(
      useCase.execute({ currentUser: otherUser, deckId: 'deck-1' }),
    ).rejects.toMatchObject({ code: ErrorCodes.DECK_FORBIDDEN });
  });

  it('owner can unpublish deck', async () => {
    const { useCase } = createUseCase(createDeck());

    const result = await useCase.execute({
      currentUser: owner,
      deckId: 'deck-1',
    });

    expect(result.visibility).toBe('PRIVATE');
    expect(result.moderationStatus).toBe('NONE');
  });

  it('calls deckRepository.unpublish with deckId', async () => {
    const { useCase, unpublish } = createUseCase(createDeck());

    await useCase.execute({ currentUser: owner, deckId: 'deck-1' });

    expect(unpublish).toHaveBeenCalledWith({ deckId: 'deck-1' });
  });
});
