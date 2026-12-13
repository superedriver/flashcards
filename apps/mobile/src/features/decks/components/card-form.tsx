import { Ionicons } from '@expo/vector-icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useRef } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { useTheme } from 'tamagui'

import { AiExampleGenerator } from '@/features/ai-examples/components/ai-example-generator'
import { useUnsavedChangesGuard } from '@/features/decks/hooks/use-unsaved-changes-guard'
import { confirmAction, confirmDestructiveAction } from '@/features/decks/utils/confirm-destructive'
import {
  getClipboardTextFromPasteEvent,
  isLikelyFrontPaste,
} from '@/features/decks/utils/parse-bulk-card-lines'
import {
  createCardFormSchema,
  type CardFormValues,
} from '@/features/decks/validation/card-form.schema'
import { AppInput, AppText } from '@/ui/primitives'
import { ErrorState, FieldLabel, FormFieldError } from '@/ui/components'
import { buttonA11yProps, destructiveButtonA11yProps } from '@/ui/utils/accessibility'

const CARD_FORM_MAX_WIDTH = 640

export type FrontPasteDirtyFields = {
  back: boolean
  example: boolean
  notes: boolean
}

type CardFormProps = {
  backFlag?: string
  backPlaceholder?: string
  bulkFill?: { back: string; front: string; key: number } | null
  bulkFrontMessages?: string[] | null
  cancelLabel?: string
  cardId?: string
  defaultValues?: CardFormValues
  errorMessage?: string | null
  frontFlag?: string
  frontPlaceholder?: string
  isSubmitting?: boolean
  onCancel?: () => void
  onClearError?: () => void
  onDelete?: () => Promise<boolean>
  onDiscardQueue?: () => void
  onFrontPaste?: (
    text: string,
    dirtyFields: FrontPasteDirtyFields,
  ) => Promise<'apply-text' | 'handled'>
  onSkip?: () => Promise<'next' | 'empty'>
  onSubmit: (values: CardFormValues) => Promise<boolean>
  queueLength?: number
  resetOnSuccess?: boolean
  showDelete?: boolean
  showSkip?: boolean
  skipLabel?: string
  submitLabel: string
  submittingLabel?: string
  successMessage?: string | null
}

