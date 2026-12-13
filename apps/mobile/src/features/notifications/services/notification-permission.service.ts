import Constants from 'expo-constants'
import type { IosAuthorizationStatus, NotificationPermissionsStatus } from 'expo-notifications'
import { Platform } from 'react-native'

export type NotificationPermissionResult = {
  granted: boolean
  status: string
}

type NotificationPermissionSettings = NotificationPermissionsStatus & {
  granted?: boolean
  status?: string
}

function isNotificationPermissionGranted(
  permission: NotificationPermissionsStatus,
  iosAuthorizationStatus: typeof IosAuthorizationStatus,
): boolean {
  const settings = permission as NotificationPermissionSettings

  return (
    settings.granted === true ||
    settings.status === 'granted' ||
    permission.ios?.status === iosAuthorizationStatus.PROVISIONAL ||
    permission.ios?.status === iosAuthorizationStatus.AUTHORIZED
  )
}

export async function requestNotificationPermission(): Promise<NotificationPermissionResult> {
  if (Platform.OS === 'web') {
    return { granted: false, status: 'unsupported' }
  }

  const Notifications = await import('expo-notifications')
  const existing = await Notifications.getPermissionsAsync()

  if (isNotificationPermissionGranted(existing, Notifications.IosAuthorizationStatus)) {
    return { granted: true, status: 'granted' }
  }

  const requested = await Notifications.requestPermissionsAsync()
  const granted = isNotificationPermissionGranted(requested, Notifications.IosAuthorizationStatus)

  return {
    granted,
    status: granted ? 'granted' : 'denied',
  }
}

export async function getExpoPushToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return null
  }

  const Notifications = await import('expo-notifications')
  const permission = await Notifications.getPermissionsAsync()

  if (!isNotificationPermissionGranted(permission, Notifications.IosAuthorizationStatus)) {
    return null
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId ?? undefined

  try {
    const token = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined)

    return token.data
  } catch {
    return null
  }
}

export async function getNotificationPermissionStatus(): Promise<string> {
  if (Platform.OS === 'web') {
    return 'unsupported'
  }

  const Notifications = await import('expo-notifications')
  const permission = await Notifications.getPermissionsAsync()
  return isNotificationPermissionGranted(permission, Notifications.IosAuthorizationStatus)
    ? 'granted'
    : 'denied'
}
