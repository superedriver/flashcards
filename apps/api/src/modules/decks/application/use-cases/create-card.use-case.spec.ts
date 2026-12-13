import { jest } from '@jest/globals';
import { ErrorCodes } from '../../../../common/errors';
import { AuthUser } from '../../../auth/domain/types';
import { Card, Deck } from '../../domain/types';
import {
  CreateCardInput,
  LiveDuplicateCard,
} from '../ports/card-repository.port';
import { CreateCardUseCase } from './create-card.use-case';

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
    visibility: 'PRIVATE',
    moderationStatus: 'NONE',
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

const card: Card = {
  id: 'card-1',
  deckId: 'deck-1',
  front: 'hola',
  back: 'hello',
  example: null,
  notes: null,
  position: 0,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  deletedAt: null,
};

function createUseCase(
  deck: Deck | null,
  options?: { liveDuplicates?: LiveDuplicateCard[] },
) {
  const countByDeckId = jest.fn().mockResolvedValue(2);
  const findLiveDuplicatesForOwner = jest
    .fn()
    .mockResolvedValue(options?.liveDuplicates ?? []);
  const create = jest
    .fn<(input: CreateCardInput) => Promise<Card>>()
    .mockImplementation((input) =>
      Promise.resolve({
        ...card,
        ...input,
        example: input.example ?? null,
        notes: input.notes ?? null,
      }),
    );
  const createInitialIfMissing = jest.fn().mockResolvedValue({
    id: 'review-1',
    userId: 'owner-1',
    cardId: 'card-1',
    learningStep: 0,
    longReviewSuccessCount: 0,
    dueAt: new Date(),
    lastReviewedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const useCase = new CreateCardUseCase(
    {
      create: jest.fn(),
      findById: jest.fn().mockResolvedValue(deck),
      findByOwner: jest.fn(),
      update: jest.fn(),
      softDelete: jest.fn(),
      publish: jest.fn(),
      unpublish: jest.fn(),
      findPublicApprovedById: jest.fn(),
      searchPublicApproved: jest.fn(),
      createCopiedDeck: jest.fn(),
      countByOwnerAndTargetLanguage: jest.fn(),
    },
    {
      create,
      findById: jest.fn(),
      findByDeckId: jest.fn(),
      findLiveDuplicatesForOwner,
      update: jest.fn(),
      softDelete: jest.fn(),
      softDeleteByDeckId: jest.fn(),
      countByDeckId,
      createMany: jest.fn(),
    },
    {
      findByUserAndCard: jest.fn(),
      findDueCardIdsForDeck: jest.fn(),
      findDueCardIdsForOwnDecksWithTargetLanguage: jest.fn(),
      findDueCandidatesForDeck: jest.fn(),
      findDueCandidatesForOwnDecksWithTargetLanguage: jest.fn(),
      countReviewedForDeck: jest.fn(),
      countDueForDeck: jest.fn(),
      countDueForUser: jest.fn(),
      countDueForOwnDecksWithTargetLanguage: jest.fn(),
      countLearningGroupsForDeck: jest.fn(),
      countLearningGroupsForOwnDecksWithTargetLanguage: jest.fn(),
      findNextDueAtForDeck: jest.fn(),
      createInitialIfMissing,
      createInitialMany: jest.fn(),
      upsert: jest.fn(),
    },
  );

  return {
    useCase,
    create,
    countByDeckId,
    createInitialIfMissing,
    findLiveDuplicatesForOwner,
  };
}

describe('CreateCardUseCase', () => {
  it('throws DECK_NOT_FOUND when deck is missing', async () => {
    const { useCase } = createUseCase(null);

    await expect(
      useCase.execute({
        currentUser: owner,
        deckId: 'missing',
        front: 'hola',
        back: 'hello',
      }),
    ).rejects.toMatchObject({ code: ErrorCodes.DECK_NOT_FOUND });
  });

  it('throws DECK_FORBIDDEN for non-owner', async () => {
    const { useCase } = createUseCase(createDeck());

    await expect(
      useCase.execute({
        currentUser: otherUser,
        deckId: 'deck-1',
        front: 'hola',
        back: 'hello',
      }),
    ).rejects.toMatchObject({ code: ErrorCodes.DECK_FORBIDDEN });
  });

  it('validates front required/trim/max length', async () => {
    const { useCase } = createUseCase(createDeck());

    await expect(
      useCase.execute({
        currentUser: owner,
        deckId: 'deck-1',
        front: '   ',
        back: 'hello',
      }),
    ).rejects.toMatchObject({ code: ErrorCodes.VALIDATION_ERROR });

    await expect(
      useCase.execute({
        currentUser: owner,
        deckId: 'deck-1',
        front: 'a'.repeat(2001),
        back: 'hello',
      }),
    ).rejects.toMatchObject({ code: ErrorCodes.VALIDATION_ERROR });
  });

  it('validates back required/trim/max length', async () => {
    const { useCase } = createUseCase(createDeck());

    await expect(
      useCase.execute({
        currentUser: owner,
        deckId: 'deck-1',
        front: 'hola',
        back: '   ',
      }),
    ).rejects.toMatchObject({ code: ErrorCodes.VALIDATION_ERROR });

    await expect(
      useCase.execute({
        currentUser: owner,
        deckId: 'deck-1',
        front: 'hola',
        back: 'a'.repeat(4001),
      }),
    ).rejects.toMatchObject({ code: ErrorCodes.VALIDATION_ERROR });
  });

  it('validates example and notes max length', async () => {
    const { useCase } = createUseCase(createDeck());

    await expect(
      useCase.execute({
        currentUser: owner,
        deckId: 'deck-1',
        front: 'hola',
        back: 'hello',
        example: 'a'.repeat(4001),
      }),
    ).rejects.toMatchObject({ code: ErrorCodes.VALIDATION_ERROR });

    await expect(
      useCase.execute({
        currentUser: owner,
        deckId: 'deck-1',
        front: 'hola',
        back: 'hello',
        notes: 'a'.repeat(4001),
      }),
    ).rejects.toMatchObject({ code: ErrorCodes.VALIDATION_ERROR });
  });

  it('rejects invalid position with VALIDATION_ERROR', async () => {
    const { useCase } = createUseCase(createDeck());

    await expect(
      useCase.execute({
        currentUser: owner,
        deckId: 'deck-1',
        front: 'hola',
        back: 'hello',
        position: -1,
      }),
    ).rejects.toMatchObject({ code: ErrorCodes.VALIDATION_ERROR });
  });

  it('appends to end when position is omitted (uses countByDeckId)', async () => {
    const { useCase, create, countByDeckId } = createUseCase(createDeck());

    await useCase.execute({
      currentUser: owner,
      deckId: 'deck-1',
      front: 'hola',
      back: 'hello',
    });

    expect(countByDeckId).toHaveBeenCalledWith('deck-1');
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ position: 2 }),
    );
  });

  it('creates card with validated fields', async () => {
    const { useCase, create } = createUseCase(createDeck());

    await useCase.execute({
      currentUser: owner,
      deckId: 'deck-1',
      front: '  hola  ',
      back: '  hello  ',
      example: '  Hola!  ',
    });

    expect(create).toHaveBeenCalledWith({
      deckId: 'deck-1',
      front: 'hola',
      back: 'hello',
      example: 'Hola!',
      notes: undefined,
      position: 2,
    });
  });

  it('creates initial CardReviewState for deck owner', async () => {
    const { useCase, createInitialIfMissing } = createUseCase(createDeck());

    await useCase.execute({
      currentUser: owner,
      deckId: 'deck-1',
      front: 'hola',
      back: 'hello',
    });

    expect(createInitialIfMissing).toHaveBeenCalledWith({
      userId: 'owner-1',
      cardId: 'card-1',
    });
  });

  it('throws CARD_DUPLICATE when the pair is already in this deck', async () => {
    const { useCase, create } = createUseCase(createDeck(), {
      liveDuplicates: [
        {
          id: 'card-2',
          deckId: 'deck-1',
          deckTitle: 'Test Deck',
          front: 'hola',
          back: 'hello',
        },
      ],
    });

    await expect(
      useCase.execute({
        currentUser: owner,
        deckId: 'deck-1',
        front: 'hola',
        back: 'hello',
      }),
    ).rejects.toMatchObject({
      code: ErrorCodes.CARD_DUPLICATE,
      message: 'This card is already in this deck.',
    });

    expect(create).not.toHaveBeenCalled();
  });

  it('throws CARD_DUPLICATE when the pair is in another owned deck', async () => {
    const { useCase, create } = createUseCase(createDeck(), {
      liveDuplicates: [
        {
          id: 'card-2',
          deckId: 'deck-2',
          deckTitle: 'Travel',
          front: 'hola',
          back: 'hello',
        },
      ],
    });

    await expect(
      useCase.execute({
        currentUser: owner,
        deckId: 'deck-1',
        front: 'hola',
        back: 'hello',
      }),
    ).rejects.toMatchObject({
      code: ErrorCodes.CARD_DUPLICATE,
      message: 'This card is already in deck Travel.',
    });

    expect(create).not.toHaveBeenCalled();
  });

  it('prefers the current-deck CARD_DUPLICATE message', async () => {
    const { useCase } = createUseCase(createDeck(), {
      liveDuplicates: [
        {
          id: 'card-2',
          deckId: 'deck-2',
          deckTitle: 'Travel',
          front: 'hola',
          back: 'hello',
        },
        {
          id: 'card-3',
          deckId: 'deck-1',
          deckTitle: 'Test Deck',
          front: 'hola',
          back: 'hello',
        },
      ],
    });

    await expect(
      useCase.execute({
        currentUser: owner,
        deckId: 'deck-1',
        front: 'hola',
        back: 'hello',
      }),
    ).rejects.toMatchObject({
      code: ErrorCodes.CARD_DUPLICATE,
      message: 'This card is already in this deck.',
    });
  });
});
