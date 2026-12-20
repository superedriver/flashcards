import type { ComponentProps } from 'react'
import { Platform } from 'react-native'
import { Button, ButtonText, useTheme } from 'tamagui'

type AppButtonTone = 'primary' | 'neutral' | 'danger' | 'success'
type AppButtonVariant = 'solid' | 'outline'

type AppButtonProps = Omit<ComponentProps<typeof Button>, 'children' | 'variant'> & {
  children?: string
  tone?: AppButtonTone
  variant?: AppButtonVariant
}

export function AppButton({
  accessibilityHint,
  accessibilityLabel,
  accessibilityRole,
  children,
  disabled,
  tone = 'primary',
  variant = 'solid',
  ...props
}: AppButtonProps) {
  const theme = useTheme()

  const bgTokens: Record<AppButtonTone, string> = {
    primary: theme.appPrimary.get(),
    neutral: theme.appBackground.get(),
    danger: theme.appError.get(),
    success: theme.appSuccess.get(),
  }

  const borderTokens: Record<AppButtonTone, string> = {
    primary: theme.appPrimary.get(),
    neutral: theme.appBorder.get(),
    danger: theme.appError.get(),
    success: theme.appSuccess.get(),
  }

  const textTokens: Record<AppButtonTone, Record<AppButtonVariant, string>> = {
    primary: { solid: 'appPrimaryText', outline: 'appPrimary' },
    neutral: { solid: 'appText', outline: 'appText' },
    danger: { solid: 'appErrorText', outline: 'appError' },
    success: { solid: 'appSuccessText', outline: 'appSuccess' },
  }

  const bgStyle =
    variant === 'outline'
      ? {
          backgroundColor: bgTokens[tone],
          borderColor: borderTokens[tone],
          borderWidth: 1,
          opacity: disabled ? 0.6 : 1,
          ...((props.style as object) ?? {}),
        }
      : {
          backgroundColor: bgTokens[tone],
          opacity: disabled ? 0.6 : 1,
          ...((props.style as object) ?? {}),
        }

  const content = (
    <ButtonText color={textTokens[tone][variant] as Parameters<typeof ButtonText>[0]['color']}>
      {children}
    </ButtonText>
  )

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
