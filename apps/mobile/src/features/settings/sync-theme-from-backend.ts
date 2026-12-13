import { gql } from '@apollo/client'

import { apolloClient } from '@/graphql/apollo-client'
import {
  ThemePreference,
  UpdateMySettingsDocument,
  type UpdateMySettingsMutation,
  type UpdateMySettingsMutationVariables,
} from '@/graphql/generated'

import { applyThemePreference } from './registry/theme-setter-registry'
import {
  clearPendingThemePreference,
  getPendingThemePreference,
} from './storage/theme-preference-storage'

const ACCOUNT_THEME_QUERY = gql`
  query AccountTheme {
    myAccount {
      settings {
        themePreference
      }
    }
  }
`

type AccountThemeQueryResult = {
  myAccount?: {
    settings?: {
      themePreference?: string | null
    } | null
  } | null
}

export async function syncThemeFromBackend(userId: string): Promise<void> {
  try {
    const pending = await getPendingThemePreference(userId)

    if (pending) {
      const result = await apolloClient.mutate<
        UpdateMySettingsMutation,
        UpdateMySettingsMutationVariables
      >({
        mutation: UpdateMySettingsDocument,
        variables: { input: { themePreference: pending } },
      })

      if (result.data?.updateSettings) {
        await clearPendingThemePreference(userId)
        await applyThemePreference(pending)
      }

      return
    }

    const result = await apolloClient.query<AccountThemeQueryResult>({
      query: ACCOUNT_THEME_QUERY,
      fetchPolicy: 'network-only',
    })

    const raw = result.data?.myAccount?.settings?.themePreference

    if (!raw || !Object.values(ThemePreference).includes(raw as ThemePreference)) {
      return
    }

    await applyThemePreference(raw as ThemePreference)
  } catch {
    // Non-critical — theme falls back to AsyncStorage value.
  }
}
