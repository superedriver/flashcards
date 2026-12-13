import { useTheme } from 'tamagui'

import { AppText } from '@/ui/primitives'

type FormFieldErrorProps = {
  message?: string
}

export function FormFieldError({ message }: FormFieldErrorProps) {
  const theme = useTheme()

  if (!message) {
    return null
  }

  return (
    <AppText
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={{ color: theme.appError.get(), fontSize: 14 }}
    >
      {message}
    </AppText>
  )
}
