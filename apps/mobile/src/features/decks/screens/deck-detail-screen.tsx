import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useTheme } from 'tamagui'

import { CardList } from '@/features/decks/components/card-list'
import { DeckActions } from '@/features/decks/components/deck-actions'
import { DeckHeader } from '@/features/decks/components/deck-header'
import { DeckLanguageFlags } from '@/features/decks/components/deck-language-flags'
import { DeckStartReviewButton } from '@/features/decks/components/deck-start-review-button'
import { DeckStatusBadge } from '@/features/decks/components/deck-status-badge'
import { confirmDestructiveAction } from '@/features/decks/utils/confirm-destructive'
import {
  CARD_MUTATION_REFETCH_QUERIES,
  evictCardCountCache,
} from '@/features/decks/utils/card-mutation-cache'
import {
  deckNeedsLanguageAssignment,
  promptAssignLanguages,
} from '@/features/decks/utils/deck-language-gate'
import { getGraphqlErrorMessage } from '@/features/decks/utils/deck-form-utils'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { DeckLearningStatsCard } from '@/features/lessons/components/deck-learning-stats-card'
import { useRouter } from 'expo-router'
import { useDeckCardsQuery, useDeckQuery, useDeleteCardMutation } from '@/graphql/generated'
import { AppText } from '@/ui/primitives'
import { ErrorState, LoadingState, PageTitle, Screen } from '@/ui/components'

export function DeckDetailScreen() {
  const { t } = useTranslation()
  const theme = useTheme()
  const router = useRouter()
  const { deckId } = useLocalSearchParams<{ deckId: string }>()
  const { user } = useAuth()
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionFeedback, setActionFeedback] = useState<string | null>(null)

  const deckQuery = useDeckQuery({
    skip: !deckId,
    variables: { id: deckId ?? '' },
  })
  const cardsQuery = useDeckCardsQuery({
    skip: !deckId,
    variables: { deckId: deckId ?? '' },
  })
  const [deleteCard] = useDeleteCardMutation({
    awaitRefetchQueries: true,
    refetchQueries: [...CARD_MUTATION_REFETCH_QUERIES],
    update: evictCardCountCache,
  })

  const loading = deckQuery.loading || cardsQuery.loading
  const error = deckQuery.error ?? cardsQuery.error
  const deck = deckQuery.data?.deck
  const cards = cardsQuery.data?.deckCards ?? []
  const isOwner = Boolean(deck && user && deck.ownerId === user.id)

  const handleRetry = () => {
    void Promise.all([deckQuery.refetch(), cardsQuery.refetch()])
  }

  const handleDeleteCard = (cardId: string) => {
    if (!deckId) {
      return
    }

    confirmDestructiveAction(t('decks.card.deleteTitle'), t('decks.card.deleteMessage'), () => {
      void (async () => {
        setActionError(null)
        setActionFeedback(null)

        try {
          const result = await deleteCard({
            variables: { cardId },
          })

          if (!result.data?.deleteCard) {
            setActionError(t('decks.card.deleteError'))
            return
          }

          setActionFeedback(t('decks.card.deleted'))
        } catch (deleteError) {
          setActionError(getGraphqlErrorMessage(deleteError, t('decks.card.deleteError')))
        }
      })()
    })
  }

  const listHeader =
    !loading && !error && deck && deckId ? (
      <>
        <DeckHeader
          deck={deck}
          trailing={
            isOwner ? (
              <DeckStartReviewButton
                deckId={deckId}
                onPress={() => {
                  if (deckNeedsLanguageAssignment(deck)) {
                    promptAssignLanguages(() => router.push(`/decks/${deckId}/assign-languages`))
                    return
                  }

                  router.push(`/lessons/start?deckId=${deckId}`)
                }}
              />
            ) : null
          }
        />
        <DeckLearningStatsCard deckId={deckId} />
        <DeckActions deck={deck} isOwner={isOwner} />
      </>
    ) : null

  return (
    <Screen>
      <PageTitle
        afterTitle={
          deck ? (
            <DeckStatusBadge
              moderationStatus={deck.moderationStatus}
              visibility={deck.visibility}
            />
          ) : null
        }
        title={t('decks.deckDetail.title')}
        trailing={
          deck ? (
            <DeckLanguageFlags
              flagSize={22}
              sourceLanguage={deck.sourceLanguage}
              targetLanguage={deck.targetLanguage}
            />
          ) : null
        }
      />

      {loading ? <LoadingState message={t('decks.deckDetail.loading')} /> : null}
      {error ? (
        <ErrorState message={t('decks.deckDetail.loadError')} onRetry={handleRetry} />
      ) : null}
      {actionError ? <ErrorState message={actionError} /> : null}
      {actionFeedback ? (
        <AppText style={{ color: theme.appSuccess.get() }}>{actionFeedback}</AppText>
      ) : null}

      {!loading && !error && deck && deckId ? (
        <CardList
          cards={cards}
          deckId={deckId}
          isOwner={isOwner}
          listHeader={listHeader}
          onAddCard={
            isOwner
              ? () => {
                  if (deckNeedsLanguageAssignment(deck)) {
                    promptAssignLanguages(() => router.push(`/decks/${deckId}/assign-languages`))
                    return
                  }

                  router.push(`/decks/${deckId}/cards/new`)
                }
              : undefined
          }
          onDeleteCard={isOwner ? handleDeleteCard : undefined}
          sectionTitle={t('decks.deckDetail.cardsHeading')}
        />
      ) : null}
    </Screen>
  )
}
