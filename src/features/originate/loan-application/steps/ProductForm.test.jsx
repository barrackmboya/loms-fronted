// Regression tests for the wizard's "Application Form" step.
//
// The step used to render nothing (a blank page) because the step key changed
// from 'loan' to 'product-form' but the dialog kept the old branch. These
// tests assert the resolver renders a real form for every product family.

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ProductFormStep } from './ProductForm'
import { createInitialForm } from '../lib/form'

const PRODUCTS = {
  generic: {
    product: { id: 'jumbo-loan', name: 'Jumbo Loan', product_class: 'UNSECURED' },
    title: /application for loan and agreement form/i,
  },
  home: {
    product: { id: 'home-loan', name: 'Home Loan', product_class: 'SECURED' },
    title: /home loan application and agreement form/i,
  },
  secured: {
    product: { id: 'asset-financing-loan', name: 'Asset Financing Loan', product_class: 'SECURED' },
    title: /asset financing loan application and agreement form/i,
  },
  wezashaGroups: {
    product: { id: 'wezasha-groups-loan', name: 'WEZESHA Groups Loan', product_class: 'WEZASHA' },
    title: /wezesha group loan application and agreement form/i,
  },
  wezashaRevised: {
    product: { id: 'wezasha-revised-loan', name: 'WEZESHA Revised Loan', product_class: 'WEZASHA' },
    title: /wezesha loan application and agreement form/i,
  },
}

describe('ProductFormStep', () => {
  for (const [key, { product, title }] of Object.entries(PRODUCTS)) {
    it(`renders the ${key} form instead of a blank page`, () => {
      const { container } = render(
        <ProductFormStep
          formData={createInitialForm()}
          updateField={() => {}}
          product={product}
        />,
      )

      expect(container.textContent?.trim().length).toBeGreaterThan(0)
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
      expect(screen.getAllByText(/loan request/i).length).toBeGreaterThan(0)
      // PDF-style paper: letterhead logo, signature canvas and PDF download.
      expect(screen.getByAltText(/kenya national police dt sacco/i)).toBeInTheDocument()
      expect(container.querySelector('canvas')).not.toBeNull()
      expect(screen.getByRole('button', { name: /download pdf/i })).toBeInTheDocument()
    })
  }

  it('renders a fallback form when no product is resolved yet', () => {
    const { container } = render(
      <ProductFormStep formData={createInitialForm()} updateField={() => {}} product={null} />,
    )
    expect(container.textContent?.trim().length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: /download pdf/i })).toBeInTheDocument()
  })
})
