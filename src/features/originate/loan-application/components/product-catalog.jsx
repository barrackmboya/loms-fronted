// ProductCatalog — container wiring the product grid, quick filters and detail
// dialog together, and mapping selection onto the shared form contract.
//
// Keeps `ProductSelection.jsx` thin: it only passes `formData` / `updateField`
// through. The form fields written here (`loan_product`, `loan_product_id`)
// are identical to the previous inline grid, so downstream wizard steps are
// unaffected.
import { useState } from 'react'
import { FALLBACK_PRODUCTS } from '../hooks/useLoanProducts'
import { ProductGrid } from '../../../../components/ui/product-grid'
import { ProductDetailDialog } from '../../../../components/ui/product-detail-dialog'

export function ProductCatalog({
  formData,
  updateField,
  products = FALLBACK_PRODUCTS,
  readOnly = false,
}) {
  const options = Array.isArray(products) && products.length > 0 ? products : FALLBACK_PRODUCTS
  const selectedId = formData?.loan_product_id ?? null
  const [dialogOpen, setDialogOpen] = useState(false)
  const [detailProduct, setDetailProduct] = useState(null)

  const handleSelect = (product) => {
    if (readOnly) return
    updateField?.('loan_product', product.name)
    updateField?.('loan_product_id', product.id)
  }

  const handleViewDetails = (product) => {
    setDetailProduct(product)
    setDialogOpen(true)
  }

  return (
    <div className="space-y-5">
      <ProductGrid
        products={options}
        selectedId={selectedId}
        onSelect={handleSelect}
        onViewDetails={handleViewDetails}
        readOnly={readOnly}
      />

      {detailProduct && (
        <ProductDetailDialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open)
            if (!open) setDetailProduct(null)
          }}
          product={detailProduct}
        />
      )}

      {!selectedId && (
        <div className="p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-800">
          Please select a loan product to continue.
        </div>
      )}
    </div>
  )
}
