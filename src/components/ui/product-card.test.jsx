import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ProductCard } from './product-card'

const homeLoan = {
  id: 'home-loan',
  name: 'Home Loan',
  product_class: 'SECURED',
  segment: 'IND',
  currency: 'KES',
  min_amount: 500000,
  max_amount: 4000000,
  min_tenure_months: 12,
  max_tenure_months: 240,
  bestFor: 'Home purchase / construction',
  featured: true,
}

describe('ProductCard', () => {
  it('renders product name, class badge, segment badge, amount and term range', () => {
    render(<ProductCard product={homeLoan} />)

    expect(screen.getByText('Home Loan')).toBeInTheDocument()
    expect(screen.getByText('SECURED')).toBeInTheDocument()
    expect(screen.getByText('IND')).toBeInTheDocument()
    expect(screen.getByText(/500,000/)).toBeInTheDocument()
    expect(screen.getByText(/4,000,000/)).toBeInTheDocument()
    expect(screen.getByText('12–240 mo')).toBeInTheDocument()
  })

  it('renders interest rate and processing fee from product terms', () => {
    render(<ProductCard product={homeLoan} />)

    expect(screen.getByText('9% p.a.')).toBeInTheDocument()
    expect(screen.getByText('KES 1,000 flat')).toBeInTheDocument()
  })

  it('renders a Recommended badge when featured', () => {
    render(<ProductCard product={homeLoan} featured />)
    expect(screen.getByText('Recommended')).toBeInTheDocument()
  })

  it('calls onSelect with the product when the Select button is clicked', () => {
    const onSelect = vi.fn()
    render(<ProductCard product={homeLoan} onSelect={onSelect} />)

    fireEvent.click(screen.getByRole('button', { name: 'Select Home Loan' }))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith(homeLoan)
  })

  it('renders a selected state (border-teal-500, bg-teal-50, checkmark) when isSelected', () => {
    const { container } = render(<ProductCard product={homeLoan} isSelected />)

    const card = container.firstChild
    expect(card).toHaveClass('border-teal-500')
    expect(card).toHaveClass('bg-teal-50')
    expect(screen.getByRole('button', { name: 'Select Home Loan' })).toHaveTextContent('Selected')
  })

  it('calls onViewDetails when View details is clicked and does not select', () => {
    const onViewDetails = vi.fn()
    const onSelect = vi.fn()
    render(<ProductCard product={homeLoan} onSelect={onSelect} onViewDetails={onViewDetails} />)

    fireEvent.click(screen.getByRole('button', { name: 'View details for Home Loan' }))
    expect(onViewDetails).toHaveBeenCalledTimes(1)
    expect(onViewDetails).toHaveBeenCalledWith(homeLoan)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('disables the Select button when readOnly', () => {
    render(<ProductCard product={homeLoan} readOnly featured />)

    const selectButton = screen.getByRole('button', { name: 'Select Home Loan' })
    expect(selectButton).toBeDisabled()
  })
})
