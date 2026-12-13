import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { useTheme } from 'tamagui'

import { AppText } from '@/ui/primitives'

export function OrDivider() {
  const { t } = useTranslation()
  const theme = useTheme()

  return (
    <View style={{ alignItems: 'center', flexDirection: 'row', gap: 12 }}>
      <View style={{ backgroundColor: theme.appBorder.get(), flex: 1, height: 1 }} />
      <AppText style={{ color: theme.appTextMuted.get(), fontSize: 13 }}>
        {t('auth.orContinueWith')}
      </AppText>
      <View style={{ backgroundColor: theme.appBorder.get(), flex: 1, height: 1 }} />
    </View>
  )
}
