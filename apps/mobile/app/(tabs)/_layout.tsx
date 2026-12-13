import { Ionicons } from '@expo/vector-icons'
import { StatusBar } from 'expo-status-bar'
import { Redirect, Tabs, router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { useTheme } from 'tamagui'

import { useAuth } from '@/features/auth/hooks/use-auth'
import { useAuthGate } from '@/features/auth/hooks/use-auth-gate'
import { StudyLanguageSelector } from '@/features/study-languages/components/study-language-selector'
import { useStudyLanguageOnboardingGate } from '@/features/study-languages/hooks/use-study-language-onboarding-gate'
import { useThemePreference } from '@/ui/tamagui-provider'
import { LoadingState, Screen } from '@/ui/components'

type TabIconName = keyof typeof Ionicons.glyphMap

function TabBarIcon({
  focused,
  name,
  outlineName,
}: {
  focused: boolean
  name: TabIconName
  outlineName: TabIconName
}) {
  const theme = useTheme()

  return (
    <Ionicons
      color={focused ? theme.appLink.get() : theme.appTextMuted.get()}
      name={focused ? name : outlineName}
      size={22}
    />
  )
}

export default function TabsLayout() {
  const { t } = useTranslation()
  const theme = useTheme()
  const { resolvedTheme } = useThemePreference()
  const { user } = useAuth()
  const gate = useAuthGate('protected')
  const onboardingGate = useStudyLanguageOnboardingGate('protected')
  const isBlocked = Boolean(user?.blockedAt)

  if (gate.status === 'loading' || onboardingGate.status === 'loading') {
    return (
      <Screen>
        <LoadingState message={t('common.loading')} />
      </Screen>
    )
  }

  if (gate.status === 'redirect') {
    return <Redirect href={gate.href} />
  }

  if (onboardingGate.status === 'redirect') {
    return <Redirect href={onboardingGate.href} />
  }

  return (
    <>
      <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
      <Tabs
        screenOptions={{
          headerShown: true,
          headerStyle: { backgroundColor: theme.appBackground.get() },
          headerTintColor: theme.appText.get(),
          headerTitleAlign: 'center',
          headerTitle: isBlocked ? t('common.tabs.profile') : () => <StudyLanguageSelector />,
          tabBarActiveTintColor: theme.appLink.get(),
          tabBarInactiveTintColor: theme.appTextMuted.get(),
          tabBarStyle: {
            backgroundColor: theme.appBackground.get(),
            borderTopColor: theme.appBorder.get(),
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            headerShown: false,
            href: isBlocked ? null : undefined,
            title: t('common.tabs.home'),
            tabBarIcon: ({ focused }) => (
              <TabBarIcon focused={focused} name="home" outlineName="home-outline" />
            ),
          }}
        />
        <Tabs.Screen
          name="decks"
          listeners={{
            tabPress: (event) => {
              // Always open the decks list (do not restore a nested deck detail stack).
              event.preventDefault()
              router.navigate('/decks')
            },
          }}
          options={{
            href: isBlocked ? null : undefined,
            title: t('common.tabs.decks'),
            tabBarIcon: ({ focused }) => (
              <TabBarIcon focused={focused} name="albums" outlineName="albums-outline" />
            ),
          }}
        />
        <Tabs.Screen name="public" options={{ href: null }} />
        <Tabs.Screen name="preview" options={{ href: null }} />
        <Tabs.Screen name="groups" options={{ href: null }} />
        <Tabs.Screen name="lessons" options={{ headerShown: false, href: null }} />
        <Tabs.Screen
          name="change-password"
          options={{
            headerShown: true,
            href: null,
            title: t('profile.changePassword.title'),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: t('common.tabs.profile'),
            tabBarIcon: ({ focused }) => (
              <TabBarIcon focused={focused} name="person" outlineName="person-outline" />
            ),
          }}
        />
      </Tabs>
    </>
  )
}
