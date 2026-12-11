import { useCallback, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Loader2, AlertCircle, RotateCcw, Save } from 'lucide-react'
import { SlidePanel } from './SlidePanel'
import { useLoanApplication } from '../loan-application/hooks/useLoanApplication'
import { useFormDraft } from '../loan-application/hooks/useFormDraft'
import { useLoanProducts } from '../loan-application/hooks/useLoanProducts'
import { PersonalInfoStep } from '../loan-application/steps/PersonalInfo'
import { ProductSelectionStep } from '../loan-application/steps/ProductSelection'
import { TermsConditionsStep } from '../loan-application/steps/TermsConditions'
import { ProductFormStep } from '../loan-application/steps/ProductForm'
import { DocumentsStep } from '../loan-application/steps/Documents'
import { AddressStep } from '../loan-application/steps/AddressStep'
import { IncomeStep } from '../loan-application/steps/IncomeStep'
import { ReviewStep } from '../loan-application/steps/Review'
import {
  STEPS,
  createInitialForm,
  requiredDocumentsFor,
  selectedProduct,
  validateApplication,
  validateStep,
} from '../loan-application/lib/form'

function newIdempotencyKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `app-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export default function NewApplicationDialog({
  open,
  onOpenChange,
  channel = 'APP',
  onCreated,
}) {
  const [submitError, setSubmitError] = useState(null)
  const {
    formData,
    setFormData,
    stepIndex,
    setStepIndex,
    savedAt,
    restoredAt,
    clearDraft,
    resetDraft,
  } = useFormDraft({
    createInitial: createInitialForm,
    maxStep: STEPS.length - 1,
    remote: true,
    channel,
    enabled: open,
  })
  const idempotencyKeyRef = useRef(newIdempotencyKey())

  const { submitApplicationMultipart, submitting, error: hookError } = useLoanApplication()
  const { products, error: productsError } = useLoanProducts()

  const currentStep = STEPS[stepIndex]
  const isLastStep = stepIndex === STEPS.length - 1
  const isBusy = submitting

  const product = useMemo(
    () => selectedProduct(products, formData),
    [products, formData],
  )
  const required = useMemo(() => requiredDocumentsFor(product), [product])
  const stepErrors = useMemo(
    () => validateStep(currentStep.key, formData, { product }),
    [currentStep.key, formData, product],
  )
  const allErrors = useMemo(
    () => validateApplication(formData, { product }),
    [formData, product],
  )

  // Drafts intentionally survive closing the panel; the applicant can resume
  // later. A successful submission clears and resets the draft below.

  const nextStep = useCallback(() => {
    if (stepIndex >= STEPS.length - 1) return
    setStepIndex((i) => i + 1)
  }, [stepIndex])

  const prevStep = useCallback(() => {
    if (stepIndex > 0) setStepIndex((i) => i - 1)
  }, [stepIndex])

  const updateField = useCallback((key, value) => {
    setFormData((prev) => {
      const newValue = typeof value === 'function' ? value(prev[key]) : value
      return { ...prev, [key]: newValue }
    })
  }, [])

  const handleSubmit = useCallback(async () => {
    setSubmitError(null)
    if (allErrors.length) {
      setSubmitError(allErrors.slice(0, 5).join(' '))
      return
    }
    try {
      await submitApplicationMultipart(formData, {
        channel,
        idempotencyKey: idempotencyKeyRef.current,
      })
      idempotencyKeyRef.current = newIdempotencyKey()
      clearDraft()
      resetDraft()
      onOpenChange(false)
      onCreated?.()
    } catch (e) {
      setSubmitError(e.message || 'Failed to submit application')
    }
  }, [allErrors, formData, channel, submitApplicationMultipart, clearDraft, resetDraft, onOpenChange, onCreated])

  return (
    <SlidePanel
      open={open}
      onClose={() => onOpenChange(false)}
      title={`New Application — ${channel}`}
      subtitle="Complete the form to submit a loan application"
    >
      <div className="flex flex-col h-full min-h-0">
        {restoredAt && (
          <div className="mb-3 flex flex-wrap items-center gap-2 rounded-md border border-teal-200 bg-teal-50 p-2.5 text-xs text-teal-900">
            <Save className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
            <span className="flex-1">
              Draft restored from {restoredAt.toLocaleString()}.
            </span>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Start a new application? Your saved draft will be discarded.')) {
                  resetDraft()
                }
              }}
              className="inline-flex items-center gap-1 font-medium text-teal-800 hover:text-teal-900"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" /> Start over
            </button>
          </div>
        )}

        {/* Step indicator */}
        <div className="flex flex-wrap gap-1 mb-4">
          {STEPS.map((step, idx) => (
            <div
              key={step.key}
              className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium border transition-colors"
              style={{
                backgroundColor:
                  idx < stepIndex
                    ? 'rgba(23, 107, 99, 0.1)'
                    : idx === stepIndex
                    ? 'var(--teal)'
                    : 'rgba(235, 245, 244, 0.6)',
                color: idx === stepIndex ? '#ffffff' : idx < stepIndex ? '#0f766e' : '#6b7280',
                borderColor:
                  idx < stepIndex
                    ? 'rgba(23, 107, 99, 0.2)'
                    : idx === stepIndex
                    ? 'var(--teal)'
                    : 'transparent',
              }}
            >
              <span className="font-mono">{idx + 1}</span>
              <span>{step.label}</span>
            </div>
          ))}
        </div>

        {/* Step content — vertical scrollbar inside the panel body */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-6">
          {currentStep.key === 'product-selection' && (
            <ProductSelectionStep
              formData={formData}
              updateField={updateField}
              products={products}
            />
          )}
          {currentStep.key === 'terms-conditions' && (
            <TermsConditionsStep
              formData={formData}
              updateField={updateField}
              product={product}
            />
          )}
          {currentStep.key === 'personal' && (
            <PersonalInfoStep formData={formData} updateField={updateField} />
          )}
          {currentStep.key === 'product-form' && (
            <ProductFormStep
              formData={formData}
              updateField={updateField}
              product={product}
            />
          )}
          {currentStep.key === 'documents' && (
            <DocumentsStep
              formData={formData}
              updateField={updateField}
              product={product}
              required={required}
            />
          )}
          {currentStep.key === 'income' && (
            <IncomeStep formData={formData} updateField={updateField} product={product} />
          )}
          {currentStep.key === 'address' && (
            <AddressStep formData={formData} updateField={updateField} />
          )}
          {currentStep.key === 'review' && (
            <ReviewStep
              formData={formData}
              updateField={updateField}
              product={product}
              required={required}
            />
          )}
        </div>

        {productsError && (
          <div className="mt-3 p-2 rounded-md border border-amber-200 bg-amber-50 text-xs text-amber-800">
            Could not load the product catalogue — showing the default catalogue. {productsError.message}
          </div>
        )}

        {/* Validation + submit errors */}
        {stepErrors.length > 0 && !isLastStep && (
          <div className="mt-3 p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-800">
            <div className="flex items-center gap-1.5 font-medium mb-1">
              <AlertCircle className="h-3.5 w-3.5" /> Complete this step to continue
            </div>
            <ul className="list-disc list-inside space-y-0.5">
              {stepErrors.slice(0, 4).map((error) => <li key={error}>{error}</li>)}
            </ul>
          </div>
        )}
        {(submitError || hookError) && (
          <div className="mt-3 p-3 rounded-lg border border-destructive/20 bg-destructive/5 text-sm text-destructive">
            {submitError || hookError}
          </div>
        )}

        {/* Navigation footer — pinned at bottom */}
        <div className="flex justify-between items-center pt-6 border-t border-border shrink-0">
          {stepIndex > 0 ? (
            <button onClick={prevStep} disabled={isBusy} className="btn ghost whitespace-nowrap">
              <ChevronLeft className="h-4 w-4 mr-2" /> Previous
            </button>
          ) : null}

          <div className="text-xs text-muted-foreground font-mono whitespace-nowrap text-center">
            <div>Step {stepIndex + 1} of {STEPS.length}</div>
            <div className="mt-0.5 text-[10px] text-muted-foreground/80" aria-live="polite">
              {savedAt ? `Saved ${savedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Autosave on'}
            </div>
          </div>

          {isLastStep ? (
            <button
              onClick={handleSubmit}
              disabled={isBusy || allErrors.length > 0}
              className="btn"
              title={allErrors.length ? allErrors[0] : undefined}
            >
              {isBusy ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Submitting…
                </>
              ) : (
                'Submit Application'
              )}
            </button>
          ) : (
            <button
              onClick={nextStep}
              disabled={isBusy}
              className="btn"
            >
              Next <ChevronRight className="h-4 w-4 ml-2" />
            </button>
          )}
        </div>
      </div>
    </SlidePanel>
  )
}
