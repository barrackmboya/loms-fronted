import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ProductGrid } from './product-grid'

const products = [
  {
    id: 'home-loan',
    name: 'Home Loan',
    product_class: 'SECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 500000,
    max_amount: 4000000,
    min_tenure_months: 12,
    max_tenure_months: 240,
    featured: true,
  },
  {
    id: 'jumbo-loan',
    name: 'Jumbo Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 500000,
    max_amount: 3000000,
    min_tenure_months: 12,
    max_tenure_months: 108,
  },
  {
    id: 'emergency-loan',
    name: 'Emergency Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 10000,
    max_amount: 300000,
    min_tenure_months: 1,
    max_tenure_months: 24,
  },
  {
    id: 'asset-financing-loan',
    name: 'Asset Financing Loan',
    product_class: 'SECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 100000,
    max_amount: 3000000,
    min_tenure_months: 12,
    max_tenure_months: 24,
  },
]

describe('ProductGrid', () => {
  it('renders all products as cards', () => {
    render(<ProductGrid products={products} />)

    expect(screen.getByRole('button', { name: 'Home Loan' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Jumbo Loan' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Emergency Loan' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Asset Financing Loan' })).toBeInTheDocument()
  })

  it('renders featured product first', () => {
    render(<ProductGrid products={products} />)

    const productCards = screen.getAllByRole('button', {
      name: /^(Home Loan|Jumbo Loan|Emergency Loan|Asset Financing Loan)$/,
    })

    expect(productCards[0].getAttribute('aria-label')).toBe('Home Loan')
  })

  it('filters by Secured when Secured chip is clicked', () => {
    render(<ProductGrid products={products} />)

    fireEvent.click(screen.getByRole('button', { name: 'Secured' }))

    expect(screen.getByRole('button', { name: 'Home Loan' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Asset Financing Loan' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Jumbo Loan' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Emergency Loan' })).not.toBeInTheDocument()
  })

  it('filters by Unsecured when Unsecured chip is clicked', () => {
    render(<ProductGrid products={products} />)

    fireEvent.click(screen.getByRole('button', { name: 'Unsecured' }))

    expect(screen.getByRole('button', { name: 'Jumbo Loan' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Emergency Loan' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Home Loan' })).not.toBeInTheDocument()
  })

  it('shows empty state when no products match filters', () => {
    const secureOnly = [products[0]]
    render(<ProductGrid products={secureOnly} />)

    fireEvent.click(screen.getByRole('button', { name: 'Unsecured' }))

    expect(screen.getByText(/No products match/)).toBeInTheDocument()
  })

  it('calls onSelect with the selected product', () => {
    const onSelect = vi.fn()
    render(<ProductGrid products={products} onSelect={onSelect} />)

    fireEvent.click(screen.getByRole('button', { name: 'Select Jumbo Loan' }))
    expect(onSelect).toHaveBeenCalledWith(products[1])
  })
})
