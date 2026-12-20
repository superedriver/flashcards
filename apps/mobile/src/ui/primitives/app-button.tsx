import type { ComponentProps } from 'react'
import { Platform } from 'react-native'
import { Button, useTheme } from 'tamagui'

type AppButtonVariant = 'primary' | 'danger' | 'success'

type AppButtonProps = ComponentProps<typeof Button> & {
  variant?: AppButtonVariant
}

export function AppButton({
  accessibilityHint,
  accessibilityLabel,
  accessibilityRole,
  variant = 'primary',
  ...props
}: AppButtonProps) {
  const theme = useTheme()

  const variantStyle = {
    primary: { backgroundColor: theme.appPrimary.get(), color: theme.appPrimaryText.get() },
    danger: { backgroundColor: theme.appError.get(), color: theme.appPrimaryText.get() },
    success: { backgroundColor: theme.appSuccess.get(), color: theme.appPrimaryText.get() },
  }[variant]

  const style = { ...variantStyle, ...((props.style as object) ?? {}) }

  if (Platform.OS === 'web') {
    return <Button aria-label={accessibilityLabel} {...props} style={style} />
  }

  return (
    <Button
      accessibilityHint={accessibilityHint}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole ?? 'button'}
      {...props}
      style={style}
    />
  )
}
