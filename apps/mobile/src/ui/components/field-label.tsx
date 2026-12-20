import { View } from 'react-native'

import { LanguageFlag } from '@/ui/components/language-flag'
import { AppText } from '@/ui/primitives'

type FieldLabelProps = {
  children: string
  flag?: string
}

export function FieldLabel({ children, flag }: FieldLabelProps) {
  if (flag) {
    return (
      <View style={{ alignItems: 'center', flexDirection: 'row', gap: 6, marginBottom: 4 }}>
        <AppText accessibilityRole="text" style={{ fontWeight: '600' }}>
          {children}
        </AppText>
        <LanguageFlag flag={flag} size={20} />
      </View>
    )
  }

  return (
    <AppText accessibilityRole="text" style={{ fontWeight: '600', marginBottom: 4 }}>
      {children}
    </AppText>
  )
}
