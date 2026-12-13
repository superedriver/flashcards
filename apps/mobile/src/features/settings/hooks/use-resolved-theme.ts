import { useEffect, useState } from 'react'
import { useColorScheme } from 'react-native'

import { ThemePreference } from '@/graphql/generated'

import {
  getPersistedThemePreference,
  persistThemePreference,
} from '../storage/theme-preference-storage'

type ResolvedTheme = 'light' | 'dark'

type UseResolvedThemeResult = {
  resolvedTheme: ResolvedTheme
  isLoading: boolean
  themePreference: ThemePreference
  setThemePreference: (preference: ThemePreference) => Promise<void>
  resetThemePreference: () => void
}

export function useResolvedTheme(): UseResolvedThemeResult {
  const systemColorScheme = useColorScheme()
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(
    ThemePreference.System,
  )
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    getPersistedThemePreference()
      .then((persisted) => {
        if (persisted !== null) {
          setThemePreferenceState(persisted)
        }
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [])

  const setThemePreference = async (preference: ThemePreference): Promise<void> => {
    setThemePreferenceState(preference)
    await persistThemePreference(preference)
  }

  const resetThemePreference = (): void => {
    setThemePreferenceState(ThemePreference.System)
  }

  const resolvedTheme: ResolvedTheme = (() => {
    if (themePreference === ThemePreference.Light) return 'light'
    if (themePreference === ThemePreference.Dark) return 'dark'
    return systemColorScheme === 'dark' ? 'dark' : 'light'
  })()

  return { resolvedTheme, isLoading, themePreference, setThemePreference, resetThemePreference }
}
