// ApplyPage — standalone multi-step loan application form.
// Shares the dialog's form contract (lib/form.js) so both entry points submit
// exactly the same payload.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2, AlertCircle, Clock, RotateCcw, Save } from 'lucide-react'
import { useLoanApplication } from './hooks/useLoanApplication'
import { useFormDraft } from './hooks/useFormDraft'
import { StepMenu } from './components/StepMenu'
import { useLoanProducts } from './hooks/useLoanProducts'
import { PersonalInfoStep } from './steps/PersonalInfo'
import { ProductSelectionStep } from './steps/ProductSelection'
import { TermsConditionsStep } from './steps/TermsConditions'
import { ProductFormStep } from './steps/ProductForm'
import { GuarantorsStep } from './steps/GuarantorsStep'
import { DocumentsStep } from './steps/Documents'
import { AddressStep } from './steps/AddressStep'
import { IncomeStep } from './steps/IncomeStep'
import { ReviewStep } from './steps/Review'
import {
  STEPS,
  createInitialForm,
  requiredDocumentsFor,
  selectedProduct,
  validateApplication,
  validateStep,
} from './lib/form'

function newIdempotencyKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `app-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function newIdempotencyKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `app-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function ApplyPage({ onBack }) {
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
  })
  const [submitError, setSubmitError] = useState(null)
  const [showGuarantorBanner, setShowGuarantorBanner] = useState(false)
  const idempotencyKeyRef = useRef(newIdempotencyKey())

  const { submitApplicationMultipart, submitting, error: hookError, applicationId, extractedData, triggerExtraction, applyPrefill } = useLoanApplication()
  const { products, error: productsError } = useLoanProducts()

  const product = useMemo(() => selectedProduct(products, formData), [products, formData])
  const required = useMemo(() => requiredDocumentsFor(product), [product])

  const currentStep = STEPS[stepIndex]
  const isLastStep = stepIndex === STEPS.length - 1
  const stepErrors = useMemo(
    () => validateStep(currentStep.key, formData, { product }),
    [currentStep.key, formData, product],
  )
  const allErrors = useMemo(
    () => validateApplication(formData, { product }),
    [formData, product],
  )

  // Check for pending guarantors
  const pendingGuarantors = useMemo(
    () => (formData.guarantors || []).filter((g) => g.status !== 'APPROVED'),
    [formData.guarantors],
  )

  // Show guarantor banner on review step if there are pending guarantors
  useEffect(() => {
    if (currentStep.key === 'review' && pendingGuarantors.length > 0) {
      setShowGuarantorBanner(true)
    } else {
      setShowGuarantorBanner(false)
    }
  }, [currentStep.key, pendingGuarantors])

  // Apply extracted-data prefill when entering a step that has it. Only
  // fields still empty are filled — extracted values are hints, not locks.
  useEffect(() => {
    if (currentStep.key !== 'personal' && currentStep.key !== 'income') return
    const updates = applyPrefill(currentStep.key)
    if (Object.keys(updates).length === 0) return
    setFormData((prev) => {
      const next = { ...prev }
      let changed = false
      for (const [key, value] of Object.entries(updates)) {
        const current = next[key]
        const empty = current == null || current === '' || (typeof current === 'object' && !current)
        if (empty && value != null && value !== '') {
          next[key] = value
          changed = true
        }
      }
      return changed ? next : prev
    })
  }, [currentStep.key, applyPrefill])

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const goToStep = useCallback((idx) => {
    setStepIndex(idx)
    scrollToTop()
  }, [setStepIndex, scrollToTop])

  const nextStep = useCallback(() => {
    if (stepIndex >= STEPS.length - 1) return
    setStepIndex((i) => i + 1)
    scrollToTop()
  }, [stepIndex, scrollToTop])

  const prevStep = useCallback(() => {
    if (stepIndex > 0) {
      setStepIndex((i) => i - 1)
      scrollToTop()
    }
  }, [stepIndex, scrollToTop])

  const updateField = useCallback((key, value) => {
    setFormData((prev) => {
      const newValue = typeof value === 'function' ? value(prev[key]) : value
      return { ...prev, [key]: newValue }
    })
  }, [])

  const handleSubmit = useCallback(async () => {
    setSubmitError(null)
    // Use validateSubmission for final submit check (includes guarantor approval)
    const submissionErrors = validateApplication(formData, { product })
    if (submissionErrors.length) {
      setSubmitError(submissionErrors.slice(0, 5).join(' '))
      // Scroll to review step if guarantor errors
      if (submissionErrors.some((e) => e.includes('guarantor'))) {
        setStepIndex(STEPS.length - 1)
      }
      return
    }
    try {
      await submitApplicationMultipart(formData, {
        channel: 'APP',
        idempotencyKey: idempotencyKeyRef.current,
      })
      clearDraft()
      idempotencyKeyRef.current = newIdempotencyKey()
      onBack()
    } catch (e) {
      setSubmitError(e.message || 'Failed to submit application')
    }
  }, [formData, product, submitApplicationMultipart, onBack])

  // Keep the page title in sync with the rest of the app.
  useEffect(() => {
    document.title = 'New Loan Application'
  }, [])

  return (
    <div className="max-w-5xl mx-auto space-y-6 p-4">
      <div className="flex items-center gap-2">
        <button
          onClick={onBack}
          className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to applications
        </button>
      </div>

      <div className="border-b border-border pb-4 mb-6">
        <h1 className="text-2xl font-semibold text-foreground">New Loan Application</h1>
        <p className="text-sm text-muted-foreground">
          Complete the form to submit a loan application
        </p>
      </div>

      {restoredAt && (
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-lg border border-teal-200 bg-teal-50 text-sm text-teal-900">
          <Save className="h-4 w-4 text-teal-700" aria-hidden="true" />
          <span className="flex-1">
            Draft restored from {restoredAt.toLocaleString()}. Continue where you left off.
          </span>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Start a new application? Your saved draft will be discarded.')) {
                resetDraft()
              }
            }}
            className="btn ghost text-xs inline-flex items-center gap-1"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Start over
          </button>
        </div>
      )}

      <StepMenu steps={STEPS} activeIndex={stepIndex} onStepClick={goToStep} />

      {/* Guarantor pending notification banner */}
      {showGuarantorBanner && (
        <div className="p-4 rounded-lg border border-amber-200 bg-amber-50">
          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-amber-800">Guarantor Approvals Pending</p>
              <p className="text-sm text-amber-700 mt-1">
                {pendingGuarantors.length} guarantor{pendingGuarantors.length > 1 ? 's' : ''} still need to approve.
                The application cannot be submitted until all guarantors have approved.
              </p>
              <p className="text-xs text-amber-600 mt-2">
                You can continue editing other sections. Guarantors will receive OTP via SMS and email.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {currentStep.key === 'personal' && (
          <PersonalInfoStep
            formData={formData}
            updateField={updateField}
            readOnly={false}
          />
        )}
        {currentStep.key === 'product-selection' && (
          <ProductSelectionStep
            formData={formData}
            updateField={updateField}
            products={products}
            readOnly={false}
          />
        )}
        {currentStep.key === 'terms-conditions' && (
          <TermsConditionsStep
            formData={formData}
            updateField={updateField}
            product={product}
            readOnly={false}
          />
        )}
        {currentStep.key === 'product-form' && (
          <ProductFormStep
            formData={formData}
            updateField={updateField}
            product={product}
            readOnly={false}
          />
        )}
        {currentStep.key === 'guarantors' && (
          <GuarantorsStep
            formData={formData}
            updateField={updateField}
            product={product}
            readOnly={false}
          />
        )}
        {currentStep.key === 'documents' && (
          <DocumentsStep
            formData={formData}
            updateField={updateField}
            product={product}
            required={required}
            readOnly={false}
            triggerExtraction={triggerExtraction}
            applicationId={applicationId}
          />
        )}
        {currentStep.key === 'income' && (
          <IncomeStep
            formData={formData}
            updateField={updateField}
            product={product}
            readOnly={false}
          />
        )}
        {currentStep.key === 'address' && (
          <AddressStep
            formData={formData}
            updateField={updateField}
            readOnly={false}
          />
        )}
        {currentStep.key === 'review' && (
          <ReviewStep
            formData={formData}
            updateField={updateField}
            product={product}
            required={required}
            readOnly={false}
          />
        )}

      </div>

      {productsError && (
        <div className="p-2 rounded-md border border-amber-200 bg-amber-50 text-xs text-amber-800">
          Could not load the product catalogue — showing the default catalogue. {productsError.message}
        </div>
      )}

      {stepErrors.length > 0 && !isLastStep && (
        <div className="p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-800">
          <div className="flex items-center gap-1.5 font-medium mb-1">
            <AlertCircle className="h-3.5 w-3.5" /> Complete this step to continue
          </div>
          <ul className="list-disc list-inside space-y-0.5">
            {stepErrors.slice(0, 4).map((error) => <li key={error}>{error}</li>)}
          </ul>
        </div>
      )}
      {(submitError || hookError) && (
        <div className="p-3 rounded-lg border border-destructive/20 bg-destructive/5 text-sm text-destructive">
          {submitError || hookError}
        </div>
      )}

      <div className="flex justify-between items-center pt-6 border-t border-border">
        {stepIndex > 0 ? (
          <button onClick={prevStep} disabled={submitting} className="btn ghost whitespace-nowrap">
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
          <button onClick={handleSubmit} disabled={submitting || allErrors.length > 0} className="btn">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Submitting…
              </>
            ) : (
              'Submit Application'
            )}
          </button>
        ) : (
          <button onClick={nextStep} disabled={submitting} className="btn">
            Next <ChevronRight className="h-4 w-4 ml-2" />
          </button>
        )}
      </div>
    </div>
  )
}
