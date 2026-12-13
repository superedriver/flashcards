import { print } from 'graphql'
import { Platform } from 'react-native'

import { env } from '@/config/env'
import { RefreshTokenDocument } from '@/graphql/generated'
import { applyGuestLocale } from '@/i18n/bootstrap-locale'
import { clearPersistedThemePreference } from '@/features/settings/storage/theme-preference-storage'
import { resetThemePreference } from '@/features/settings/registry/theme-setter-registry'

import { mapSafeUserToAuthUser, useAuthStore } from '../state/auth-store'
import { authTokenService } from './auth-token-service'

type RefreshTokenResponse = {
  data?: {
    refreshToken?: {
      accessToken: string
      refreshToken?: string | null
      user: Parameters<typeof mapSafeUserToAuthUser>[0]
    }
  }
  errors?: Array<{ message: string }>
}

function authFetchInit(body: string): RequestInit {
  return {
    body,
    credentials: Platform.OS === 'web' ? 'include' : 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      'apollo-require-preflight': 'true',
    },
    method: 'POST',
  }
}

export async function clearAuthSession(): Promise<void> {
  await authTokenService.clearTokens()
  useAuthStore.getState().clearAuth()
  await applyGuestLocale()
  await clearPersistedThemePreference()
  resetThemePreference()
}

export async function performRefreshToken(): Promise<boolean> {
  const refreshToken = await authTokenService.getRefreshToken()

  if (!refreshToken && Platform.OS !== 'web') {
    return false
  }

  try {
    const response = await fetch(
      env.apiUrl,
      authFetchInit(
        JSON.stringify({
          query: print(RefreshTokenDocument),
          variables: {
            input: refreshToken ? { refreshToken } : {},
          },
        }),
      ),
    )

    const result = (await response.json()) as RefreshTokenResponse

    if (!response.ok || result.errors?.length || !result.data?.refreshToken) {
      return false
    }

    const payload = result.data.refreshToken
    await authTokenService.setTokens(payload.accessToken, payload.refreshToken)
    useAuthStore.getState().setAuthResult(mapSafeUserToAuthUser(payload.user))

    return true
  } catch {
    return false
  }
}

export async function applyAuthPayload(payload: {
  accessToken: string
  refreshToken?: string | null
  user: Parameters<typeof mapSafeUserToAuthUser>[0]
}): Promise<void> {
  await authTokenService.setTokens(payload.accessToken, payload.refreshToken)
  useAuthStore.getState().setAuthResult(mapSafeUserToAuthUser(payload.user))
  const { syncLocaleFromBackend } = await import('@/i18n/sync-locale-from-backend')
  await syncLocaleFromBackend()
  const { syncThemeFromBackend } = await import('@/features/settings/sync-theme-from-backend')
  await syncThemeFromBackend(payload.user.id)
}
