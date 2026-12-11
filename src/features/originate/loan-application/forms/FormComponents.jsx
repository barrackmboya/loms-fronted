// PDF-faithful form primitives for the digitized loan application forms.
//
// These components mirror the layout of the source PDFs (letterhead, reference
// badge, navy title band, blue section headings, underlined fields) while
// remaining ordinary, accessible HTML controls. That gives us validation,
// responsive layouts and screen-reader support that an embedded PDF cannot.
//
// The rendered paper is also the source for "Download PDF": sections are
// marked with `data-pdf-block` so the exporter can paginate them cleanly.

import {
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  useRef,
  useState,
} from 'react'
import { AlertCircle, Check, ChevronDown, Download, Loader2, Printer, X } from 'lucide-react'
import kpsLogo from '../../../../assets/kps-logo.png'
import { SignaturePad } from './SignaturePad'
import { downloadFormAsPdf, printForm } from './pdf-export'

// Ensure the print/brand styles are present even when a form is rendered in
// isolation (tests, storybook, print preview).
import './form-styles.css'

const SACCO_CONTACT =
  'Kenya Police Sacco Plaza, Ngara Road, off Muranga Road, A/P.O. Box 51042-00200, Nairobi. ' +
  'Plot No. 0709825000. E/ info@policesacco.com W/ www.policesacco.com'

function slugTitle(value) {
  return String(value || 'loan-application')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'loan-application'
}

/* --------------------------------------------------------------------------
   Page shell
   -------------------------------------------------------------------------- */

