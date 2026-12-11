// Export all product-specific form components and styling system

// Form Components
export { GenericLoanForm } from './GenericLoanForm'
export { HomeLoanForm } from './HomeLoanForm'
export { WezashaGroupsForm } from './WezashaGroupsForm'
export { WezashaRevisedForm } from './WezashaRevisedForm'
export { SecuredLoanForm } from './SecuredLoanForm'

// Styling System
export { FormComponents } from './FormComponents'
// CSS is imported via: import './form-styles.css'

// Theme constants for easy reference
export const FORM_THEMES = {
  HOME_LOAN: 'home-loan',
  WEZASHA_GROUPS: 'wezasha-groups',
  WEZASHA_REVISED: 'wezasha-revised',
  SECURED: 'secured',
}

export const PRODUCT_THEME_MAP = {
  // Home Loan
  'home-loan': FORM_THEMES.HOME_LOAN,

  // Unsecured personal loans → Generic/KPS theme
  'jumbo-loan': FORM_THEMES.SECURED,
  'premier-loan': FORM_THEMES.SECURED,
  'mega-loan': FORM_THEMES.SECURED,
  'super-loan': FORM_THEMES.SECURED,
  'refinancing-loan': FORM_THEMES.SECURED,
  'muslim-normal-loan': FORM_THEMES.SECURED,
  'normal-loan': FORM_THEMES.SECURED,
  'emergency-loan': FORM_THEMES.SECURED,
  'muslim-emergency-loan': FORM_THEMES.SECURED,
  'school-fees-loan': FORM_THEMES.SECURED,
  'bima-loan': FORM_THEMES.SECURED,

  // KPS Wezasha products → Wezasha themes
  'wezasha-groups-loan': FORM_THEMES.WEZASHA_GROUPS,
  'wezasha-revised-loan': FORM_THEMES.WEZASHA_REVISED,

  // Secured → Secured theme
  'asset-financing-loan': FORM_THEMES.SECURED,
}

export function getProductTheme(productId) {
  return PRODUCT_THEME_MAP[productId] || FORM_THEMES.SECURED
}