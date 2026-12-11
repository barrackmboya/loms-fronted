// Active loan-product catalogue for the wizard.
//
// This is a single-institution (Kenya Police DT SACCO) platform. Products are
// defined statically below; the backend API is not queried for the catalogue.
// Submitting still uses the product *name*, so the backend resolves (or rejects) it on create.

import { useCallback, useEffect, useState } from 'react'

export const FALLBACK_PRODUCTS = [
  // Home Loan (SECURED) — KPS terms: 9% p.a., 20 years max tenure, KES 1,000 processing fee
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
    bestFor: 'Home purchase / construction',
    featured: true,
  },

  // Unsecured personal loans — from KPS application form (KNPS/F074 Rev. 2023)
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
    bestFor: 'High-value personal needs',
  },
  {
    id: 'premier-loan',
    name: 'Premier Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 300000,
    max_amount: 2000000,
    min_tenure_months: 12,
    max_tenure_months: 96,
    bestFor: 'Salaried members',
  },
  {
    id: 'mega-loan',
    name: 'Mega Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 200000,
    max_amount: 1500000,
    min_tenure_months: 12,
    max_tenure_months: 84,
    bestFor: 'Established members',
  },
  {
    id: 'super-loan',
    name: 'Super Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 100000,
    max_amount: 1000000,
    min_tenure_months: 12,
    max_tenure_months: 72,
    bestFor: 'Regular income',
  },
  {
    id: 'refinancing-loan',
    name: 'Refinancing Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 100000,
    max_amount: 1000000,
    min_tenure_months: 12,
    max_tenure_months: 60,
    bestFor: 'Refinancing existing loans',
  },
  {
    id: 'muslim-normal-loan',
    name: 'Muslim Normal Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 50000,
    max_amount: 800000,
    min_tenure_months: 1,
    max_tenure_months: 60,
    bestFor: 'Sharia-compliant financing',
  },
  {
    id: 'normal-loan',
    name: 'Normal Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 50000,
    max_amount: 1000000,
    min_tenure_months: 1,
    max_tenure_months: 48,
    bestFor: 'Multi-purpose personal needs',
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
    bestFor: 'Urgent cash needs',
  },
  {
    id: 'muslim-emergency-loan',
    name: 'Muslim Emergency Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 10000,
    max_amount: 300000,
    min_tenure_months: 1,
    max_tenure_months: 24,
    bestFor: 'Sharia-compliant emergency cash',
  },
  {
    id: 'school-fees-loan',
    name: 'School Fees Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 10000,
    max_amount: 500000,
    min_tenure_months: 1,
    max_tenure_months: 12,
    bestFor: 'Tuition and education',
  },
  {
    id: 'bima-loan',
    name: 'Bima Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 10000,
    max_amount: 200000,
    min_tenure_months: 1,
    max_tenure_months: 12,
    bestFor: 'Insurance premium financing',
  },

  // Secured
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
    bestFor: 'Asset purchase',
  },

  // KPS Wezasha products (group-based / digital lending — KPS specific)
  {
    id: 'wezasha-groups-loan',
    name: 'Wezasha Groups Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 50000,
    max_amount: 500000,
    min_tenure_months: 6,
    max_tenure_months: 24,
    bestFor: 'Group-based lending',
  },
  {
    id: 'wezasha-revised-loan',
    name: 'Wezasha Revised Loan',
    product_class: 'UNSECURED',
    segment: 'IND',
    currency: 'KES',
    min_amount: 20000,
    max_amount: 300000,
    min_tenure_months: 1,
    max_tenure_months: 12,
    bestFor: 'Quick digital access',
  },
]

export function useLoanProducts() {
  const [products, setProducts] = useState(FALLBACK_PRODUCTS)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      // Single-institution platform — use static KPS product catalogue only.
      setProducts(FALLBACK_PRODUCTS)
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { products, loading, error, reload: load }
}
