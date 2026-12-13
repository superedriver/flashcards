import AsyncStorage from '@react-native-async-storage/async-storage'

import { ThemePreference } from '@/graphql/generated'

const THEME_STORAGE_KEY = 'flashcards.themePreference'

export async function getPersistedThemePreference(): Promise<ThemePreference | null> {
  try {
    const value = await AsyncStorage.getItem(THEME_STORAGE_KEY)

    if (!value) {
      return null
    }

    if (Object.values(ThemePreference).includes(value as ThemePreference)) {
      return value as ThemePreference
    }

    return null
  } catch (error) {
    console.warn('[theme-storage] Failed to read theme preference', error)
    return null
  }
}

export async function persistThemePreference(preference: ThemePreference): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, preference)
  } catch (error) {
    console.warn('[theme-storage] Failed to persist theme preference', error)
  }
}

export async function clearPersistedThemePreference(): Promise<void> {
  try {
    await AsyncStorage.removeItem(THEME_STORAGE_KEY)
  } catch (error) {
    console.warn('[theme-storage] Failed to clear theme preference', error)
  }
}
