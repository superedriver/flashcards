import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { useTheme } from 'tamagui'

import { getGraphqlErrorMessage } from '@/features/decks/utils/deck-form-utils'
import { HomeLearningCounters } from '@/features/home/components/home-learning-counters'
import { useActiveLesson } from '@/features/lessons/hooks/use-active-lesson'
import { mapGraphQlLessonCard } from '@/features/lessons/utils/map-lesson-card'
import { StudyLanguageSelector } from '@/features/study-languages/components/study-language-selector'
import { useHomeLearningProgressQuery, useStartHomeLessonMutation } from '@/graphql/generated'
import { AppText } from '@/ui/primitives'
import { EmptyState, ErrorState, LoadingState, PageTitle, Screen } from '@/ui/components'
import { buttonA11yProps } from '@/ui/utils/accessibility'

export function HomeScreen() {
  const { t } = useTranslation()
  const theme = useTheme()
  const router = useRouter()
  const { setActiveLesson } = useActiveLesson()
  const [startHomeLesson] = useStartHomeLessonMutation()
  const [isStarting, setIsStarting] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)

  const { data, error, loading, refetch } = useHomeLearningProgressQuery({
    fetchPolicy: 'cache-and-network',
  })

  const progress = data?.homeLearningProgress

  const handleStart = async () => {
    if (isStarting) {
      return
    }

    setIsStarting(true)
    setStartError(null)

    try {
      const result = await startHomeLesson({
        variables: { input: {} },
      })

      const payload = result.data?.startHomeLesson

      if (!payload) {
        setStartError(t('home.startError'))
        return
      }

      if (!payload.sessionId || payload.cards.length === 0) {
        setStartError(t('home.emptyLesson'))
        return
      }

      const cards = payload.cards.map(mapGraphQlLessonCard)

      setActiveLesson({
        cards,
        currentIndex: 0,
        deckId: payload.deckId ?? null,
        lessonSize: payload.lessonSize,
        reviewedCardIds: [],
        scope: payload.scope,
        sessionId: payload.sessionId,
      })

      router.push(`/lessons/${payload.sessionId}`)
    } catch (err) {
      setStartError(getGraphqlErrorMessage(err, t('home.startError')))
    } finally {
      setIsStarting(false)
    }
  }

  const pageTitle = <PageTitle title={t('home.title')} trailing={<StudyLanguageSelector />} />

  if (loading && !progress) {
    return (
      <Screen>
        {pageTitle}
        <LoadingState message={t('home.loading')} />
      </Screen>
    )
  }

  if (error || !progress) {
    return (
      <Screen>
        {pageTitle}
        <ErrorState message={t('home.loadError')} onRetry={() => void refetch()} />
      </Screen>
    )
  }

  const hasCards = progress.totalCardCount > 0
  const hasDue = progress.dueCount > 0
  const canStart = Boolean(progress.activeTargetLanguage) && hasDue

  return (
    <Screen scrollable>
      {pageTitle}

      <View style={{ gap: 16 }}>
        {!progress.activeTargetLanguage ? (
          <EmptyState
            actionLabel={t('home.setLanguages')}
            message={t('home.noActiveTarget')}
            onAction={() => router.push('/(tabs)/profile')}
          />
        ) : (
          <>
            {!hasCards ? (
              <View style={{ alignItems: 'center', paddingTop: 16 }}>
                <AppText
                  style={{ fontSize: 18, fontWeight: '700', marginBottom: 8, textAlign: 'center' }}
                >
                  {t('home.addCards.title')}
                </AppText>
                <AppText
                  style={{
                    color: theme.appTextMuted.get(),
                    fontSize: 15,
                    marginBottom: 24,
                    textAlign: 'center',
                  }}
                >
                  {t('home.addCards.message')}
                </AppText>
                <Pressable
                  {...buttonA11yProps(t('home.addCards.action'))}
                  onPress={() => router.push('/(tabs)/decks')}
                  style={({ pressed }) => ({
                    alignItems: 'center',
                    backgroundColor: theme.appPrimary.get(),
                    borderRadius: 10,
                    height: 48,
                    justifyContent: 'center',
                    opacity: pressed ? 0.85 : 1,
                    width: '100%',
                  })}
                >
                  <AppText
                    style={{ color: theme.appPrimaryText.get(), fontSize: 15, fontWeight: '600' }}
                  >
                    {t('home.addCards.action')}
                  </AppText>
                </Pressable>
              </View>
            ) : (
              <>
                <HomeLearningCounters
                  dueCount={progress.dueCount}
                  learnedCount={progress.learnedCount}
                  practicedCount={progress.practicedCount}
                  toLearnCount={progress.toLearnCount}
                />

                {canStart ? (
                  <Pressable
                    {...buttonA11yProps(t('home.start'))}
                    disabled={isStarting}
                    style={{
                      alignItems: 'center',
                      backgroundColor: theme.appPrimary.get(),
                      borderRadius: 8,
                      flexDirection: 'row',
                      gap: 6,
                      justifyContent: 'center',
                      opacity: isStarting ? 0.7 : 1,
                      paddingVertical: 12,
                      width: '100%',
                    }}
                    onPress={() => void handleStart()}
                  >
                    <AppText
                      style={{ color: theme.appPrimaryText.get(), fontSize: 16, fontWeight: '700' }}
                    >
                      {isStarting ? t('home.starting') : t('home.start')}
                    </AppText>
                    {isStarting ? null : (
                      <Ionicons
                        color={theme.appPrimaryText.get()}
                        name="chevron-forward"
                        size={18}
                      />
                    )}
                  </Pressable>
                ) : null}

                {!hasDue ? (
                  <EmptyState
                    actionLabel={t('home.noReviewNow.action')}
                    message={t('home.noReviewNow.message')}
                    onAction={() => router.push('/(tabs)/decks')}
                  />
                ) : null}

                {startError ? <ErrorState message={startError} /> : null}
              </>
            )}
          </>
        )}
      </View>
    </Screen>
  )
}
