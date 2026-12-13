import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { useTheme } from 'tamagui'

import { AppButton, AppText } from '@/ui/primitives'

type ErrorStateProps = {
  message?: string
  onRetry?: () => void
  retryLabel?: string
}

export function ErrorState({ message, onRetry, retryLabel }: ErrorStateProps) {
  const { t } = useTranslation()
  const theme = useTheme()
  const displayMessage = message ?? t('common.error')
  const displayRetryLabel = retryLabel ?? t('common.retry')

  return (
    <View accessibilityRole="alert" style={{ gap: 12, paddingVertical: 16 }}>
      <AppText
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        style={{ color: theme.appError.get() }}
      >
        {displayMessage}
      </AppText>
      {onRetry ? (
        <AppButton
          accessibilityHint="Retries the previous action."
          accessibilityLabel={displayRetryLabel}
          onPress={onRetry}
        >
          {displayRetryLabel}
        </AppButton>
      ) : null}
    </View>
  )
}
