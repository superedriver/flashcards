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

export function ThemePreferenceField({ value, onCommit }: ThemePreferenceFieldProps) {
  const { t } = useTranslation()
  const theme = useTheme()
  const { setThemePreference } = useThemePreference()

  const options: Array<{ value: ThemePreference; label: string }> = [
    { value: ThemePreference.System, label: t('settings.fields.themePreference.optionSystem') },
    { value: ThemePreference.Light, label: t('settings.fields.themePreference.optionLight') },
    { value: ThemePreference.Dark, label: t('settings.fields.themePreference.optionDark') },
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
              style={{
                backgroundColor: isSelected ? theme.appPrimary.get() : theme.appCard.get(),
                borderColor: isSelected ? theme.appPrimary.get() : theme.appBorder.get(),
                borderRadius: 8,
                borderWidth: 1,
                flex: 1,
                paddingHorizontal: 12,
                paddingVertical: 8,
              }}
            >
              <AppText
                style={{
                  color: isSelected ? theme.appPrimaryText.get() : theme.appText.get(),
                  fontWeight: isSelected ? '700' : '500',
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
