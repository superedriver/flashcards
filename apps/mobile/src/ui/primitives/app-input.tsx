import type { ComponentProps } from 'react'
import { useState } from 'react'
import { Platform } from 'react-native'
import { Input, useTheme } from 'tamagui'

type AppInputProps = ComponentProps<typeof Input> & {
  hasError?: boolean
  onPaste?: (event: {
    clipboardData?: { getData: (type: string) => string }
    nativeEvent?: { clipboardData?: { getData: (type: string) => string } }
    preventDefault: () => void
  }) => void
}

export function AppInput({
  accessibilityHint: _accessibilityHint,
  accessibilityLabel,
  accessibilityRole = 'text',
  hasError,
  onBlur,
  onFocus,
  secureTextEntry,
  style,
  ...props
}: AppInputProps) {
  const theme = useTheme()
  const [focused, setFocused] = useState(false)

  const borderColor = hasError
    ? theme.appError.get()
    : focused
      ? theme.appLink.get()
      : theme.appBorder.get()

  const borderWidth = focused && !hasError ? 2 : 1

  const baseStyle = {
    backgroundColor: theme.appCard.get(),
    borderColor,
    borderRadius: 8,
    borderWidth,
    color: theme.appText.get(),
    fontSize: 16,
    paddingHorizontal: 12,
    paddingRight: secureTextEntry !== undefined ? 44 : 12,
    ...((style as object) ?? {}),
  }

  if (Platform.OS === 'web') {
    return (
      <Input
        aria-label={accessibilityLabel}
        placeholderTextColor={
          theme.appTextMuted.get() as Parameters<typeof Input>[0]['placeholderTextColor']
        }
        type={secureTextEntry ? 'password' : undefined}
        style={baseStyle}
        onBlur={(e) => {
          setFocused(false)
          onBlur?.(e)
        }}
        onFocus={(e) => {
          setFocused(true)
          onFocus?.(e)
        }}
        {...props}
      />
    )
  }

  return (
    <Input
      accessibilityRole={accessibilityRole}
      placeholderTextColor={
        theme.appTextMuted.get() as Parameters<typeof Input>[0]['placeholderTextColor']
      }
      secureTextEntry={secureTextEntry}
      style={baseStyle}
      onBlur={(e) => {
        setFocused(false)
        onBlur?.(e)
      }}
      onFocus={(e) => {
        setFocused(true)
        onFocus?.(e)
      }}
      {...props}
    />
  )
}