export function CardForm({
  backFlag,
  backPlaceholder,
  bulkFill,
  bulkFrontMessages,
  cancelLabel,
  cardId,
  defaultValues,
  errorMessage,
  frontFlag,
  frontPlaceholder,
  isSubmitting = false,
  onCancel,
  onClearError,
  onDelete,
  onDiscardQueue,
  onFrontPaste,
  onSkip,
  onSubmit,
  queueLength = 0,
  resetOnSuccess = false,
  showDelete = false,
  showSkip = false,
  skipLabel,
  submitLabel,
  submittingLabel,
  successMessage,
}: CardFormProps) {
  const { t } = useTranslation()
  const theme = useTheme()
  const isSubmittingRef = useRef(false)
  const skipFrontChangeUntilRef = useRef(0)
  const cardFormSchema = useMemo(() => createCardFormSchema(t), [t])
  const resolvedCancelLabel = cancelLabel ?? t('common.cancel')

  const {
    control,
    formState: { dirtyFields, errors, isDirty },
    handleSubmit,
    reset,
    setValue,
  } = useForm<CardFormValues>({
    defaultValues: defaultValues ?? {
      back: '',
      example: '',
      front: '',
      notes: '',
    },
    mode: 'onChange',
    resolver: zodResolver(cardFormSchema),
  })

  useEffect(() => {
    if (!bulkFill) {
      return
    }

    setValue('front', bulkFill.front, { shouldDirty: true, shouldValidate: true })
    setValue('back', bulkFill.back, { shouldDirty: true, shouldValidate: true })
    setValue('example', '', { shouldDirty: true, shouldValidate: true })
    setValue('notes', '', { shouldDirty: true, shouldValidate: true })
  }, [bulkFill, setValue])

  const frontValue = useWatch({ control, name: 'front' })
  const backValue = useWatch({ control, name: 'back' })
  const exampleValue = useWatch({ control, name: 'example' })
  const notesValue = useWatch({ control, name: 'notes' })
  const formHasContent = [frontValue, backValue, exampleValue, notesValue].some((value) =>
    Boolean(value?.trim()),
  )
  const canSubmit =
    isDirty &&
    Boolean(frontValue?.trim()) &&
    Boolean(backValue?.trim()) &&
    !errors.front &&
    !errors.back &&
    !errors.example &&
    !errors.notes &&
    !isSubmitting &&
    !(bulkFrontMessages && bulkFrontMessages.length > 0)

  const protectedDirtyFields: FrontPasteDirtyFields = {
    back: Boolean(dirtyFields.back),
    example: Boolean(dirtyFields.example),
    notes: Boolean(dirtyFields.notes),
  }
  const protectedDirtyFieldsRef = useRef(protectedDirtyFields)
  protectedDirtyFieldsRef.current = protectedDirtyFields

  const hasQueue = queueLength > 0
  const leaveTitle = hasQueue
    ? t('decks.createCard.leaveQueueTitle')
    : t('decks.cardForm.unsavedTitle')
  const leaveMessage = hasQueue
    ? t('decks.createCard.leaveQueueMessage', { count: queueLength })
    : t('decks.cardForm.unsavedMessage')

  const { allowLeave, resetLeaveGuard } = useUnsavedChangesGuard(
    isDirty || hasQueue,
    leaveTitle,
    leaveMessage,
    hasQueue ? onDiscardQueue : undefined,
  )

  const handleFormSubmit = handleSubmit(async (values) => {
    if (isSubmittingRef.current || isSubmitting || !canSubmit) {
      return
    }

    isSubmittingRef.current = true
    allowLeave()

    try {
      const didSave = await onSubmit(values)

      if (!didSave) {
        resetLeaveGuard()
        return
      }

      if (resetOnSuccess) {
        reset({
          back: '',
          example: '',
          front: '',
          notes: '',
        })
        resetLeaveGuard()
      }
    } catch {
      resetLeaveGuard()
    } finally {
      isSubmittingRef.current = false
    }
  })

  const clearError = () => {
    onClearError?.()
  }

  const handleCancel = () => {
    if (!onCancel) {
      return
    }

    const leave = () => {
      allowLeave()
      if (hasQueue) {
        onDiscardQueue?.()
      }
      onCancel()
    }

    if (hasQueue) {
      confirmAction(leaveTitle, leaveMessage, leave)
      return
    }

    if (!formHasContent) {
      onCancel()
      return
    }

    confirmAction(t('decks.cardForm.unsavedTitle'), t('decks.cardForm.unsavedMessage'), leave)
  }

  const handleSkip = () => {
    if (!onSkip || isSubmitting) {
      return
    }

    void onSkip().then((outcome) => {
      if (outcome === 'empty') {
        reset({
          back: '',
          example: '',
          front: '',
          notes: '',
        })
        resetLeaveGuard()
      }
    })
  }

  const handleDelete = () => {
    if (!onDelete) {
      return
    }

    confirmDestructiveAction(t('decks.card.deleteTitle'), t('decks.card.deleteMessage'), () => {
      void (async () => {
        allowLeave()

        try {
          const didDelete = await onDelete()

          if (!didDelete) {
            resetLeaveGuard()
          }
        } catch {
          resetLeaveGuard()
        }
      })()
    })
  }

  const exampleField = (
    <Controller
      control={control}
      name="example"
      render={({ field: { onBlur, onChange, value } }) => (
        <AppInput
          accessibilityLabel={t('decks.cardForm.exampleOptional')}
          multiline
          numberOfLines={4}
          placeholder={t('decks.cardForm.exampleOptional')}
          value={value ?? ''}
          onBlur={onBlur}
          onChangeText={(text) => {
            clearError()
            onChange(text)
          }}
          style={{ minHeight: 96 }}
        />
      )}
    />
  )

  return (
    <View style={{ gap: 12, maxWidth: CARD_FORM_MAX_WIDTH, width: '100%' }}>
      <View
        style={{
          backgroundColor: theme.appCard.get(),
          borderColor: theme.appBorder.get(),
          borderRadius: 12,
          borderWidth: 1,
          gap: 12,
          padding: 16,
        }}
      >
        <View>
          <FieldLabel flag={frontFlag}>{t('decks.cardForm.frontLabel')}</FieldLabel>
          <Controller
            control={control}
            name="front"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppInput
                accessibilityLabel={t('decks.cardForm.frontLabel')}
                placeholder={frontPlaceholder ?? (frontFlag ? '' : t('decks.cardForm.front'))}
                value={value}
                onBlur={onBlur}
                onChangeText={(text) => {
                  if (Date.now() < skipFrontChangeUntilRef.current) {
                    return
                  }

                  clearError()

                  if (onFrontPaste && isLikelyFrontPaste(value, text)) {
                    skipFrontChangeUntilRef.current = Date.now() + 50
                    void onFrontPaste(text, protectedDirtyFieldsRef.current).then((outcome) => {
                      if (outcome === 'apply-text') {
                        onChange(text)
                      } else {
                        onChange(value)
                      }
                    })
                    return
                  }

                  onChange(text)
                }}
                onPaste={
                  onFrontPaste
                    ? (event) => {
                        const pasted = getClipboardTextFromPasteEvent(event)

                        if (pasted == null) {
                          return
                        }

                        event.preventDefault()
                        skipFrontChangeUntilRef.current = Date.now() + 50
                        clearError()
                        void onFrontPaste(pasted, protectedDirtyFieldsRef.current).then(
                          (outcome) => {
                            if (outcome === 'apply-text') {
                              onChange(pasted)
                            }
                          },
                        )
                      }
                    : undefined
                }
              />
            )}
          />
          <FormFieldError message={errors.front?.message} />
          {bulkFrontMessages && bulkFrontMessages.length > 0 ? (
            <View
              accessibilityRole="alert"
              style={{
                backgroundColor: theme.appErrorBg.get(),
                borderColor: theme.appError.get(),
                borderRadius: 8,
                borderWidth: 1,
                gap: 4,
                marginTop: 8,
                padding: 10,
              }}
            >
              <AppText style={{ color: theme.appError.get(), fontSize: 13, fontWeight: '700' }}>
                {t('decks.createCard.bulkErrorTitle')}
              </AppText>
              {bulkFrontMessages.map((message, index) => (
                <AppText
                  key={`${index}-${message}`}
                  style={{ color: theme.appError.get(), fontSize: 13 }}
                >
                  {message}
                </AppText>
              ))}
            </View>
          ) : null}
        </View>

        <View>
          <FieldLabel flag={backFlag}>{t('decks.cardForm.backLabel')}</FieldLabel>
          <Controller
            control={control}
            name="back"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppInput
                accessibilityLabel={t('decks.cardForm.backLabel')}
                placeholder={backPlaceholder ?? (backFlag ? '' : t('decks.cardForm.back'))}
                value={value}
                onBlur={onBlur}
                onChangeText={(text) => {
                  clearError()
                  onChange(text)
                }}
              />
            )}
          />
          <FormFieldError message={errors.back?.message} />
        </View>

        {cardId ? (
          <AiExampleGenerator
            cardId={cardId}
            onExampleSelected={(exampleText) =>
              setValue('example', exampleText, { shouldDirty: true, shouldValidate: true })
            }
          >
            {({ generateButton, suggestions }) => (
              <View>
                <View
                  style={{
                    alignItems: 'center',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginBottom: 4,
                  }}
                >
                  <AppText style={{ fontWeight: '600' }}>{t('decks.cardForm.example')}</AppText>
                  {generateButton}
                </View>
                {exampleField}
                <FormFieldError message={errors.example?.message} />
                <View style={{ marginTop: 8 }}>{suggestions}</View>
              </View>
            )}
          </AiExampleGenerator>
        ) : (
          <View>
            <FieldLabel>{t('decks.cardForm.example')}</FieldLabel>
            {exampleField}
            <FormFieldError message={errors.example?.message} />
            <AppText style={{ color: theme.appTextSecondary.get(), fontSize: 13, marginTop: 6 }}>
              {t('decks.cardForm.saveFirstForAi')}
            </AppText>
          </View>
        )}

        <View>
          <FieldLabel>{t('decks.cardForm.notes')}</FieldLabel>
          <Controller
            control={control}
            name="notes"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppInput
                accessibilityLabel={t('decks.cardForm.notesOptional')}
                multiline
                numberOfLines={4}
                placeholder={t('decks.cardForm.notesOptional')}
                value={value ?? ''}
                onBlur={onBlur}
                onChangeText={(text) => {
                  clearError()
                  onChange(text)
                }}
                style={{ minHeight: 96 }}
              />
            )}
          />
          <FormFieldError message={errors.notes?.message} />
        </View>

        {successMessage ? (
          <AppText style={{ color: theme.appSuccess.get(), fontSize: 14, fontWeight: '600' }}>
            {successMessage}
          </AppText>
        ) : null}
        {errorMessage ? <ErrorState message={errorMessage} /> : null}
      </View>

      <Pressable
        {...buttonA11yProps(submitLabel)}
        disabled={!canSubmit}
        onPress={() => void handleFormSubmit()}
        style={{
          alignItems: 'center',
          backgroundColor: theme.appPrimary.get(),
          borderRadius: 8,
          opacity: canSubmit ? 1 : 0.45,
          paddingVertical: 12,
        }}
      >
        <AppText style={{ color: theme.appPrimaryText.get(), fontSize: 15, fontWeight: '700' }}>
          {isSubmitting ? (submittingLabel ?? `${submitLabel}...`) : submitLabel}
        </AppText>
      </Pressable>

      {showSkip && onSkip ? (
        <Pressable
          {...buttonA11yProps(skipLabel ?? t('decks.createCard.skip'))}
          disabled={isSubmitting}
          onPress={handleSkip}
          style={{ alignSelf: 'flex-start', opacity: isSubmitting ? 0.5 : 1, paddingVertical: 4 }}
        >
          <AppText style={{ color: theme.appTextSecondary.get(), fontSize: 15, fontWeight: '600' }}>
            {skipLabel ?? t('decks.createCard.skip')}
          </AppText>
        </Pressable>
      ) : null}

      {onCancel ? (
        <Pressable
          {...buttonA11yProps(resolvedCancelLabel)}
          disabled={isSubmitting}
          onPress={handleCancel}
          style={{ alignSelf: 'flex-start', opacity: isSubmitting ? 0.5 : 1, paddingVertical: 4 }}
        >
          <AppText style={{ color: theme.appTextSecondary.get(), fontSize: 15, fontWeight: '600' }}>
            {resolvedCancelLabel}
          </AppText>
        </Pressable>
      ) : null}

      {showDelete && onDelete ? (
        <View style={{ gap: 8, marginTop: 8 }}>
          <AppText style={{ color: theme.appError.get(), fontSize: 13, fontWeight: '700' }}>
            {t('decks.actions.dangerZone')}
          </AppText>
          <Pressable
            {...destructiveButtonA11yProps(t('decks.card.deleteCardA11y'))}
            disabled={isSubmitting}
            onPress={handleDelete}
            style={{
              alignItems: 'center',
              alignSelf: 'flex-start',
              flexDirection: 'row',
              gap: 6,
              opacity: isSubmitting ? 0.5 : 1,
              paddingVertical: 4,
            }}
          >
            <Ionicons color={theme.appError.get()} name="trash-outline" size={16} />
            <AppText style={{ color: theme.appError.get(), fontSize: 14, fontWeight: '600' }}>
              {t('decks.card.deleteCard')}
            </AppText>
          </Pressable>
        </View>
      ) : null}
    </View>
  )
}
