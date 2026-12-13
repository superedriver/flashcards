import AsyncStorage from '@react-native-async-storage/async-storage'

import { ThemePreference } from '@/graphql/generated'

const THEME_STORAGE_KEY = 'flashcards.themePreference'

export async function getPersistedThemePreference(): Promise<ThemePreference | null> {
  const value = await AsyncStorage.getItem(THEME_STORAGE_KEY)

  if (!value) {
    return null
  }

  if (Object.values(ThemePreference).includes(value as ThemePreference)) {
    return value as ThemePreference
  }

  return null
}

export async function persistThemePreference(preference: ThemePreference): Promise<void> {
  await AsyncStorage.setItem(THEME_STORAGE_KEY, preference)
}

export async function clearPersistedThemePreference(): Promise<void> {
  await AsyncStorage.removeItem(THEME_STORAGE_KEY)
}
