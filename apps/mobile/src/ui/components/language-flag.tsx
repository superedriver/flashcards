import { Ionicons } from '@expo/vector-icons'
import { Image } from 'react-native'
import { useTheme } from 'tamagui'

import { getFlagImage } from '@/ui/utils/flag-images'

type LanguageFlagProps = {
  flag: string
  size?: number
}

export function LanguageFlag({ flag, size = 24 }: LanguageFlagProps) {
  const theme = useTheme()
  const source = getFlagImage(flag)

  if (source) {
    return (
      <Image
        accessibilityIgnoresInvertColors
        resizeMode="contain"
        source={source}
        style={{ height: size * 0.75, width: size }}
      />
    )
  }

  return <Ionicons color={theme.appTextMuted.get()} name="globe-outline" size={size * 0.9} />
}
