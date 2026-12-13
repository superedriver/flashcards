import type { PublicDeckQuery } from '@/graphql/generated'
import { AppText } from '@/ui/primitives'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { useTheme } from 'tamagui'

import { DeckLanguageFlags } from '@/features/decks/components/deck-language-flags'

type PublicDeckHeaderProps = {
  cardCount: number
  deck: PublicDeckQuery['publicDeck']
}

export function PublicDeckHeader({ cardCount, deck }: PublicDeckHeaderProps) {
  const { t } = useTranslation()
  const theme = useTheme()

  if (!deck) {
    return null
  }

  return (
    <View style={{ gap: 8, marginBottom: 16 }}>
      <AppText style={{ fontSize: 24, fontWeight: '700' }}>{deck.title}</AppText>
      <DeckLanguageFlags
        flagSize={22}
        sourceLanguage={deck.sourceLanguage}
        targetLanguage={deck.targetLanguage}
      />
      {deck.isOfficial ? (
        <AppText style={{ color: theme.appLink.get() }}>
          {t('publicDecks.header.officialDeck')}
        </AppText>
      ) : null}
      {deck.description ? (
        <AppText style={{ color: theme.appTextMuted.get() }}>{deck.description}</AppText>
      ) : null}
      <AppText style={{ color: theme.appTextMuted.get() }}>
        {t('publicDecks.header.cardCount', { count: cardCount })}
      </AppText>
    </View>
  )
}
