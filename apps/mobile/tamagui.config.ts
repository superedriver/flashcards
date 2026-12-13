import { defaultConfig } from '@tamagui/config/v5'
import { createTamagui } from 'tamagui'

const tamaguiConfig = createTamagui({
  ...defaultConfig,
  themes: {
    ...defaultConfig.themes,
    light: {
      ...defaultConfig.themes.light,
      appBackground: '#ffffff',
      appText: '#111111',
      appPrimary: '#1a56db',
      appPrimaryText: '#ffffff',
      appTextSecondary: '#667085',
      appTextMuted: '#6b7280',
      appError: '#b00020',
      appSuccess: '#2e7d32',
      appWarning: '#b54708',
      appCard: '#ffffff',
      appSubtle: '#f2f4f7',
      appBorder: '#e4e7ec',
      appErrorBg: '#fef3f2',
      appSuccessBg: '#dcfce7',
      appWarningBg: '#fef3c7',
      appInfoBg: '#e8f0fe',
      appInfoText: '#1565c0',
      appLink: '#2563eb',
    },
    dark: {
      ...defaultConfig.themes.dark,
      appBackground: '#111827',
      appText: '#f9fafb',
      appPrimary: '#2563eb',
      appPrimaryText: '#ffffff',
      appTextSecondary: '#9ba8ba',
      appTextMuted: '#9ca3af',
      appError: '#f87171',
      appSuccess: '#4ade80',
      appWarning: '#fbbf24',
      appCard: '#1f2937',
      appSubtle: '#374151',
      appBorder: '#374151',
      appErrorBg: '#450a0a',
      appSuccessBg: '#14532d',
      appWarningBg: '#451a03',
      appInfoBg: '#1e3a5f',
      appInfoText: '#60a5fa',
      appLink: '#60a5fa',
    },
  },
})

export type AppConfig = typeof tamaguiConfig

declare module 'tamagui' {
  // Tamagui requires an interface extension for typed design tokens.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TamaguiCustomConfig extends AppConfig {}
}

export default tamaguiConfig
