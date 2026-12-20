import type { ComponentProps } from 'react'
import { Platform } from 'react-native'
import { Button, ButtonText, useTheme } from 'tamagui'

type AppButtonVariant = 'primary' | 'danger' | 'success'

type AppButtonProps = Omit<ComponentProps<typeof Button>, 'children'> & {
  children?: string
  variant?: AppButtonVariant
}

export function AppButton({
  accessibilityHint,
  accessibilityLabel,
  accessibilityRole,
  children,
  disabled,
  variant = 'primary',
  ...props
}: AppButtonProps) {
  const theme = useTheme()

  const variantColors = {
    primary: { bg: theme.appPrimary.get(), text: theme.appPrimaryText.get() },
    danger: { bg: theme.appError.get(), text: theme.appErrorText.get() },
    success: { bg: theme.appSuccess.get(), text: theme.appSuccessText.get() },
  }[variant]

  const bgStyle = {
    backgroundColor: variantColors.bg,
    opacity: disabled ? 0.6 : 1,
    ...((props.style as object) ?? {}),
  }

  const content = <ButtonText color={variantColors.text}>{children}</ButtonText>

  if (Platform.OS === 'web') {
    return (
      <Button aria-label={accessibilityLabel} disabled={disabled} {...props} style={bgStyle}>
        {content}
      </Button>
    )
  }

  return (
    <Button
      accessibilityHint={accessibilityHint}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole ?? 'button'}
      disabled={disabled}
      {...props}
      style={bgStyle}
    >
      {content}
    </Button>
  )
}
