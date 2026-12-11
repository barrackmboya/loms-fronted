// Product Form Step — resolves and renders the appropriate product-specific form component.
// This replaces the old LoanDetailsStep and includes product-specific fields.

import { useMemo } from 'react'
import { GenericLoanForm } from '../forms/GenericLoanForm'
import { HomeLoanForm } from '../forms/HomeLoanForm'
import { WezashaGroupsForm } from '../forms/WezashaGroupsForm'
import { WezashaRevisedForm } from '../forms/WezashaRevisedForm'
import { SecuredLoanForm } from '../forms/SecuredLoanForm'

// Mapping of KPS SACCO product IDs to form components
const PRODUCT_FORM_COMPONENTS = {
  // Home Loan
  'home-loan': HomeLoanForm,

  // Unsecured personal loans → Generic Loan Form (KPS)
  'jumbo-loan': GenericLoanForm,
  'premier-loan': GenericLoanForm,
  'mega-loan': GenericLoanForm,
  'super-loan': GenericLoanForm,
  'refinancing-loan': GenericLoanForm,
  'muslim-normal-loan': GenericLoanForm,
  'normal-loan': GenericLoanForm,
  'emergency-loan': GenericLoanForm,
  'muslim-emergency-loan': GenericLoanForm,
  'school-fees-loan': GenericLoanForm,
  'bima-loan': GenericLoanForm,

  // Secured → Secured Loan Form
  'asset-financing-loan': SecuredLoanForm,

  // KPS Wezasha products → Wezasha forms
  'wezasha-groups-loan': WezashaGroupsForm,
  'wezasha-revised-loan': WezashaRevisedForm,
}

export function ProductFormStep({ formData, updateField, product, readOnly = false }) {
  const FormComponent = useMemo(() => {
    if (!product) return GenericLoanForm
    return PRODUCT_FORM_COMPONENTS[product.id] || GenericLoanForm
  }, [product?.id])

  if (!FormComponent) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No form available for this product.</p>
      </div>
    )
  }

  return <FormComponent formData={formData} updateField={updateField} product={product} readOnly={readOnly} />
}
