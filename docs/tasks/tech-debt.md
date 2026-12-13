# Tech Debt

Known limitations and deferred work across all epics.

---

## EPIC-45 Dark Theme

### SplashScreen not held during theme hydration

`TamaguiAppProvider` returns `null` while AsyncStorage loads the saved theme. `expo-splash-screen` is not installed, so the native splash is dismissed before the correct theme applies — a brief white flash is possible on cold start.

Fix: install `expo-splash-screen`, call `preventAutoHideAsync()` at app start, and `hideAsync()` once both `I18nProvider` and `TamaguiAppProvider` finish loading.

### No automated tests for theme subsystem

The theme switching, persistence, pending sync, and bootstrap flows have no automated test coverage. The mobile app has no test runner configured.

Fix: add `jest-expo` preset, mock `AsyncStorage` and `react-native`, then write unit tests for `theme-preference-storage`, `use-resolved-theme`, and `sync-theme-from-backend`.
