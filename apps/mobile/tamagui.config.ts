import { defaultConfig } from '@tamagui/config/v5'
import { createTamagui } from 'tamagui'

const tamaguiConfig = createTamagui({
  ...defaultConfig,
  themes: {
    ...defaultConfig.themes,
    light: {
      ...defaultConfig.themes.light,
      appBackground: '#f8fafc',
      appText: '#0f172a',
      appPrimary: '#2563eb',
      appPrimaryText: '#ffffff',
      appTextSecondary: '#475569',
      appTextMuted: '#64748b',
      appError: '#b91c1c',
      appSuccess: '#15803d',
      appWarning: '#92400e',
      appCard: '#ffffff',
      appSubtle: '#f1f5f9',
      appBorder: '#cbd5e1',
      appErrorBg: '#fef2f2',
      appSuccessBg: '#f0fdf4',
      appWarningBg: '#fffbeb',
      appInfoBg: '#eff6ff',
      appInfoText: '#1d4ed8',
      appLink: '#2563eb',
      appSuccessText: '#ffffff',
      appErrorText: '#ffffff',
      appWarningText: '#ffffff',
    },
    dark: {
      ...defaultConfig.themes.dark,
      appBackground: '#0f172a',
      appText: '#f1f5f9',
      appPrimary: '#2563eb',
      appPrimaryText: '#ffffff',
      appTextSecondary: '#cbd5e1',
      appTextMuted: '#94a3b8',
      appError: '#f87171',
      appSuccess: '#4ade80',
      appWarning: '#fbbf24',
      appCard: '#1e293b',
      appSubtle: '#334155',
      appBorder: '#475569',
      appErrorBg: '#450a0a',
      appSuccessBg: '#14532d',
      appWarningBg: '#451a03',
      appInfoBg: '#172554',
      appInfoText: '#93c5fd',
      appLink: '#60a5fa',
      appSuccessText: '#0f172a',
      appErrorText: '#0f172a',
      appWarningText: '#0f172a',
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
