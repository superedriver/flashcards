export type PermissionStatusInfo = {
  color: string
  description?: string
  label: string
}

const STATUS_COLOR_ERROR = '#c62828'
const STATUS_COLOR_SUCCESS = '#2e7d32'
const STATUS_COLOR_MUTED = '#666666'

export function formatPermissionStatus(status: string): PermissionStatusInfo {
  switch (status) {
    case 'denied':
      return {
        color: STATUS_COLOR_ERROR,
        description:
          'Notifications are blocked. Enable them in your device settings, then try again here.',
        label: 'Denied',
      }
    case 'granted':
      return {
        color: STATUS_COLOR_SUCCESS,
        label: 'Granted',
      }
    case 'unsupported':
      return {
        color: STATUS_COLOR_MUTED,
        description: 'Push notifications are not available on web in this MVP.',
        label: 'Not available',
      }
    default:
      return {
        color: STATUS_COLOR_MUTED,
        label: 'Unknown',
      }
  }
}
