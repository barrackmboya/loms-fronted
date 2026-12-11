// Theme helper for the digitized loan-application forms.
//
// The form components (Generic/Home/Secured) ask for a `themeClass` used by
// `<LoanForm>`; the actual CSS lives in form-styles.css. Keeping the mapping
// here lets a form pick the right visual theme from the selected product
// without duplicating the product -> theme table in every component.

import './form-styles.css'

/** CSS theme names, matching the `.form-theme-*` selectors in form-styles.css. */
export const FORM_THEMES = {
  GENERIC: 'generic',
  HOME_LOAN: 'home-loan',
  WEZASHA_GROUPS: 'wezasha-groups',
  WEZASHA_REVISED: 'wezasha-revised',
  SECURED: 'secured',
  TRADE_FINANCE: 'trade-finance',
}

const PRODUCT_THEME_BY_ID = {
  'home-loan': FORM_THEMES.HOME_LOAN,
  'fallback-home': FORM_THEMES.HOME_LOAN,

  'wezasha-groups-loan': FORM_THEMES.WEZASHA_GROUPS,
  'wezasha-groups': FORM_THEMES.WEZASHA_GROUPS,

  'wezasha-revised-loan': FORM_THEMES.WEZASHA_REVISED,
  'wezasha-revised': FORM_THEMES.WEZASHA_REVISED,
  'digital-loan': FORM_THEMES.WEZASHA_REVISED,
  'fallback-digital': FORM_THEMES.WEZASHA_REVISED,

  'asset-financing-loan': FORM_THEMES.SECURED,
  'fallback-logbook': FORM_THEMES.SECURED,
  'fallback-car': FORM_THEMES.SECURED,

  'fallback-trade': FORM_THEMES.TRADE_FINANCE,
}

const THEME_BY_CLASS = {
  HOME_LOAN: FORM_THEMES.HOME_LOAN,
  WEZASHA: FORM_THEMES.WEZASHA_GROUPS,
  WEZASHA_GROUPS: FORM_THEMES.WEZASHA_GROUPS,
  WEZASHA_REVISED: FORM_THEMES.WEZASHA_REVISED,
  SECURED: FORM_THEMES.SECURED,
  TRADE: FORM_THEMES.TRADE_FINANCE,
  TRADE_FINANCE: FORM_THEMES.TRADE_FINANCE,
}

/**
 * Resolve the CSS theme for a product. Returns both the bare theme name and
 * the class expected by `<LoanForm>` so callers can use either.
 */
export function useFormTheme(product) {
  const id = product?.id != null ? String(product.id) : ''
  const theme =
    PRODUCT_THEME_BY_ID[id] ||
    THEME_BY_CLASS[product?.product_class] ||
    FORM_THEMES.GENERIC

  return { theme, themeClass: `form-theme-${theme}` }
}

export default useFormTheme
