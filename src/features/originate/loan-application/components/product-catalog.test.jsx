import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { ProductCatalog } from './product-catalog'

const formData = { loan_product: '', loan_product_id: null }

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
]

describe('ProductCatalog', () => {
  const updateField = vi.fn()

  afterEach(() => {
    updateField.mockClear()
  })

  it('writes loan_product and loan_product_id when a product is selected', () => {
    render(<ProductCatalog formData={formData} updateField={updateField} products={products} />)

    fireEvent.click(screen.getByRole('button', { name: 'Select Home Loan' }))

    expect(updateField).toHaveBeenCalledWith('loan_product', 'Home Loan')
    expect(updateField).toHaveBeenCalledWith('loan_product_id', 'home-loan')
  })

  it('opens the detail dialog when View details is clicked', () => {
    render(<ProductCatalog formData={formData} updateField={updateField} products={products} />)

    fireEvent.click(screen.getByRole('button', { name: 'View details for Home Loan' }))

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('Home Loan')).toBeInTheDocument()
    expect(within(dialog).getByText('9% p.a.')).toBeInTheDocument()
    expect(within(dialog).getByText('KES 1,000 flat')).toBeInTheDocument()
    expect(within(dialog).getByText('Eligibility')).toBeInTheDocument()
    expect(within(dialog).getByText('Required documents')).toBeInTheDocument()
  })

  it('closes the detail dialog when Close is clicked', () => {
    render(<ProductCatalog formData={formData} updateField={updateField} products={products} />)

    fireEvent.click(screen.getByRole('button', { name: 'View details for Home Loan' }))

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('9% p.a.')).toBeInTheDocument()

    fireEvent.click(within(dialog).getAllByRole('button', { name: 'Close dialog' })[0])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows a prompt when no product is selected', () => {
    render(<ProductCatalog formData={formData} updateField={updateField} products={products} />)

    expect(screen.getByText(/Please select a loan product/)).toBeInTheDocument()
  })

  it('does not call updateField when readOnly', () => {
    render(<ProductCatalog formData={formData} updateField={updateField} products={products} readOnly />)

    fireEvent.click(screen.getByRole('button', { name: 'Select Home Loan' }))

    expect(updateField).not.toHaveBeenCalled()
  })
})
