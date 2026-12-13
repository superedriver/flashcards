import { ThemePreference } from '@/graphql/generated'

type ThemeSetterFn = (preference: ThemePreference) => Promise<void>
type ThemeResetFn = () => void

let registeredSetter: ThemeSetterFn | null = null
let registeredReset: ThemeResetFn | null = null

export function registerThemeSetter(setter: ThemeSetterFn, reset: ThemeResetFn): void {
  registeredSetter = setter
  registeredReset = reset
}

export async function applyThemePreference(preference: ThemePreference): Promise<void> {
  if (registeredSetter) {
    await registeredSetter(preference)
  }
}

export function resetThemePreference(): void {
  if (registeredReset) {
    registeredReset()
  }
}
