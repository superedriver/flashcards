import { Ionicons } from '@expo/vector-icons'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { useTheme } from 'tamagui'

import { ThemePreference } from '@/graphql/generated'
import { useThemePreference } from '@/ui/tamagui-provider'
import { AppText } from '@/ui/primitives'

type ThemePreferenceFieldProps = {
  value: ThemePreference
  onCommit: (value: ThemePreference) => void | Promise<void>
}

type Option = {
  value: ThemePreference
  label: string
  icon: React.ComponentProps<typeof Ionicons>['name']
}

export function ThemePreferenceField({ value, onCommit }: ThemePreferenceFieldProps) {
  const { t } = useTranslation()
  const theme = useTheme()
  const { setThemePreference } = useThemePreference()

  const options: Option[] = [
    {
      value: ThemePreference.System,
      label: t('settings.fields.themePreference.optionSystem'),
      icon: 'desktop-outline',
    },
    {
      value: ThemePreference.Light,
      label: t('settings.fields.themePreference.optionLight'),
      icon: 'sunny-outline',
    },
    {
      value: ThemePreference.Dark,
      label: t('settings.fields.themePreference.optionDark'),
      icon: 'moon-outline',
    },
  ]

  return (
    <View style={{ gap: 8 }}>
      <AppText style={{ color: theme.appText.get(), fontSize: 14, fontWeight: '600' }}>
        {t('settings.fields.themePreference.label')}
      </AppText>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {options.map((option) => {
          const isSelected = value === option.value

          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              onPress={() => {
                void setThemePreference(option.value)
                onCommit(option.value)
              }}
              style={({ pressed }) => ({
                alignItems: 'center',
                backgroundColor: isSelected ? theme.appInfoBg.get() : theme.appCard.get(),
                borderColor: isSelected ? theme.appLink.get() : theme.appBorder.get(),
                borderRadius: 10,
                borderWidth: isSelected ? 2 : 1,
                flex: 1,
                gap: 6,
                opacity: pressed ? 0.75 : 1,
                paddingVertical: 12,
              })}
            >
              <Ionicons
                name={option.icon}
                size={22}
                color={isSelected ? theme.appLink.get() : theme.appTextMuted.get()}
              />
              <AppText
                style={{
                  color: isSelected ? theme.appLink.get() : theme.appTextMuted.get(),
                  fontSize: 13,
                  fontWeight: isSelected ? '600' : '400',
                  textAlign: 'center',
                }}
              >
                {option.label}
              </AppText>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
