// Terms & Conditions Step — displays product-specific terms, requirements, and pricing.
// Applicant must consent before proceeding.

import { useState } from 'react'
import { ChevronDown, ChevronUp, AlertCircle, CheckCircle, FileText, Shield, CreditCard, Home, Users, Building2 } from 'lucide-react'
import { getProductTerms, requiresGuarantors, getGuarantorRequirements } from '../data/productTerms'

const sectionIcons = {
  pricing: CreditCard,
  eligibility: Shield,
  documents: FileText,
  repayment: CreditCard,
  collateral: Home,
  guarantors: Users,
  terms: FileText,
}

const sectionLabels = {
  pricing: 'Interest Rate & Pricing',
  eligibility: 'Eligibility Requirements',
  documents: 'Required Documents',
  repayment: 'Repayment Terms',
  collateral: 'Collateral Requirements',
  guarantors: 'Guarantor Requirements',
  terms: 'Key Terms & Conditions',
}

export function TermsConditionsStep({ formData, updateField, product, readOnly = false }) {
  const [expandedSections, setExpandedSections] = useState({
    pricing: true,
    eligibility: true,
    documents: true,
    repayment: true,
    collateral: true,
    guarantors: true,
    terms: false,
  })
  const [consent, setConsent] = useState(false)

  if (!product) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-foreground mb-2">Select a Product First</h3>
        <p className="text-sm text-muted-foreground">
          Please go back and select a loan product to view its terms and conditions.
        </p>
      </div>
    )
  }

  const terms = getProductTerms(product.id)
  const guarantorReq = getGuarantorRequirements(product.id)

  const toggleSection = (key) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const renderSection = (key, title, content, Icon) => {
    const isExpanded = expandedSections[key]
    return (
      <div key={key} className="border border-border rounded-lg bg-background overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection(key)}
          className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-accent/50 transition-colors"
          aria-expanded={isExpanded}
        >
          <Icon className="h-5 w-5 text-teal-600 flex-shrink-0" aria-hidden="true" />
          <span className="font-medium text-foreground flex-1">{title}</span>
          {isExpanded ? (
            <ChevronUp className="h-5 w-5 text-muted-foreground flex-shrink-0" />
          ) : (
            <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0" />
          )}
        </button>
        {isExpanded && (
          <div className="px-4 pb-4 border-t border-border animate-in fade-in-0 duration-200">
            {typeof content === 'string' ? (
              <div className="mt-3 text-sm text-foreground whitespace-pre-wrap">{content}</div>
            ) : Array.isArray(content) ? (
              <ul className="mt-3 space-y-2">
                {content.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-foreground">
                    <CheckCircle className="h-4 w-4 text-teal-500 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>)}
      </div>
    )
  }

  const handleConsent = (e) => {
    readOnly ? null : (setConsent(e.target.checked), updateField?.('terms_consent', e.target.checked))
  }

  return (
    <div className="space-y-6">
      {/* Product Header */}
      <div className="rounded-lg border border-teal-200 bg-teal-50 p-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-teal-100 flex items-center justify-center">
            <CreditCard className="h-6 w-6 text-teal-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">{product.name}</h2>
            <p className="text-sm text-muted-foreground">
              {product.product_class} • {product.segment} • {product.currency || 'KES'}
            </p>
          </div>
        </div>
      </div>

      {/* Terms Sections */}
      <div className="space-y-4">
        {terms && (
          <>
            {renderSection("pricing", sectionLabels.pricing,
              `Interest Rate: ${terms.interestRate}
Processing Fee: ${terms.processingFee}
Insurance: ${terms.insurance}`,
              sectionIcons.pricing)}
            {renderSection("eligibility", sectionLabels.eligibility, terms.eligibility, sectionIcons.eligibility)}
            {renderSection("documents", sectionLabels.documents, terms.requiredDocuments, sectionIcons.documents)}
            {renderSection("repayment", sectionLabels.repayment, terms.repayment, sectionIcons.repayment)}
            {terms.collateral && terms.collateral !== 'None required (unsecured)' && terms.collateral !== 'None (unsecured revolving)' && (
              renderSection("collateral", sectionLabels.collateral, terms.collateral, sectionIcons.collateral)
            )}
            {guarantorReq.required && (
              renderSection("guarantors", sectionLabels.guarantors, [
                `${guarantorReq.min}–${guarantorReq.max} guarantor(s) required`,
                'Guarantors must be SACCO members in good standing',
                'Guarantors approve via OTP sent to their phone/email',
                'Guarantor liability limited to outstanding loan balance',
              ], sectionIcons.guarantors)
            )}
            {renderSection("terms", sectionLabels.terms, terms.termsAndConditions, sectionIcons.terms)}
          </>
        )}
        {!terms && (
          <div className="p-4 rounded-lg border border-amber-200 bg-amber-50 text-sm text-amber-800">
            Terms and conditions for this product are not yet available. Please contact the SACCO for details.
          </div>
        )}
      </div>

      {/* Consent Checkbox */}
      <div className="rounded-lg border border-border bg-background p-4">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={handleConsent}
            className="mt-1 h-4 w-4 rounded border-border text-teal-600 focus:ring-2 focus:ring-teal-500/20"
            required
            disabled={readOnly}
          />
          <div className="text-sm text-foreground">
            <span className="font-medium">I have read and agree to the terms and conditions</span> for{' '}
            <span className="font-medium">{product.name}</span>
            <span className="text-muted-foreground">, including the interest rate, fees, repayment terms, and collateral requirements (if applicable).</span>
          </div>
        </label>
        {!consent && (
          <p className="mt-2 text-xs text-amber-600">
            You must agree to the terms and conditions to proceed.
          </p>
        )}
      </div>

      {/* Quick Summary */}
      <div className="rounded-lg border border-teal-200 bg-teal-50 p-4">
        <h4 className="font-medium text-teal-800 mb-3 flex items-center gap-2">
          <Shield className="h-4 w-4" /> Quick Summary
        </h4>
        <dl className="grid grid-cols-2 gap-2 text-sm">
          <dt className="text-muted-foreground">Interest Rate</dt>
          <dd className="font-mono text-foreground">{terms?.interestRate || 'N/A'}</dd>
          <dt className="text-muted-foreground">Processing Fee</dt>
          <dd className="font-mono text-foreground">{terms?.processingFee || 'N/A'}</dd>
          <dt className="text-muted-foreground">Max Term</dt>
          <dd className="font-mono text-foreground">{terms?.repayment?.match(/(\d+)\s*months?/)?.[1] || 'N/A'} months</dd>
          <dt className="text-muted-foreground">Guarantors Required</dt>
          <dd className="font-mono text-foreground">{guarantorReq.required ? `${guarantorReq.min}–${guarantorReq.max}` : 'No'}</dd>
        </dl>
      </div>
    </div>
  )
}