export function LoanForm({
  theme = 'generic',
  themeClass: themeClassProp,
  productName,
  title,
  subtitle,
  reference,
  formRef,
  children,
  className = '',
  showToolbar = true,
  downloadFileName,
}) {
  const paperRef = useRef(null)
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState(null)

  const themeClass = themeClassProp || `form-theme-${theme}`
  const resolvedTitle = title || `${productName || 'Loan'} Application Form`
  const fileName = downloadFileName || `${slugTitle(resolvedTitle)}.pdf`

  const handleDownload = async () => {
    setDownloadError(null)
    setDownloading(true)
    try {
      await downloadFormAsPdf(paperRef.current, fileName)
    } catch (error) {
      console.error('PDF export failed:', error)
      setDownloadError('Could not generate the PDF. Please use Print instead.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className={`loan-form pdf-form ${themeClass} ${className}`}>
      <div className="pdf-form__paper" ref={paperRef}>
        <PdfLetterhead reference={reference || formRef} />
        <div className="pdf-form-banner" data-pdf-block>
          <h1 className="pdf-form-banner__title">{resolvedTitle}</h1>
          {subtitle && <p className="pdf-form-banner__subtitle">{subtitle}</p>}
        </div>
        <div className="loan-form__body">{children}</div>
        <PdfFooter />
      </div>

      {showToolbar && (
        <div className="pdf-form__toolbar no-print">
          <p className="pdf-form__toolbar-note">
            This editable form mirrors the official PDF. Download a completed copy for your records.
          </p>
          <div className="pdf-form__toolbar-actions">
            <button
              type="button"
              onClick={printForm}
              className="loan-form__btn loan-form__btn--secondary"
            >
              <Printer className="loan-form__btn-icon" aria-hidden="true" /> Print
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="loan-form__btn loan-form__btn--primary"
            >
              {downloading ? (
                <Loader2 className="loan-form__btn-icon animate-spin" aria-hidden="true" />
              ) : (
                <Download className="loan-form__btn-icon" aria-hidden="true" />
              )}
              {downloading ? 'Preparing PDF…' : 'Download PDF'}
            </button>
          </div>
          {downloadError && (
            <p className="pdf-form__toolbar-error" role="alert">{downloadError}</p>
          )}
        </div>
      )}
    </div>
  )
}

export function PdfLetterhead({ reference = 'KNPS/F07A Rev. 2023' }) {
  return (
    <header className="pdf-letterhead" data-pdf-block>
      <div className="pdf-letterhead__top">
        <div className="pdf-letterhead__brand">
          <img
            src={kpsLogo}
            alt="Kenya National Police DT SACCO"
            className="pdf-letterhead__logo"
          />
          <div>
            <p className="pdf-letterhead__org">Kenya National<br />Police DT SACCO</p>
            <p className="pdf-letterhead__tagline">United for Prosperity</p>
          </div>
        </div>
        {reference && <div className="pdf-letterhead__ref">{reference}</div>}
      </div>
      <p className="pdf-letterhead__contact">{SACCO_CONTACT}</p>
    </header>
  )
}

export function PdfFooter() {
  return (
    <footer className="pdf-form-footer" data-pdf-block>
      KENYA NATIONAL POLICE DT SACCO IS ISO 9001:2015 CERTIFIED
    </footer>
  )
}

export function LoanFormPage({ children }) {
  return <div className="loan-form__page">{children}</div>
}

export function LoanFormHeader({
  icon: Icon,
  title,
  subtitle,
  formRef,
  dark = false,
  className = '',
}) {
  return (
    <header className={`loan-form__header ${dark ? 'loan-form__header--dark' : ''} ${className}`}>
      <div className="loan-form__header-content">
        {Icon && <div className="loan-form__logo"><Icon className="w-6 h-6" aria-hidden="true" /></div>}
        <div>
          <h1 className="loan-form__title">{title}</h1>
          {subtitle && <p className="loan-form__subtitle">{subtitle}</p>}
          {formRef && <p className="loan-form__form-ref">{formRef}</p>}
        </div>
      </div>
    </header>
  )
}

/* --------------------------------------------------------------------------
   Sections and layout
   -------------------------------------------------------------------------- */

export function LoanFormSection({ icon: Icon, title, required = false, children, className = '' }) {
  return (
    <section className={`loan-form__section ${className}`} data-pdf-block>
      <div className="loan-form__section-legend">
        {Icon && <Icon className="loan-form__section-legend-icon" aria-hidden="true" />}
        <h2 className="loan-form__section-legend-label">
          {title}
          {required && <span className="loan-form__section-legend-required"> (Required)</span>}
        </h2>
      </div>
      <div className="loan-form__section-body">{children}</div>
    </section>
  )
}

export function LoanFormGrid({ columns = 1, children, className = '' }) {
  return (
    <div className={`loan-form__grid loan-form__grid--${columns} ${className}`}>{children}</div>
  )
}

/* --------------------------------------------------------------------------
   Fields
   -------------------------------------------------------------------------- */

export function LoanFormField({
  label,
  required = false,
  children,
  hint,
  error,
  fullWidth = false,
  className = '',
}) {
  const autoId = useId()
  const childId = isValidElement(children) ? children.props.id : undefined
  const controlId = childId || autoId
  const errorId = `${controlId}-error`
  const hintId = `${controlId}-hint`
  const describedBy = [error ? errorId : null, hint && !error ? hintId : null]
    .filter(Boolean)
    .join(' ')

  const attachable =
    isValidElement(children) &&
    [Input, Select, Textarea, LoanFormCurrencyInput].includes(children.type)

  const control = attachable
    ? cloneElement(children, {
        id: controlId,
        'aria-invalid': error ? 'true' : undefined,
        'aria-describedby': describedBy || undefined,
      })
    : children

  return (
    <div className={`loan-form__field ${fullWidth ? 'loan-form__field--full' : ''} ${className}`}>
      <label
        className={`loan-form__label ${required ? 'loan-form__label-required' : ''}`}
        htmlFor={attachable ? controlId : undefined}
      >
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {control}
      {hint && !error && (
        <p className="loan-form__hint" id={hintId}>{hint}</p>
      )}
      {error && (
        <p className="loan-form__error" id={errorId} role="alert">
          <AlertCircle className="loan-form__error-icon" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}

const Input = forwardRef(function Input({ prefix, error, className = '', ...props }, ref) {
  const hasPrefix = !!prefix
  return (
    <div className="loan-form__input-wrapper">
      {hasPrefix && <span className="loan-form__input-prefix">{prefix}</span>}
      <input
        ref={ref}
        className={`loan-form__input ${hasPrefix ? 'loan-form__input--prefix' : ''} ${error ? 'loan-form__input--error' : ''} ${className}`}
        aria-invalid={error ? 'true' : undefined}
        {...props}
      />
    </div>
  )
})
Input.displayName = 'Input'
export { Input }

const Select = forwardRef(function Select({
  error,
  options,
  placeholder,
  className = '',
  children,
  ...props
}, ref) {
  return (
    <div className="loan-form__select-wrapper">
      <select
        ref={ref}
        className={`loan-form__select ${error ? 'loan-form__select--error' : ''} ${className}`}
        aria-invalid={error ? 'true' : undefined}
        {...props}
      >
        {placeholder != null && <option value="">{placeholder}</option>}
        {options?.map((option) => {
          const isObject = option != null && typeof option === 'object'
          const value = isObject ? option.value : option
          const label = isObject ? option.label ?? option.value : option
          return (
            <option key={String(value)} value={value}>
              {label}
            </option>
          )
        })}
        {children}
      </select>
      <ChevronDown className="loan-form__select-icon" aria-hidden="true" />
    </div>
  )
})
Select.displayName = 'Select'
export { Select }

const Textarea = forwardRef(function Textarea({ error, className = '', ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={`loan-form__textarea ${error ? 'loan-form__textarea--error' : ''} ${className}`}
      aria-invalid={error ? 'true' : undefined}
      {...props}
    />
  )
})
Textarea.displayName = 'Textarea'
export { Textarea }

// Aliases used by the digitized product forms.
export { Input as LoanFormInput, Select as LoanFormSelect, Textarea as LoanFormTextarea }

export const LoanFormCurrencyInput = forwardRef(function LoanFormCurrencyInput(
  { symbol = 'KES', error, className = '', ...props },
  ref,
) {
  return (
    <div className={`loan-form__currency-wrapper ${className}`}>
      <span className="loan-form__currency-symbol">{symbol}</span>
      <input
        ref={ref}
        type="number"
        className={`loan-form__currency-input ${error ? 'loan-form__input--error' : ''}`}
        aria-invalid={error ? 'true' : undefined}
        {...props}
      />
    </div>
  )
})
LoanFormCurrencyInput.displayName = 'LoanFormCurrencyInput'

/* --------------------------------------------------------------------------
   Checkbox & radio groups
   -------------------------------------------------------------------------- */

export function LoanFormCheckboxGroup({
  label,
  required = false,
  options = [],
  value,
  onChange,
  error,
  hint,
  disabled = false,
  className = '',
}) {
  const groupId = useId()
  const selected = Array.isArray(value) ? value : []
  const handleChange = (optValue) => {
    if (disabled) return
    onChange?.(
      selected.includes(optValue)
        ? selected.filter((entry) => entry !== optValue)
        : [...selected, optValue],
    )
  }

  return (
    <fieldset className={`loan-form__field loan-form__checkbox-set ${className}`}>
      {label && (
        <legend className="loan-form__label">
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </legend>
      )}
      <div className="loan-form__checkbox-group">
        {options.map((opt, index) => {
          const id = `${groupId}-${index}`
          return (
            <label
              key={opt.value}
              htmlFor={id}
              className={`loan-form__checkbox-item ${disabled ? 'is-disabled' : ''}`}
            >
              <input
                id={id}
                type="checkbox"
                value={opt.value}
                checked={selected.includes(opt.value)}
                onChange={() => handleChange(opt.value)}
                className="loan-form__checkbox-input"
                disabled={disabled}
              />
              <span className="loan-form__checkbox-label">{opt.label}</span>
            </label>
          )
        })}
      </div>
      {hint && !error && <p className="loan-form__hint">{hint}</p>}
      {error && <p className="loan-form__error" role="alert">{error}</p>}
    </fieldset>
  )
}

export function LoanFormRadioGroup({
  label,
  required = false,
  options = [],
  value,
  onChange,
  error,
  hint,
  vertical = false,
  disabled = false,
  className = '',
}) {
  const groupId = useId()
  return (
    <fieldset className={`loan-form__field loan-form__radio-set ${className}`}>
      {label && (
        <legend className="loan-form__label">
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </legend>
      )}
      <div className={`loan-form__radio-group ${vertical ? 'loan-form__radio-group--vertical' : ''}`}>
        {options.map((opt, index) => {
          const id = `${groupId}-${index}`
          return (
            <label
              key={opt.value}
              htmlFor={id}
              className={`loan-form__radio-item ${disabled ? 'is-disabled' : ''}`}
            >
              <input
                id={id}
                type="radio"
                value={opt.value}
                checked={value === opt.value}
                onChange={() => !disabled && onChange?.(opt.value)}
                className="loan-form__radio-input"
                disabled={disabled}
              />
              <span className="loan-form__radio-label">{opt.label}</span>
            </label>
          )
        })}
      </div>
      {hint && !error && <p className="loan-form__hint">{hint}</p>}
      {error && <p className="loan-form__error" role="alert">{error}</p>}
    </fieldset>
  )
}

/* --------------------------------------------------------------------------
   Signatures
   -------------------------------------------------------------------------- */

export { SignaturePad }

export function LoanFormSignatures({ count = 2, children, className = '' }) {
  return (
    <div className={`loan-form__signatures loan-form__signatures--${count} ${className}`}>
      {children}
    </div>
  )
}

export function LoanFormSignatureBlock({ title, children, className = '' }) {
  return (
    <div className={`loan-form__signature-block ${className}`}>
      <div className="loan-form__signature-title">{title}</div>
      {children}
    </div>
  )
}

/* --------------------------------------------------------------------------
   Dynamic rows
   -------------------------------------------------------------------------- */

export function LoanFormDynamicList({
  items,
  renderRow,
  onAdd,
  onRemove,
  maxItems,
  addLabel = 'Add Item',
  addDisabled = false,
  className = '',
}) {
  return (
    <div className={`loan-form__dynamic-list ${className}`}>
      {items.map((item, index) => (
        <div key={item.id || index} className="loan-form__dynamic-row">
          <div className="loan-form__dynamic-row-header">
            <span className="loan-form__dynamic-row-title">
              {renderRow(item, index, true)}
            </span>
            <button
              type="button"
              onClick={() => onRemove?.(index)}
              className="loan-form__dynamic-row-remove no-print"
            >
              <X className="w-3 h-3" aria-hidden="true" /> Remove
            </button>
          </div>
          <div className="loan-form__dynamic-row-grid loan-form__dynamic-row-grid--3">
            {renderRow(item, index, false)}
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={onAdd}
        disabled={addDisabled || (maxItems && items.length >= maxItems)}
        className="loan-form__add-row-btn no-print"
      >
        <span className="loan-form__btn-icon">+</span>
        {addLabel} ({items.length}{maxItems ? `/${maxItems}` : ''})
      </button>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Buttons, progress, status & alerts
   -------------------------------------------------------------------------- */

export function LoanFormButton({
  variant = 'primary',
  icon: Icon,
  loading = false,
  children,
  className = '',
  ...props
}) {
  const variantClass = `loan-form__btn--${variant}`
  return (
    <button
      type="button"
      className={`loan-form__btn ${variantClass} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <Loader2 className="loan-form__btn-icon animate-spin" aria-hidden="true" />
      ) : Icon ? (
        <Icon className="loan-form__btn-icon" aria-hidden="true" />
      ) : null}
      {children}
    </button>
  )
}

export function LoanFormProgress({ value, max = 100, label, subLabel, className = '' }) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className={`loan-form__progress ${className}`}>
      <div className="loan-form__progress-bar">
        <div className="loan-form__progress-fill" style={{ width: `${percentage}%` }} />
      </div>
      <div className="loan-form__progress-text">
        <span>{label || `${value} / ${max}`}</span>
        {subLabel && <span>{subLabel}</span>}
      </div>
    </div>
  )
}

export function LoanFormStatusBadge({ status, children, className = '' }) {
  const statusClass = `loan-form__status-badge loan-form__status-badge--${status} ${className}`
  return <span className={statusClass}>{children}</span>
}

export function LoanFormAlert({ type = 'info', title, children, icon: Icon, className = '' }) {
  const typeClass = `loan-form__alert loan-form__alert--${type} ${className}`
  return (
    <div className={typeClass} role="alert">
      {Icon && <Icon className="loan-form__alert-icon" aria-hidden="true" />}
      <div className="loan-form__alert-content">
        {title && <div className="loan-form__alert-title">{title}</div>}
        <div className="loan-form__alert-text">{children}</div>
      </div>
    </div>
  )
}

export function LoanFormToast({ type = 'info', message, onClose, className = '' }) {
  const typeClass = `loan-form__toast loan-form__toast--${type} ${className}`
  return (
    <div className={typeClass} onClick={onClose}>
      <span>{message}</span>
      <button
        type="button"
        className="loan-form__toast-close"
        onClick={(event) => {
          event.stopPropagation()
          onClose?.()
        }}
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Field helpers
   -------------------------------------------------------------------------- */

export function createFieldHandler(setField, transform) {
  return (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setField(key, transform ? transform(value) : value)
  }
}

export function createArrayFieldHandler(setField) {
  return (key) => (newArray) => {
    setField(key, newArray)
  }
}

export const FormComponents = {
  LoanForm,
  PdfLetterhead,
  PdfFooter,
  LoanFormPage,
  LoanFormHeader,
  LoanFormSection,
  LoanFormGrid,
  LoanFormField,
  Input,
  Select,
  Textarea,
  LoanFormInput: Input,
  LoanFormSelect: Select,
  LoanFormTextarea: Textarea,
  LoanFormCurrencyInput,
  LoanFormCheckboxGroup,
  LoanFormRadioGroup,
  SignaturePad,
  LoanFormDynamicList,
  LoanFormSignatures,
  LoanFormSignatureBlock,
  LoanFormButton,
  LoanFormProgress,
  LoanFormStatusBadge,
  LoanFormAlert,
  LoanFormToast,
  createFieldHandler,
  createArrayFieldHandler,
}
