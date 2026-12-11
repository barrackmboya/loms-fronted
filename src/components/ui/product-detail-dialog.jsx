// ProductDetailDialog — a Radix Dialog showing the full terms of a loan product.
//
// Controlled via `open` / `onOpenChange` (owned by ProductCatalog). Renders the
// descriptive terms from productTerms.js: eligibility, required documents,
// repayment, collateral, guarantors, and terms & conditions.
import { getProductTerms } from '../../features/originate/loan-application/data/productTerms'
import { cn } from '../../lib/utils'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogCloseButton,
} from './dialog'
import { Badge } from './badge'

export function ProductDetailDialog({ open, onOpenChange, product }) {
  const terms = getProductTerms(product.id)
  const isSecured = product.product_class === 'SECURED'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
          <div className="flex items-center gap-2 mt-1">
            <Badge
              variant={isSecured ? 'default' : 'secondary'}
              className="text-[10px] px-2 py-0.5 leading-none"
            >
              {product.product_class}
            </Badge>
            <Badge
              variant="outline"
              className="text-[10px] px-2 py-0.5 leading-none"
            >
              {product.segment}
            </Badge>
          </div>
        </DialogHeader>
        <DialogDescription className="mt-2">
          {product.bestFor && (
            <p className="text-muted-foreground">Best for: {product.bestFor}</p>
          )}
        </DialogDescription>

        <div className="mt-6 space-y-5">
          <section>
            <h4 className="text-sm font-semibold text-foreground mb-2">Pricing</h4>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <dt className="text-muted-foreground">Interest rate</dt>
              <dd className="font-mono font-medium">{terms?.interestRate ?? '—'}</dd>
              <dt className="text-muted-foreground">Processing fee</dt>
              <dd className="font-mono font-medium">{terms?.processingFee ?? '—'}</dd>
              <dt className="text-muted-foreground">Currency</dt>
              <dd>{product.currency ?? 'KES'}</dd>
              <dt className="text-muted-foreground">Segment</dt>
              <dd>{product.segment}</dd>
            </dl>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-foreground mb-2">Eligibility</h4>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              {(terms?.eligibility ?? []).map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-foreground mb-2">
              Required documents
            </h4>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              {(terms?.requiredDocuments ?? []).map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>

          {isSecured && (
            <section>
              <h4 className="text-sm font-semibold text-foreground mb-2">Collateral</h4>
              <p className="text-sm text-muted-foreground">
                {terms?.collateral ?? '—'}
              </p>
            </section>
          )}

          <section>
            <h4 className="text-sm font-semibold text-foreground mb-2">Repayment</h4>
            <p className="text-sm text-muted-foreground">
              {terms?.repayment ?? '—'}
            </p>
          </section>

          {terms?.guarantorRequired && (
            <section>
              <h4 className="text-sm font-semibold text-foreground mb-2">
                Guarantors
              </h4>
              <p className="text-sm text-muted-foreground">
                Required — {terms.guarantorMin}–{terms.guarantorMax} guarantor(s)
              </p>
            </section>
          )}

          <section>
            <h4 className="text-sm font-semibold text-foreground mb-2">
              Terms &amp; conditions
            </h4>
            <div
              className={cn(
                'rounded-card border border-line bg-panel p-3 text-xs text-muted-foreground',
                'max-h-64 overflow-y-auto'
              )}
            >
              {terms?.termsAndConditions ?? 'No terms available.'}
            </div>
          </section>
        </div>

        <DialogFooter>
          <DialogCloseButton>Close</DialogCloseButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
