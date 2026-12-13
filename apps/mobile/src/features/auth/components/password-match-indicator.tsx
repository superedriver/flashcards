import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { useTheme } from 'tamagui'

import { AppText } from '@/ui/primitives'

export function PasswordMatchIndicator({
  confirmPassword,
  password,
}: {
  confirmPassword: string
  password: string
}) {
  const { t } = useTranslation()
  const theme = useTheme()
  const met = confirmPassword.length > 0 && password === confirmPassword
  const color = met ? theme.appSuccess.get() : theme.appError.get()

  return (
    <View style={{ alignItems: 'center', flexDirection: 'row', gap: 6 }}>
      <AppText style={{ color, fontSize: 12, width: 12 }}>{met ? '✓' : '✗'}</AppText>
      <AppText style={{ color, fontSize: 12 }}>
        {met
          ? t('auth.passwordStrength.passwordsMatch')
          : t('auth.passwordStrength.passwordsMustMatch')}
      </AppText>
    </View>
  )
}
