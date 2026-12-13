import { createContext, useContext, type ReactNode } from 'react'
import { Theme, TamaguiProvider } from 'tamagui'

import { ThemePreference } from '@/graphql/generated'
import { useResolvedTheme } from '@/features/settings/hooks/use-resolved-theme'

import config from '../../tamagui.config'

type ThemeContextValue = {
  themePreference: ThemePreference
  setThemePreference: (preference: ThemePreference) => Promise<void>
}

const ThemeContext = createContext<ThemeContextValue>({
  themePreference: ThemePreference.System,
  setThemePreference: async () => {},
})

export function useThemePreference(): ThemeContextValue {
  return useContext(ThemeContext)
}

export function TamaguiAppProvider({ children }: { children: ReactNode }) {
  const { resolvedTheme, isLoading, themePreference, setThemePreference } = useResolvedTheme()

  if (isLoading) {
    return null
  }

  return (
    <ThemeContext.Provider value={{ themePreference, setThemePreference }}>
      <TamaguiProvider config={config} defaultTheme="light">
        <Theme name={resolvedTheme}>{children}</Theme>
      </TamaguiProvider>
    </ThemeContext.Provider>
  )
}
