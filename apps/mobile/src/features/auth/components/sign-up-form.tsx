import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useRouter } from 'expo-router'
import { useMemo, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Ionicons } from '@expo/vector-icons'
import { Pressable, View } from 'react-native'
import { useTheme } from 'tamagui'

import { AuthFieldError } from '@/features/auth/components/auth-field-error'
import { PasswordMatchIndicator } from '@/features/auth/components/password-match-indicator'
import {
  PasswordStrengthChecklist,
  passwordMeetsAllRules,
} from '@/features/auth/components/password-strength-checklist'
import { applyAuthPayload } from '@/features/auth/services/auth-session'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { mapSafeUserToAuthUser } from '@/features/auth/state/auth-store'
import { getPostAuthRedirectHref } from '@/features/auth/utils/get-post-auth-redirect'
import {
  createSignUpSchema,
  type SignUpFormValues,
} from '@/features/auth/validation/sign-up.schema'
import { getGraphqlErrorMessage } from '@/features/decks/utils/deck-form-utils'
import { useRegisterMutation } from '@/graphql/generated'
import { AppButton, AppInput, AppText } from '@/ui/primitives'

import { OAuthButtons } from './oauth-buttons'
import { OrDivider } from './or-divider'

export function SignUpForm() {
  const { t } = useTranslation()
  const router = useRouter()
  const theme = useTheme()
  const { setError, setLoading, isLoading, error } = useAuth()
  const [registerMutation] = useRegisterMutation()
  const isSubmittingRef = useRef(false)
  const signUpSchema = useMemo(() => createSignUpSchema(t), [t])
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [passwordFocused, setPasswordFocused] = useState(false)

  const [passwordValue, setPasswordValue] = useState('')
  const [confirmValue, setConfirmValue] = useState('')

  const {
    control,
    formState: { errors },
    handleSubmit,
  } = useForm<SignUpFormValues>({
    defaultValues: {
      confirmPassword: '',
      email: '',
      password: '',
    },
    resolver: zodResolver(signUpSchema),
  })

  const onSubmit = handleSubmit(async (values) => {
    if (isSubmittingRef.current || isLoading) {
      return
    }

    isSubmittingRef.current = true
    setLoading(true)
    setError(null)

    try {
      const result = await registerMutation({
        variables: {
          input: {
            email: values.email,
            password: values.password,
          },
        },
      })

      const payload = result.data?.register

      if (!payload) {
        setError(t('auth.signUp.failed'))
        return
      }

      await applyAuthPayload(payload)
      router.replace(getPostAuthRedirectHref(mapSafeUserToAuthUser(payload.user)))
    } catch (submitError) {
      setError(
        getGraphqlErrorMessage(submitError, t('auth.signUp.failed'), t, {
          USER_ALREADY_EXISTS: 'auth.signUp.failed',
          VALIDATION_ERROR: 'auth.signUp.failed',
        }),
      )
    } finally {
      isSubmittingRef.current = false
      setLoading(false)
    }
  })

  const showChecklist = passwordFocused || passwordValue.length > 0
  const allRulesMet = passwordMeetsAllRules(passwordValue)
  const passwordsMatch = passwordValue === confirmValue && confirmValue.length > 0

  return (
    <View style={{ gap: 24 }}>
      {/* Header */}
      <View style={{ alignItems: 'center', gap: 6 }}>
        <AppText style={{ fontSize: 28, fontWeight: '700', letterSpacing: -0.5 }}>
          {t('auth.signUp.welcomeTitle')}
        </AppText>
        <AppText style={{ color: theme.appTextSecondary.get(), fontSize: 15 }}>
          {t('auth.signUp.subtitle')}
        </AppText>
      </View>

      {/* OAuth */}
      <OAuthButtons />

      {/* Divider */}
      <OrDivider />

      {/* Fields */}
      <View style={{ gap: 16 }}>
        {/* Email */}
        <View style={{ gap: 6 }}>
          <AppText style={{ fontSize: 14, fontWeight: '500' }}>{t('auth.email')}</AppText>
          <Controller
            control={control}
            name="email"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppInput
                accessibilityLabel={t('auth.email')}
                autoCapitalize="none"
                autoComplete="email"
                hasError={Boolean(errors.email)}
                keyboardType="email-address"
                placeholder="you@example.com"
                value={value}
                onBlur={onBlur}
                onChangeText={(text) => {
                  setError(null)
                  onChange(text)
                }}
              />
            )}
          />
          <AuthFieldError message={errors.email?.message} />
        </View>

        {/* Password */}
        <View style={{ gap: 6 }}>
          <AppText style={{ fontSize: 14, fontWeight: '500' }}>{t('auth.password')}</AppText>
          <View style={{ position: 'relative' }}>
            <Controller
              control={control}
              name="password"
              render={({ field: { onBlur, onChange, value } }) => (
                <AppInput
                  accessibilityLabel={t('auth.password')}
                  autoComplete="new-password"
                  hasError={Boolean(errors.password)}
                  hasRightIcon
                  placeholder="••••••••"
                  secureTextEntry={!showPassword}
                  value={value}
                  onBlur={() => {
                    setPasswordFocused(false)
                    onBlur()
                  }}
                  onChangeText={(text) => {
                    setError(null)
                    setPasswordValue(text)
                    onChange(text)
                  }}
                  onFocus={() => setPasswordFocused(true)}
                />
              )}
            />
            <Pressable
              accessibilityLabel={
                showPassword ? t('auth.signUp.hidePassword') : t('auth.signUp.showPassword')
              }
              style={{
                bottom: 0,
                justifyContent: 'center',
                paddingHorizontal: 12,
                position: 'absolute',
                right: 0,
                top: 0,
              }}
              onPress={() => setShowPassword((v) => !v)}
            >
              <Ionicons
                color={theme.appTextMuted.get()}
                name={showPassword ? 'eye-off' : 'eye'}
                size={20}
              />
            </Pressable>
          </View>
          {showChecklist ? <PasswordStrengthChecklist password={passwordValue} /> : null}
          <AuthFieldError message={errors.password?.message} />
        </View>

        {/* Confirm password */}
        <View style={{ gap: 6 }}>
          <AppText style={{ fontSize: 14, fontWeight: '500' }}>{t('auth.confirmPassword')}</AppText>
          <View style={{ position: 'relative' }}>
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onBlur, onChange, value } }) => (
                <AppInput
                  accessibilityLabel={t('auth.confirmPassword')}
                  autoComplete="new-password"
                  hasError={Boolean(errors.confirmPassword)}
                  hasRightIcon
                  placeholder="••••••••"
                  secureTextEntry={!showConfirm}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={(text) => {
                    setError(null)
                    setConfirmValue(text)
                    onChange(text)
                  }}
                />
              )}
            />
            <Pressable
              accessibilityLabel={
                showConfirm
                  ? t('auth.signUp.hideConfirmPassword')
                  : t('auth.signUp.showConfirmPassword')
              }
              style={{
                bottom: 0,
                justifyContent: 'center',
                paddingHorizontal: 12,
                position: 'absolute',
                right: 0,
                top: 0,
              }}
              onPress={() => setShowConfirm((v) => !v)}
            >
              <Ionicons
                color={theme.appTextMuted.get()}
                name={showConfirm ? 'eye-off' : 'eye'}
                size={20}
              />
            </Pressable>
          </View>
          {confirmValue.length > 0 ? (
            <PasswordMatchIndicator confirmPassword={confirmValue} password={passwordValue} />
          ) : null}
          <AuthFieldError message={errors.confirmPassword?.message} />
        </View>
      </View>

      {/* Submit error */}
      {error ? (
        <AppText style={{ color: theme.appError.get(), fontSize: 14, textAlign: 'center' }}>
          {error}
        </AppText>
      ) : null}

      {/* Primary action */}
      <AppButton
        disabled={isLoading || !allRulesMet || !passwordsMatch}
        onPress={() => void onSubmit()}
      >
        {isLoading ? t('auth.signUp.submitting') : t('auth.signUp.submit')}
      </AppButton>

      {/* Footer link */}
      <View
        style={{ alignItems: 'center', flexDirection: 'row', gap: 4, justifyContent: 'center' }}
      >
        <AppText style={{ color: theme.appTextSecondary.get(), fontSize: 14 }}>
          {t('auth.signUp.hasAccount')}
        </AppText>
        <Link href="/(auth)/sign-in">
          <AppText style={{ color: theme.appLink.get(), fontSize: 14, fontWeight: '500' }}>
            {t('auth.signUp.signIn')}
          </AppText>
        </Link>
      </View>
    </View>
  )
}
