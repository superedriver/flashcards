import { StatusBar } from 'expo-status-bar'
import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { Theme, TamaguiProvider } from 'tamagui'

import { ThemePreference } from '@/graphql/generated'
import { useResolvedTheme } from '@/features/settings/hooks/use-resolved-theme'
import { registerThemeSetter } from '@/features/settings/registry/theme-setter-registry'

import config from '../../tamagui.config'

type ThemeContextValue = {
  resolvedTheme: 'light' | 'dark'
  themePreference: ThemePreference
  setThemePreference: (preference: ThemePreference) => Promise<void>
  resetThemePreference: () => void
}

const ThemeContext = createContext<ThemeContextValue>({
  resolvedTheme: 'light',
  themePreference: ThemePreference.System,
  setThemePreference: async () => {},
  resetThemePreference: () => {},
})

export function useThemePreference(): ThemeContextValue {
  return useContext(ThemeContext)
}

export function TamaguiAppProvider({ children }: { children: ReactNode }) {
  const { resolvedTheme, isLoading, themePreference, setThemePreference, resetThemePreference } =
    useResolvedTheme()

  useEffect(() => {
    registerThemeSetter(setThemePreference, resetThemePreference)
  }, [setThemePreference, resetThemePreference])

  if (isLoading) {
    return null
  }

  return (
    <ThemeContext.Provider
      value={{ resolvedTheme, themePreference, setThemePreference, resetThemePreference }}
    >
      <TamaguiProvider config={config} defaultTheme="light">
        <Theme name={resolvedTheme}>
          <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
          {children}
        </Theme>
      </TamaguiProvider>
    </ThemeContext.Provider>
  )
}
