// ProductGrid — a responsive product catalogue grid with quick class filters.
//
// Renders a ProductCard per product, keeps featured products first, and lets the
// applicant filter by Secured / Unsecured. Delegates selection and detail-view
// to callbacks so the container (ProductCatalog) owns the form contract.
import { useMemo, useState } from 'react'
import { cn } from '../../lib/utils'
import { Empty } from './empty'
import { Badge } from './badge'
import { ProductCard } from './product-card'

const CLASS_FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'SECURED', label: 'Secured' },
  { key: 'UNSECURED', label: 'Unsecured' },
]

export function ProductGrid({
  products,
  selectedId,
  onSelect,
  onViewDetails,
  readOnly = false,
  featuredFirst = true,
}) {
  const [classFilter, setClassFilter] = useState('ALL')

  const filtered = useMemo(() => {
    let list = products
    if (classFilter !== 'ALL') {
      list = list.filter((p) => p.product_class === classFilter)
    }
    if (featuredFirst) {
      list = [...list].sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
    }
    return list
  }, [products, classFilter, featuredFirst])

  if (filtered.length === 0) {
    return (
      <Empty>
        <p className="text-muted-foreground">No products match the selected filters.</p>
      </Empty>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        {CLASS_FILTERS.map((filter) => {
          const active = classFilter === filter.key
          return (
            <button
              key={filter.key}
              type="button"
              onClick={() => setClassFilter(filter.key)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors',
                active
                  ? 'border-teal-500 bg-teal-50 text-teal-800 shadow-sm'
                  : 'border-border bg-background text-muted-foreground hover:border-teal-200'
              )}
            >
              <Badge
                variant={
                  filter.key === 'ALL'
                    ? 'outline'
                    : filter.key === 'SECURED'
                    ? 'default'
                    : 'secondary'
                }
                className="text-[10px] px-2 py-0.5 leading-none"
              >
                {filter.label}
              </Badge>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isSelected={String(product.id) === String(selectedId)}
            onSelect={onSelect}
            onViewDetails={onViewDetails}
            featured={!!product.featured}
            readOnly={readOnly}
          />
        ))}
      </div>
    </div>
  )
}
