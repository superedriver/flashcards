import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { useTheme } from 'tamagui'

import { useAuth } from '@/features/auth/hooks/use-auth'
import { useLogout } from '@/features/auth/hooks/use-logout'
import { LinkedAccountsCard } from '@/features/auth/components/linked-accounts-card'
import { NotificationSettingsCard } from '@/features/notifications/components/notification-settings-card'
import { ProfileCard } from '@/features/profile/components/profile-card'
import { useDeleteAccount } from '@/features/profile/hooks/use-delete-account'
import { SettingsNavRow } from '@/features/settings/components/settings-nav-row'
import { UserSettingsForm } from '@/features/settings/components/user-settings-form'
import { useProfileAccountQuery, useProfileMeQuery } from '@/graphql/generated'
import { AppText } from '@/ui/primitives'
import { ErrorState, LoadingState, PageTitle, Screen } from '@/ui/components'
import { destructiveButtonA11yProps } from '@/ui/utils/accessibility'

const PROFILE_GROUPS_ENABLED = false

export function ProfileScreen() {
  const { t } = useTranslation()
  const theme = useTheme()
  const router = useRouter()
  const logout = useLogout()
  const {
    error: deleteAccountError,
    loading: isDeletingAccount,
    requestDelete,
  } = useDeleteAccount()
  const { user: authUser } = useAuth()
  const { data, error, loading, refetch } = useProfileMeQuery()
  const { data: accountData } = useProfileAccountQuery()

  const user = data?.me
  const isBlocked = Boolean(user?.blockedAt ?? authUser?.blockedAt)
  const isAdmin = !isBlocked && authUser?.role === 'ADMIN'
  const isModerator = !isBlocked && authUser?.role === 'MODERATOR'
  const hasPassword = accountData?.myAccount.hasPassword ?? false

  return (
    <Screen scrollable>
      <PageTitle title={t('profile.title')} />

      {loading ? <LoadingState message={t('profile.loading')} /> : null}
      {error ? (
        <ErrorState message={t('profile.loadError')} onRetry={() => void refetch()} />
      ) : null}

      {user ? (
        <View style={{ gap: 20 }}>
          <ProfileCard user={user} />

          {isBlocked ? null : (
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <SettingsNavRow
                  disabled={!PROFILE_GROUPS_ENABLED}
                  label={t('profile.myGroups')}
                  onPress={() => router.push('/groups')}
                />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <SettingsNavRow
                  disabled={!PROFILE_GROUPS_ENABLED}
                  label={t('profile.groupInvitations')}
                  onPress={() => router.push('/groups/invitations')}
                />
              </View>
            </View>
          )}

          {(isAdmin || isModerator) && (
            <View style={{ gap: 8 }}>
              {isAdmin ? (
                <>
                  <SettingsNavRow
                    label={t('profile.adminDashboard')}
                    onPress={() => router.push('/admin')}
                  />
                  <SettingsNavRow
                    label={t('profile.userManagement')}
                    onPress={() => router.push('/admin/users')}
                  />
                </>
              ) : null}
              <SettingsNavRow
                label={t('profile.moderationQueue')}
                onPress={() => router.push('/admin/moderation')}
              />
            </View>
          )}

          {isBlocked ? null : <UserSettingsForm notificationsSlot={<NotificationSettingsCard />} />}

          <View style={{ gap: 8 }}>
            <AppText accessibilityRole="header" style={{ fontSize: 18, fontWeight: '700' }}>
              {t('profile.account')}
            </AppText>
            <LinkedAccountsCard />
            {hasPassword ? (
              <SettingsNavRow
                label={t('profile.changePassword.title')}
                onPress={() => router.push('/change-password')}
              />
            ) : null}
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => ({
                alignItems: 'center',
                backgroundColor: pressed ? theme.appSubtle.get() : theme.appBackground.get(),
                borderColor: theme.appBorder.get(),
                borderRadius: 8,
                borderWidth: 1,
                justifyContent: 'center',
                paddingHorizontal: 16,
                paddingVertical: 14,
              })}
              onPress={() => void logout()}
            >
              <AppText
                style={{ color: theme.appTextSecondary.get(), fontSize: 16, fontWeight: '600' }}
              >
                {t('profile.logOut')}
              </AppText>
            </Pressable>
            <View
              style={{
                alignItems: 'center',
                backgroundColor: theme.appErrorBg.get(),
                borderColor: theme.appError.get(),
                borderRadius: 8,
                borderWidth: 1,
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 12,
                paddingVertical: 10,
              }}
            >
              <AppText
                style={{
                  color: theme.appError.get(),
                  flex: 1,
                  fontSize: 14,
                  fontWeight: '600',
                  paddingRight: 8,
                }}
              >
                {t('profile.dangerZone')}
              </AppText>
              <Pressable
                {...destructiveButtonA11yProps(t('profile.deleteAccount'))}
                disabled={isDeletingAccount}
                style={{
                  alignItems: 'center',
                  backgroundColor: theme.appError.get(),
                  borderRadius: 8,
                  opacity: isDeletingAccount ? 0.6 : 1,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                }}
                onPress={() => void requestDelete()}
              >
                <AppText
                  style={{ color: theme.appPrimaryText.get(), fontSize: 14, fontWeight: '600' }}
                >
                  {isDeletingAccount ? t('profile.deletingAccount') : t('profile.deleteAccount')}
                </AppText>
              </Pressable>
            </View>
            {deleteAccountError ? <ErrorState message={deleteAccountError} /> : null}
          </View>
        </View>
      ) : null}
    </Screen>
  )
}
