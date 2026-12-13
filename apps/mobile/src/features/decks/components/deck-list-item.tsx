import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Platform, Pressable, useWindowDimensions, View } from 'react-native'
import { useTheme } from 'tamagui'

import { DeckOrigin, type DecksPageQuery } from '@/graphql/generated'
import { AppText } from '@/ui/primitives'
import { getDeckSectionGridItemStyle } from '@/ui/utils/responsive'

import { DeckLanguageFlags } from './deck-language-flags'
import { DeckLearningStatsCompact, useDeckDueCount } from './deck-learning-stats-compact'
import { DeckStartPlayButton } from './deck-start-play-button'
import { DeckStatusBadge } from './deck-status-badge'

type DecksPageDeck = DecksPageQuery['decksPage']['ownDecks'][number]

export type DeckCardSection = 'own' | 'group' | 'public' | 'noLanguage'

type DeckListItemProps = {
  deck:
    | DecksPageDeck
    | {
        id: string
        title: string
        description?: string | null
        visibility: DecksPageDeck['visibility']
        moderationStatus: DecksPageDeck['moderationStatus']
        isOfficial?: boolean
        origin?: DeckOrigin
        targetLanguage?: string | null
        sourceLanguage?: string | null
      }
  layout?: 'rail' | 'fill'
  section?: DeckCardSection
}

function CardBadge({
  deck,
  section,
}: {
  deck: DeckListItemProps['deck']
  section: DeckCardSection
}) {
  if (section === 'group') {
    return (
      <DeckStatusBadge
        moderationStatus={deck.moderationStatus}
        presentation="shared"
        visibility={deck.visibility}
      />
    )
  }

  if (section === 'public') {
    return (
      <DeckStatusBadge
        isOfficial={Boolean(deck.isOfficial)}
        moderationStatus={deck.moderationStatus}
        presentation="catalog"
        visibility={deck.visibility}
      />
    )
  }

  return (
    <DeckStatusBadge
      compact
      hideApproved
      moderationStatus={deck.moderationStatus}
      visibility={deck.visibility}
    />
  )
}

const TITLE_SLOT_HEIGHT = 48
const TITLE_LINE_HEIGHT = 24

function OwnFooter({ deckId }: { deckId: string }) {
  const { t } = useTranslation()
  const theme = useTheme()
  const dueCount = useDeckDueCount(deckId)

  return (
    <View
      style={{
        alignItems: 'center',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        justifyContent: 'space-between',
        minHeight: 30,
        width: '100%',
      }}
    >
      {dueCount > 0 ? (
        <View
          style={{
            backgroundColor: theme.appInfoBg.get(),
            borderRadius: 8,
            flexShrink: 0,
            paddingHorizontal: 8,
            paddingVertical: 5,
          }}
        >
          <AppText style={{ color: theme.appPrimary.get(), fontSize: 11, fontWeight: '600' }}>
            {t('decks.learningCounters.due', { count: dueCount })}
          </AppText>
        </View>
      ) : (
        <View />
      )}
    </View>
  )
}

function ViewFooter() {
  const { t } = useTranslation()
  const theme = useTheme()

  return (
    <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'flex-end' }}>
      <AppText style={{ color: theme.appPrimary.get(), fontSize: 13, fontWeight: '600' }}>
        {t('decks.sections.view')}
      </AppText>
    </View>
  )
}

export function DeckListItem({ deck, layout = 'rail', section = 'own' }: DeckListItemProps) {
  const { t } = useTranslation()
  const theme = useTheme()
  const router = useRouter()
  const { width } = useWindowDimensions()

  const href = deck.origin === DeckOrigin.Public ? `/public/${deck.id}` : `/decks/${deck.id}`
  const isRail = layout === 'rail'
  const showOrigin = section === 'noLanguage' && Boolean(deck.origin)

  return (
    <View
      style={isRail ? getDeckSectionGridItemStyle(width) : { position: 'relative', width: '100%' }}
    >
      <View
        style={[
          {
            backgroundColor: theme.appCard.get(),
            borderColor: theme.appBorder.get(),
            borderRadius: 12,
            borderWidth: 1,
            boxShadow: '0 1px 3px rgba(16, 24, 40, 0.08)',
            elevation: 2,
            flex: isRail ? 1 : undefined,
            minHeight: isRail ? undefined : 180,
            overflow: 'hidden',
            padding: section === 'own' ? 10 : 12,
          },
          isRail ? { flex: 1 } : undefined,
        ]}
      >
        <Pressable accessibilityRole="button" style={{ flex: 1 }} onPress={() => router.push(href)}>
          <View
            style={{
              alignItems: 'center',
              flexDirection: 'row',
              gap: 8,
              justifyContent: 'space-between',
              marginBottom: section === 'own' ? 4 : 8,
            }}
          >
            <View
              style={{ alignItems: 'center', flex: 1, flexDirection: 'row', gap: 8, minWidth: 0 }}
            >
              {showOrigin ? (
                <AppText
                  style={{
                    backgroundColor: theme.appSubtle.get(),
                    borderRadius: 6,
                    color: theme.appText.get(),
                    flexShrink: 0,
                    fontSize: 11,
                    fontWeight: '700',
                    overflow: 'hidden',
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                  }}
                >
                  {t(`decks.sections.origin.${deck.origin}`)}
                </AppText>
              ) : null}
              <DeckLanguageFlags
                flagSize={18}
                sourceLanguage={deck.sourceLanguage}
                targetLanguage={deck.targetLanguage}
              />
            </View>
            <CardBadge deck={deck} section={section} />
          </View>

          <View
            style={{
              height: TITLE_SLOT_HEIGHT,
              justifyContent: 'flex-start',
              marginBottom: section === 'own' ? 8 : 10,
            }}
          >
            <AppText
              ellipsizeMode="tail"
              numberOfLines={2}
              title={Platform.OS === 'web' ? deck.title : undefined}
              style={{ fontSize: 20, fontWeight: '700', lineHeight: TITLE_LINE_HEIGHT }}
            >
              {deck.title}
            </AppText>
          </View>

          {section !== 'own' ? (
            <View style={{ backgroundColor: theme.appBorder.get(), height: 1, marginBottom: 10 }} />
          ) : null}

          {section === 'own' ? (
            <View style={{ gap: 12, width: '100%' }}>
              <DeckLearningStatsCompact deckId={deck.id} />
              <OwnFooter deckId={deck.id} />
            </View>
          ) : null}

          {section === 'group' ? (
            <View style={{ gap: 12 }}>
              <AppText style={{ color: theme.appTextSecondary.get(), fontSize: 13 }}>
                {t('decks.sections.sharedHint')}
              </AppText>
              <ViewFooter />
            </View>
          ) : null}

          {section === 'public' ? <ViewFooter /> : null}

          {section === 'noLanguage' ? (
            <View style={{ gap: 12 }}>
              <AppText style={{ color: theme.appWarning.get(), fontSize: 13, fontWeight: '600' }}>
                {t('decks.sections.languageNotSelected')}
              </AppText>
              <ViewFooter />
            </View>
          ) : null}
        </Pressable>

        {section === 'own' ? (
          <View
            style={{
              alignItems: 'flex-end',
              bottom: 10,
              pointerEvents: 'box-none',
              position: 'absolute',
              right: 10,
            }}
          >
            <DeckStartPlayButton deckId={deck.id} />
          </View>
        ) : null}
      </View>
    </View>
  )
}
