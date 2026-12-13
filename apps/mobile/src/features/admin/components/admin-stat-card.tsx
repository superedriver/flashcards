import { useTheme } from 'tamagui'

import { AppCard, AppText } from '@/ui/primitives'

type AdminStatCardProps = {
  label: string
  value: number
}

export function AdminStatCard({ label, value }: AdminStatCardProps) {
  const theme = useTheme()

  return (
    <AppCard style={{ gap: 4, marginBottom: 0, padding: 16 }}>
      <AppText style={{ color: theme.appTextMuted.get() }}>{label}</AppText>
      <AppText style={{ fontSize: 24, fontWeight: '600' }}>{value}</AppText>
    </AppCard>
  )
}
