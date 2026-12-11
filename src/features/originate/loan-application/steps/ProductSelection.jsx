// Product Selection Step — applicant chooses the loan product they want to apply for.
//
// Delegates the catalog UI (cards, filters, detail dialog) to ProductCatalog.
// The header and the shared form contract (`loan_product` / `loan_product_id`)
// are unchanged, so downstream wizard steps are unaffected.
import { FALLBACK_PRODUCTS } from '../hooks/useLoanProducts'
import { ProductCatalog } from '../components/product-catalog'

export function ProductSelectionStep({
  formData,
  updateField,
  products = FALLBACK_PRODUCTS,
  readOnly = false,
}) {
  return (
    <div className="space-y-4">
      <div className="text-center py-4">
        <h2 className="text-lg font-semibold text-foreground mb-1">Select Your Loan Product</h2>
        <p className="text-sm text-muted-foreground">
          Choose the loan product that best fits your needs. Tap "View details" on
          a card to review full terms and requirements.
        </p>
      </div>

      <ProductCatalog
        formData={formData}
        updateField={updateField}
        products={products}
        readOnly={readOnly}
      />
    </div>
  )
}
