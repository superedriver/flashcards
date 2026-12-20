import type { ComponentProps } from 'react'
import { Platform } from 'react-native'
import { Button, ButtonText, useTheme } from 'tamagui'

type AppButtonVariant = 'primary' | 'danger' | 'success'

type AppButtonProps = Omit<ComponentProps<typeof Button>, 'children' | 'variant'> & {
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

  const bgColors = {
    primary: theme.appPrimary.get(),
    danger: theme.appError.get(),
    success: theme.appSuccess.get(),
  }[variant]

  const textTokens = {
    primary: 'appPrimaryText',
    danger: 'appErrorText',
    success: 'appSuccessText',
  } as const

  const bgStyle = {
    backgroundColor: bgColors,
    opacity: disabled ? 0.6 : 1,
    ...((props.style as object) ?? {}),
  }

  const content = <ButtonText color={textTokens[variant]}>{children}</ButtonText>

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
