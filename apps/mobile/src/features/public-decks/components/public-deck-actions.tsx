import { useRouter } from 'expo-router'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Platform, View } from 'react-native'
import { useTheme } from 'tamagui'

import { confirmAction } from '@/features/decks/utils/confirm-destructive'
import { getGraphqlErrorMessage } from '@/features/decks/utils/deck-form-utils'
import { useStudyLanguageContext } from '@/features/study-languages/hooks/use-study-language-context'
import { isPreviewSessionActiveError } from '@/features/study-languages/utils/deck-preview-utils'
import {
  useCopyPublicDeckMutation,
  usePublicDeckQuery,
  useStartPublicDeckCopyPreviewMutation,
} from '@/graphql/generated'
import { AppButton, AppText } from '@/ui/primitives'
import { ErrorState, LoadingState } from '@/ui/components'

type PublicDeckActionsProps = {
  deckId: string
}

export function PublicDeckActions({ deckId }: PublicDeckActionsProps) {
  const { t } = useTranslation()
  const theme = useTheme()
  const router = useRouter()
  const { nativeLanguage } = useStudyLanguageContext()
  const deckQuery = usePublicDeckQuery({ variables: { deckId } })
  const [copyPublicDeck, { loading: copying }] = useCopyPublicDeckMutation({
    refetchQueries: ['MyDecks', 'DecksPage'],
  })
  const [startPreview, { loading: startingPreview }] = useStartPublicDeckCopyPreviewMutation({
    refetchQueries: ['ActiveDeckPreview'],
  })
  const [feedback, setFeedback] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const isCopyingRef = useRef(false)

  const deck = deckQuery.data?.publicDeck
  const busy = copying || startingPreview

  async function runCopyOneToOne() {
    if (isCopyingRef.current || busy) {
      return
    }

    isCopyingRef.current = true
    setErrorMessage(null)
    setFeedback(null)

    try {
      const result = await copyPublicDeck({
        variables: { sourceDeckId: deckId },
      })

      const copiedDeck = result.data?.copyPublicDeck.deck

      if (!copiedDeck) {
        setErrorMessage(t('publicDecks.actions.copyError'))
        return
      }

      setFeedback(t('publicDecks.actions.copySuccess'))
      router.replace(`/decks/${copiedDeck.id}`)
    } catch (error) {
      setErrorMessage(getGraphqlErrorMessage(error, t('publicDecks.actions.copyError')))
    } finally {
      isCopyingRef.current = false
    }
  }

  async function runPreview(chosenSourceLanguage: string, discardActive = false) {
    setErrorMessage(null)
    setFeedback(null)

    try {
      const result = await startPreview({
        variables: {
          input: {
            sourceDeckId: deckId,
            chosenSourceLanguage,
            discardActive,
          },
        },
      })

      const session = result.data?.startPublicDeckCopyPreview

      if (!session) {
        setErrorMessage(t('studyLanguages.preview.startError'))
        return
      }

      router.push(`/preview/${session.id}`)
    } catch (error) {
      if (isPreviewSessionActiveError(error)) {
        confirmAction(
          t('studyLanguages.preview.activeConflictTitle'),
          t('studyLanguages.preview.activeConflictMessage'),
          () => {
            void runPreview(chosenSourceLanguage, true)
          },
        )
        return
      }

      setErrorMessage(getGraphqlErrorMessage(error, t('studyLanguages.preview.startError')))
    }
  }

  const handleCopyWithChoice = () => {
    if (!deck) {
      return
    }

    const originalSource = deck.sourceLanguage
    const canChooseNative =
      Boolean(nativeLanguage) && Boolean(originalSource) && nativeLanguage !== originalSource

    if (!canChooseNative || !nativeLanguage || !originalSource) {
      confirmAction(
        t('publicDecks.actions.copyTitle'),
        t('publicDecks.actions.copyMessage'),
        () => {
          void runCopyOneToOne()
        },
      )
      return
    }

    if (Platform.OS === 'web') {
      const keep = globalThis.confirm(
        `${t('studyLanguages.preview.copySourceTitle')}\n\n${t(
          'studyLanguages.preview.copySourceKeepMessage',
        )}`,
      )

      if (keep) {
        void runCopyOneToOne()
        return
      }

      if (globalThis.confirm(t('studyLanguages.preview.copySourceNativeMessage'))) {
        void runPreview(nativeLanguage)
      }

      return
    }

    Alert.alert(
      t('studyLanguages.preview.copySourceTitle'),
      t('studyLanguages.preview.copySourceBody'),
      [
        { style: 'cancel', text: t('common.cancel') },
        {
          text: t('studyLanguages.preview.keepOriginalSource'),
          onPress: () => {
            void runCopyOneToOne()
          },
        },
        {
          text: t('studyLanguages.preview.useNativeSource'),
          onPress: () => {
            void runPreview(nativeLanguage)
          },
        },
      ],
    )
  }

  if (deckQuery.loading) {
    return <LoadingState message={t('common.loading')} />
  }

  return (
    <View style={{ gap: 8, marginBottom: 16 }}>
      <AppText style={{ color: theme.appTextMuted.get(), fontSize: 14 }}>
        {t('publicDecks.actions.description')}
      </AppText>
      <AppButton disabled={busy || !deck} onPress={handleCopyWithChoice}>
        {busy ? t('publicDecks.actions.copying') : t('publicDecks.actions.copy')}
      </AppButton>
      {feedback ? <AppText style={{ color: theme.appSuccess.get() }}>{feedback}</AppText> : null}
      {errorMessage ? <ErrorState message={errorMessage} /> : null}
    </View>
  )
}
