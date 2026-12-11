// ProductCard — a reusable, neumorphic product tile for the loan products catalog.
//
// Displays key product facts at a glance (amount range, term, rate, fee), a
// colour-coded SECURED / UNSECURED badge, and a "Select" action that writes to
// the shared form contract (loan_product / loan_product_id). A secondary
// "View details" action opens the product detail dialog.
//
// Kept free of wizard logic so it can be reused anywhere a product is shown.
import { getProductTerms } from '../../features/originate/loan-application/data/productTerms'
import { formatCurrency } from '../../lib/format'
import { cn } from '../../lib/utils'
import { Badge } from './badge'
import { Check, ChevronRight, CreditCard, Home, Shield } from 'lucide-react'

const CLASS_ICON = {
  SECURED: Shield,
  UNSECURED: CreditCard,
}

const productIcons = {
  'home-loan': Home,
}

function iconFor(product) {
  return productIcons[product.id] || CLASS_ICON[product.product_class] || CreditCard
}

export function ProductCard({
  product,
  isSelected = false,
  onSelect,
  onViewDetails,
  featured = false,
  readOnly = false,
}) {
  const Icon = iconFor(product)
  const terms = getProductTerms(product.id)
  const isSecured = product.product_class === 'SECURED'
  const minAmount = Number(product.min_amount ?? 1)
  const maxAmount = Number(product.max_amount ?? 0)
  const minTenure = Number(product.min_tenure_months ?? 1)
  const maxTenure = Number(product.max_tenure_months ?? 84)

  const handleCardClick = (event) => {
    if (readOnly) return
    onSelect?.(product)
  }

  const handleKeyDown = (event) => {
    if (readOnly) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleCardClick(event)
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      aria-pressed={isSelected || undefined}
      aria-label={`${product.name}${isSelected ? ' – selected' : ''}${readOnly ? ' – read-only' : ''}`}
      className={cn(
        'relative flex flex-col h-full rounded-card border-2 transition-all duration-200',
        'shadow-[var(--neu-raised)] hover:shadow-[var(--neu-pressed)]',
        'bg-panel border-line text-foreground',
        readOnly
          ? 'opacity-60 cursor-not-allowed'
          : isSelected
          ? 'border-teal-500 bg-teal-50 shadow-[var(--neu-pressed)]'
          : 'border-border hover:border-teal-300',
        featured ? 'ring-2 ring-teal-500/50' : ''
      )}
    >
      {featured && (
        <span className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-teal-50 border border-teal-200 text-teal-800">
          Recommended
        </span>
      )}

      <div className="absolute top-2 right-2 z-10 flex items-center gap-1.5">
        {isSelected && !readOnly ? (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-600">
            <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />
          </span>
        ) : (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onViewDetails?.(product)
            }}
            disabled={readOnly}
            aria-label={`View details for ${product.name}`}
            className="p-1.5 rounded-md hover:bg-teal-50/50 text-teal-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="pt-10 pb-6 px-4 flex flex-col flex-1 gap-3">
        <div className="flex items-start gap-2">
          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center">
            <Icon className="h-4 w-4 text-teal-600" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-foreground truncate">{product.name}</h3>
            <div className="flex flex-wrap gap-1.5 mt-1">
              <Badge
                variant={isSecured ? 'default' : 'secondary'}
                className="text-[10px] px-2 py-0.5 leading-none"
              >
                {product.product_class}
              </Badge>
              <Badge variant="outline" className="text-[10px] px-2 py-0.5 leading-none">
                {product.segment}
              </Badge>
            </div>
          </div>
        </div>

        {product.bestFor && (
          <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
            Best for: {product.bestFor}
          </p>
        )}

        <div className="mt-2 grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-muted-foreground uppercase">Amount</span>
            <span className="font-mono font-medium text-foreground">
              {formatCurrency(minAmount)} – {formatCurrency(maxAmount)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-muted-foreground uppercase">Term</span>
            <span className="font-mono font-medium text-foreground">
              {minTenure}–{maxTenure} mo
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-muted-foreground uppercase">Rate</span>
            <span className="font-mono font-medium text-foreground text-sm">
              {terms?.interestRate ?? '—'}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-muted-foreground uppercase">Fee</span>
            <span className="font-mono font-medium text-foreground text-sm">
              {terms?.processingFee ?? '—'}
            </span>
          </div>
        </div>

        {product.description && (
          <p className="mt-auto text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        )}
      </div>

      <div className="pt-4 px-4 border-t border-line">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            handleCardClick(event)
          }}
          disabled={readOnly}
          aria-label={`Select ${product.name}`}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-3 py-2 rounded-button border border-transparent bg-teal text-teal-foreground text-sm font-medium shadow-sm',
            'hover:bg-teal/90 active:bg-teal/80 transition-colors',
            readOnly && 'opacity-60 cursor-not-allowed'
          )}
        >
          {isSelected ? 'Selected' : 'Select'}
        </button>
      </div>
    </div>
  )
}
