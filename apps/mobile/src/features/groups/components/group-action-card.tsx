import { Ionicons } from '@expo/vector-icons'
import { Pressable, View } from 'react-native'
import { useTheme } from 'tamagui'

import { AppText } from '@/ui/primitives'
import { buttonA11yProps } from '@/ui/utils/accessibility'

type GroupActionCardProps = {
  icon: keyof typeof Ionicons.glyphMap
  label: string
  onPress: () => void
  subtitle: string
}

export function GroupActionCard({ icon, label, onPress, subtitle }: GroupActionCardProps) {
  const theme = useTheme()

  return (
    <Pressable
      {...buttonA11yProps(label, subtitle)}
      onPress={onPress}
      style={{
        alignItems: 'center',
        backgroundColor: theme.appCard.get(),
        borderColor: theme.appBorder.get(),
        borderRadius: 12,
        borderWidth: 1,
        flexDirection: 'row',
        gap: 10,
        minHeight: 72,
        minWidth: 0,
        paddingHorizontal: 12,
        paddingVertical: 12,
        width: '100%',
      }}
    >
      <View
        style={{
          alignItems: 'center',
          backgroundColor: theme.appInfoBg.get(),
          borderRadius: 10,
          height: 40,
          justifyContent: 'center',
          width: 40,
        }}
      >
        <Ionicons color={theme.appPrimary.get()} name={icon} size={20} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText numberOfLines={1} style={{ fontSize: 15, fontWeight: '700' }}>
          {label}
        </AppText>
        <AppText numberOfLines={1} style={{ color: theme.appTextSecondary.get(), fontSize: 12 }}>
          {subtitle}
        </AppText>
      </View>
      <Ionicons color={theme.appTextMuted.get()} name="chevron-forward" size={16} />
    </Pressable>
  )
}
