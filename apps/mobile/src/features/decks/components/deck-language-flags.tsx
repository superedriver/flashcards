import { useMemo } from 'react'
import { View } from 'react-native'
import { useTheme } from 'tamagui'

import { useLanguagesQuery } from '@/graphql/generated'
import { LanguageFlag } from '@/ui/components'
import { AppText } from '@/ui/primitives'

type DeckLanguageFlagsProps = {
  sourceLanguage?: string | null
  targetLanguage?: string | null
  flagSize?: number
}

export function DeckLanguageFlags({
  sourceLanguage,
  targetLanguage,
  flagSize = 18,
}: DeckLanguageFlagsProps) {
  const theme = useTheme()
  const { data } = useLanguagesQuery()

  const flagByCode = useMemo(() => {
    const map = new Map<string, string>()

    for (const language of data?.languages ?? []) {
      map.set(language.code, language.flag)
    }

    return map
  }, [data?.languages])

  if (!targetLanguage && !sourceLanguage) {
    return null
  }

  const targetFlag = targetLanguage ? (flagByCode.get(targetLanguage) ?? targetLanguage) : '—'
  const sourceFlag = sourceLanguage ? (flagByCode.get(sourceLanguage) ?? sourceLanguage) : '—'

  return (
    <View
      accessibilityLabel={`${targetLanguage ?? ''} → ${sourceLanguage ?? ''}`}
      style={{ alignItems: 'center', flexDirection: 'row', gap: 6 }}
    >
      <LanguageFlag flag={targetFlag} size={flagSize} />
      <AppText style={{ color: theme.appTextMuted.get(), fontSize: Math.max(12, flagSize - 6) }}>
        →
      </AppText>
      <LanguageFlag flag={sourceFlag} size={flagSize} />
    </View>
  )
}
