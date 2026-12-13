import { gql } from '@apollo/client'

import { apolloClient } from '@/graphql/apollo-client'
import { ThemePreference } from '@/graphql/generated'

import { applyThemePreference } from './registry/theme-setter-registry'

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

export async function syncThemeFromBackend(): Promise<void> {
  try {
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
