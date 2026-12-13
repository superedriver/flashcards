import type { ReactNode } from 'react'
import { View } from 'react-native'
import { useTheme } from 'tamagui'

type SettingsSectionCardProps = {
  children: ReactNode
}

export function SettingsSectionCard({ children }: SettingsSectionCardProps) {
  const theme = useTheme()

  return (
    <View
      style={{
        backgroundColor: theme.appCard.get(),
        borderColor: theme.appBorder.get(),
        borderRadius: 12,
        borderWidth: 1,
        gap: 12,
        overflow: 'hidden',
        padding: 12,
      }}
    >
      {children}
    </View>
  )
}
