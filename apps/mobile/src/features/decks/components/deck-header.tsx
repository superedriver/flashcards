import type { ReactNode } from 'react'
import type { DeckQuery } from '@/graphql/generated'
import { DeckModerationStatus, DeckVisibility } from '@/graphql/generated'
import { AppText } from '@/ui/primitives'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { useTheme } from 'tamagui'

type DeckHeaderProps = {
  deck: DeckQuery['deck']
  trailing?: ReactNode
}

export function DeckHeader({ deck, trailing }: DeckHeaderProps) {
  const { t } = useTranslation()
  const theme = useTheme()

  if (!deck) {
    return null
  }

  const isPendingPublic =
    deck.visibility === DeckVisibility.Public &&
    deck.moderationStatus === DeckModerationStatus.Pending

  return (
    <View style={{ gap: 8, marginBottom: 16 }}>
      <View
        style={{
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <AppText style={{ flex: 1, fontSize: 24, fontWeight: '700', paddingRight: 8 }}>
          {deck.title}
        </AppText>
        {trailing}
      </View>
      {deck.description ? (
        <AppText style={{ color: theme.appTextMuted.get() }}>{deck.description}</AppText>
      ) : null}
      {isPendingPublic ? (
        <AppText style={{ color: theme.appWarning.get(), fontSize: 14 }}>
          {t('decks.actions.pendingModeration')}
        </AppText>
      ) : null}
    </View>
  )
}
