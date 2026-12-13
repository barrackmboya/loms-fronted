// Shared wizard contract: initial state, steps, validation and the canonical
// multipart payload for POST /api/origination/loanapplication/.
//
// This module exists because the dialog, the standalone page and the review
// step used to carry three copies of INITIAL_FORM with different field names
// (firstName vs first_name). The backend contract is snake_case; everything
// here uses it so a value written by a step is the value that is submitted.

import {
  DOC_SLOT_FIELDS,
  isRealFile,
  missingPack,
  requiredPack,
} from '../../lib/documents'

export const DECLARATION_VERSION = 'v1'
export const CONSENT_VERSION = 'v1'

export const ID_TYPES = [
  { value: 'NATIONAL_ID', label: 'National ID' },
  { value: 'PASSPORT', label: 'Passport' },
  { value: 'DRIVER_LICENSE', label: "Driver's licence" },
  { value: 'ALIEN_ID', label: 'Alien ID' },
]

export const ID_TYPES_REQUIRING_EXPIRY = new Set(['PASSPORT', 'DRIVER_LICENSE', 'ALIEN_ID'])

export const PURPOSES = [
  { value: 'PERSONAL', label: 'Personal / household' },
  { value: 'BUSINESS', label: 'Business working capital' },
  { value: 'EDUCATION', label: 'Education' },
  { value: 'MEDICAL', label: 'Medical' },
  { value: 'HOME_IMPROVEMENT', label: 'Home improvement' },
  { value: 'DEBT_CONSOLIDATION', label: 'Debt consolidation' },
  { value: 'VEHICLE', label: 'Vehicle purchase' },
  { value: 'OTHER', label: 'Other' },
]

export const EMPLOYMENT_STATUSES = [
  { value: 'EMPLOYED', label: 'Employed' },
  { value: 'SELF_EMPLOYED_PROFESSIONAL', label: 'Self-employed professional' },
  { value: 'SELF_EMPLOYED_BUSINESS', label: 'Self-employed business owner' },
]

// Required consents. The backend records each purpose + version on the
// application (`ApplicationConsent`), so the UI must capture them explicitly.
export const CONSENTS = [
  {
    key: 'BUREAU_PULL',
    label: 'Credit bureau enquiry',
    description: 'I authorise a credit bureau enquiry and the use of the returned score for this application.',
  },
  {
    key: 'ACCOUNT_AGGREGATOR',
    label: 'Account aggregator / statement access',
    description: 'I authorise retrieval of bank or mobile-money statements for affordability and fraud checks.',
  },
  {
    key: 'KYC_VERIFICATION',
    label: 'Identity verification',
    description: 'I authorise identity, sanctions/PEP and biometric verification as required for KYC.',
  },
]

export const STEPS = [
  { key: 'product-selection', label: 'Select Product' },
  { key: 'terms-conditions', label: 'Terms & Requirements' },
  { key: 'product-form', label: 'Application Form' },
  { key: 'personal', label: 'Personal Info' },
  { key: 'income', label: 'Income & Declarations' },
  { key: 'guarantors', label: 'Guarantors' },
  { key: 'documents', label: 'Documents' },
  { key: 'address', label: 'Address' },
  { key: 'review', label: 'Review & Submit' },
]

// ---------------------------------- extracted data --------------------------------

/**
 * Local mirror of backend extraction results, keyed by document kind.
 * Populated when the user uploads evidence in Documents/Income steps and the
 * backend extraction endpoint is called. Used to pre-fill form fields so the
 * applicant doesn't re-type what the documents already prove.
 */
export const INITIAL_EXTRACTED = {
  identity: null,   // from identitydoc (kyc_details: id_number, holder_name, date_of_birth, ...)
  kraPin: null,     // from krapin (kyc_details: kra_pin, holder_name, holder_address, ...)
  mpesa: null,      // from mpesa (income_summary: verified_income_monthly, salary_flag, ...)
  bankStatement: null,
  utilityBill: null,
  payslip: null,
}

/** A fresh extracted-data object (never share INITIAL_EXTRACTED by reference). */
export function createInitialExtracted() {
  return {
    identity: null,
    kraPin: null,
    mpesa: null,
    bankStatement: null,
    utilityBill: null,
    payslip: null,
  }
}

/** Split "SURNAME GIVEN MIDDLE" or MRZ "SURNAME<<GIVEN<NAMES" into parts. */
export function parseHolderName(name) {
  if (!name) return { surname: '', given: [] }
  const upper = String(name).toUpperCase()
  if (upper.includes('<<')) {
    const [surname, ...givenParts] = upper.split('<<')
    return { surname: (surname || '').trim(), given: givenParts.join('<').split('<').filter(Boolean) }
  }
  const parts = upper.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return { surname: '', given: [] }
  return { surname: parts[0], given: parts.slice(1) }
}

/** Convert "DD.MM.YYYY" (extractor format) -> "YYYY-MM-DD" (HTML date input). */
export function convertDate(ddMmYyyy) {
  if (!ddMmYyyy) return ''
  const m = String(ddMmYyyy).match(/^(\d{1,2})[.\-/ ](\d{1,2})[.\-/ ](\d{4})$/)
  if (!m) return ''
  const [, d, mo, y] = m
  return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`
}

/** Map extractor nationality to the form's 2-character issuing country. */
export function mapNationalityToCountry(nat) {
  if (!nat) return 'KE'
  const n = String(nat).toUpperCase().trim()
  if (n === 'KEN' || n === 'KENYA') return 'KE'
  return 'KE'
}

/**
 * Pre-fill Personal Info fields from ID document extraction.
 * Returns a partial form-data update; callers merge it into formData via
 * updateField / setFormData. Fields already set by the user are not
 * overwritten — extracted values are treated as hints, not locks.
 */
export function prefillPersonalInfo(extracted = {}) {
  const updates = {}
  const identity = extracted.identity
  const kraPin = extracted.kraPin

  if (identity?.kyc_details) {
    const k = identity.kyc_details
    const nameParts = parseHolderName(k.holder_name?.value)
    if (nameParts.given[0]) updates.first_name = nameParts.given[0]
    if (nameParts.given.slice(1).join(' ')) updates.middle_name = nameParts.given.slice(1).join(' ')
    if (nameParts.surname) updates.last_name = nameParts.surname
    if (k.id_number?.value) updates.id_number = k.id_number.value
    if (k.extras?.nationality) updates.issuing_country = mapNationalityToCountry(k.extras.nationality)
    if (k.expiry_date?.value) updates.id_expiry = convertDate(k.expiry_date.value)
    else if (k.issue_date?.value) updates.id_expiry = convertDate(k.issue_date.value)
    if (k.date_of_birth?.value) updates.date_of_birth = convertDate(k.date_of_birth.value)
  }

  // Cross-check name against KRA PIN (identity takes precedence)
  if (!updates.first_name && kraPin?.kyc_details?.holder_name?.value) {
    const parts = parseHolderName(kraPin.kyc_details.holder_name.value)
    if (parts.given[0]) updates.first_name = parts.given[0]
    if (parts.surname) updates.last_name = parts.surname
  }

  return updates
}

/**
 * Pre-fill Income & Declarations fields from M-Pesa / statement extraction.
 * Returns a partial form-data update. monthly_income is a string (the form
 * keeps strings while editing; buildApplicationPayload converts to numbers).
 */
export function prefillIncome(extracted = {}) {
  const updates = {}
  const mpesa = extracted.mpesa

  if (mpesa?.income_summary) {
    const inv = mpesa.income_summary
    if (inv.verified_income_monthly != null && inv.verified_income_monthly !== '') {
      updates.monthly_income = String(inv.verified_income_monthly)
    }
    if (inv.salary_flag) updates.salary_domiciled = true
  }

  return updates
}

export const INITIAL_ADDRESS = {
  county: null,
  subcounty: null,
  ward: null,
  neighborhood: null,
  street: null,
  landmark: null,
  landmarks: [],
  lat: null,
  lng: null,
  plot_number: '',
  postal_code: '',
  building_or_premise: '',
  unit_or_house_number: '',
}

export const INITIAL_FORM = {
  channel: 'APP',

  // Identity
  first_name: '',
  middle_name: '',
  last_name: '',
  id_number: '',
  id_type: 'NATIONAL_ID',
  issuing_country: 'KE',
  id_expiry: '',
  date_of_birth: '',
  email: '',
  phone: '',
  email_verified: false,
  phone_verified: false,

  // Loan request
  loan_product: '',
  loan_product_id: null,
  amount_requested: '',
  loan_term: '',
  purpose: 'PERSONAL',
  collateral_value: '',

  // Employment / income
  employment_status: '',
  employer_name: '',
  employer_address: '',
  employer_phone: '',
  payroll_number: '',
  county_formation: '',
  sub_county: '',
  station: '',
  job_title: '',
  years_employed: '',
  monthly_income: '',
  net_monthly_income: '',
  payslip_date: '',
  payslip_password: '',
  salary_domiciled: false,

  // Declarations (ORG-12 / DEC-05)
  monthly_expenses: '',
  dependents: '',
  rent_or_housing: '',
  other_income: '',
  existing_debt_service: '',
  existing_debt_breakdown: [],

  // Repayment
  repayment_mode: '',

  // Bank account for disbursement
  bank_name: '',
  bank_branch: '',
  bank_account: '',
  bank_account_name: '',

  // Next of kin
  kin_name: '',
  kin_relationship: '',
  kin_phone: '',
  kin_address: '',
  kin_id_no: '',

  // Documents — one slot per PersonDocument file field plus the combined ID.
  id_photo_combined: null,
  id_photo_front: null,
  id_photo_back: null,
  kra_certificate: null,
  proof_of_business: null,
  utility_bill: null,
  payslip: null,
  bank_statement: null,
  mpesa_statement: null,

  // Liveness photos are captured as data URLs by LivenessStep and converted
  // to biometric_photo_1..3 files at submit time.
  personal: {
    photos: { front: null, left: null, right: null, capturedAt: null },
  },

  address: { ...INITIAL_ADDRESS },

  // Guarantors
  guarantors: [],
  guarantor_min_required: 1,
  guarantor_max_allowed: 3,
  terms_consent: false,

  // Attestations
  declarations_accepted: false,
  sanctions_screened: false,
  consents: {
    BUREAU_PULL: false,
    ACCOUNT_AGGREGATOR: false,
    KYC_VERIFICATION: false,
  },

  // Signature (for PDF form compatibility)
  signature: '',
  signature_date: '',
  signature_image: '',
  chairperson_signature_image: '',
  secretary_signature_image: '',
  treasurer_signature_image: '',

  // Property details (for Home Loan)
  property_type: '',
  property_usage: '',
  property_county: '',
  property_address: '',
  title_deed_no: '',
  land_ref_no: '',
  property_value: '',
  ltv_ratio: '',
  own_contribution: '',
  seller_name: '',
  seller_id_no: '',
  seller_phone: '',
  seller_email: '',
  seller_address: '',
  lawyer_name: '',
  lawyer_phone: '',
  lawyer_email: '',
  valuation_ref: '',
  valuation_date: '',
  valuation_amount: '',
  security_type: '',
  insurance_types: [],

  // Vehicle details (for Asset Financing / Secured Loan)
  vehicle_make: '',
  vehicle_model: '',
  vehicle_year: '',
  vehicle_color: '',
  vehicle_reg_no: '',
  chassis_no: '',
  engine_no: '',
  logbook_no: '',
  vehicle_value: '',
  mileage: '',
  transmission: '',
  fuel_type: '',
  vehicle_condition: '',

  // Wezasha Groups fields
  group_name: '',
  group_reg_no: '',
  group_reg_date: '',
  group_type: '',
  meeting_frequency: '',
  meeting_day: '',
  meeting_venue: '',
  group_address: '',
  total_members: '',
  active_members: '',
  group_bank_account: '',
  group_officials: [],
  group_members: [],
  total_savings: '',
  total_shares_value: '',
  outstanding_loans: '',
  monthly_group_income: '',
  monthly_group_expenses: '',
  group_bank_balance: '',
  collateral_description: '',
  collateral_value: '',
  purpose_details: '',
  group_declarations: [],

  // Wezasha Revised fields
  full_name: '',
  kra_pin: '',
  gender: '',
  marital_status: '',
  physical_address: '',
  postal_address: '',
  membership_number: '',
  date_joined: '',
  member_status: '',
  total_shares: '',
  monthly_contribution: '',
  income_source: 'EMPLOYED',
  business_name: '',
  business_type: '',
  business_location: '',
  years_in_business: '',
  farm_location: '',
  farm_size: '',
  main_crop: '',
  years_farming: '',
  spouse_income: '',
  purpose_description: '',
  guarantor_details: [],
}

export function newDebtRow() {
  return { type: '', lender: '', monthly_amount: '', outstanding_balance: '' }
}

/** A fresh wizard state with cloned nested objects (never share INITIAL_FORM). */
export function createInitialForm() {
  return {
    ...INITIAL_FORM,
    existing_debt_breakdown: [],
    address: { ...INITIAL_ADDRESS },
    personal: { photos: { front: null, left: null, right: null, capturedAt: null } },
    consents: { ...INITIAL_FORM.consents },
    insurance_types: [],
    group_officials: [],
    group_members: [],
    group_declarations: [],
    guarantor_details: [],
  }
}

/* ------------------------------- helpers -------------------------------- */

const toNumber = (value) => {
  if (value === '' || value === null || value === undefined) return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

const money = (value) => {
  const n = toNumber(value)
  return n != null && n >= 0
}

const dateValue = (value) => {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

const ageOn = (dob, at = new Date()) => {
  let age = at.getFullYear() - dob.getFullYear()
  const beforeBirthday =
    at.getMonth() < dob.getMonth() ||
    (at.getMonth() === dob.getMonth() && at.getDate() < dob.getDate())
  if (beforeBirthday) age -= 1
  return age
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
}

export function isKenyanPhone(value) {
  return /^(?:\+?254|0)[17]\d{8}$/.test(String(value || '').replace(/[\s-]/g, ''))
}

export function formatFullName(formData = {}) {
  return [formData.first_name, formData.middle_name, formData.last_name]
    .filter(Boolean)
    .join(' ')
    .trim()
}

/**
 * Map PDF form employment_type to wizard employment_status.
 * PDF: PERMANENT, CONTRACT, SELF_EMPLOYED, CASUAL, PENSIONER
 * Wizard: EMPLOYED, SELF_EMPLOYED_PROFESSIONAL, SELF_EMPLOYED_BUSINESS
 */
export function mapEmploymentTypeToStatus(employmentType) {
  const map = {
    'PERMANENT': 'EMPLOYED',
    'CONTRACT': 'EMPLOYED',
    'SELF_EMPLOYED': 'SELF_EMPLOYED_PROFESSIONAL',
    'CASUAL': 'EMPLOYED',
    'PENSIONER': 'EMPLOYED',
  }
  return map[employmentType] || ''
}

/**
 * Map wizard employment_status to PDF form employment_type.
 */
export function mapEmploymentStatusToType(employmentStatus) {
  const map = {
    'EMPLOYED': 'PERMANENT',
    'SELF_EMPLOYED_PROFESSIONAL': 'SELF_EMPLOYED',
    'SELF_EMPLOYED_BUSINESS': 'SELF_EMPLOYED_BUSINESS',
  }
  return map[employmentStatus] || ''
}

/**
 * Convert existing_loans string (PDF format) to existing_debt_breakdown array (wizard format).
 * PDF: "M-Shwari: KES 15,000 | Bank Loan: KES 200,000"
 * Wizard: [{ type, lender, monthly_amount, outstanding_balance }]
 */
export function parseExistingLoans(loansString) {
  if (!loansString || !loansString.trim()) return []
  return loansString.split('|').map(part => {
    const trimmed = part.trim()
    // Try to parse "Lender: KES X @ KES Y/mo" format
    const match = trimmed.match(/^(.+?):\s*KES\s*([\d,]+)(?:\s*@\s*KES\s*([\d,]+)\/mo)?/i)
    if (match) {
      return {
        type: 'PERSONAL_LOAN',
        lender: match[1].trim(),
        monthly_amount: match[3] ? match[3].replace(/,/g, '') : '',
        outstanding_balance: match[2].replace(/,/g, ''),
      }
    }
    // Fallback: treat whole part as lender
    return {
      type: 'PERSONAL_LOAN',
      lender: trimmed,
      monthly_amount: '',
      outstanding_balance: '',
    }
  }).filter(row => row.lender)
}

/**
 * Convert existing_debt_breakdown array (wizard format) to existing_loans string (PDF format).
 */
export function formatExistingLoans(debtBreakdown) {
  if (!debtBreakdown || !debtBreakdown.length) return ''
  return debtBreakdown.map(row => {
    const parts = []
    if (row.lender) parts.push(row.lender)
    if (row.outstanding_balance) parts.push(`KES ${Number(row.outstanding_balance).toLocaleString()}`)
    if (row.monthly_amount) parts.push(`KES ${Number(row.monthly_amount).toLocaleString()}/mo`)
    return parts.join(' | ')
  }).join(' | ')
}

/**
 * Convert declarations array (PDF format) to consents object (wizard format).
 * PDF: ['decl_info_true', 'decl_consent_crb', ...]
 * Wizard: { BUREAU_PULL: true, ACCOUNT_AGGREGATOR: true, KYC_VERIFICATION: true }
 */
export function mapDeclarationsToConsents(declarations) {
  const consents = { BUREAU_PULL: false, ACCOUNT_AGGREGATOR: false, KYC_VERIFICATION: false }
  if (!declarations || !declarations.length) return consents
  const map = {
    'decl_consent_crb': 'BUREAU_PULL',
    'decl_consent_verify': 'ACCOUNT_AGGREGATOR',
    'decl_info_true': 'KYC_VERIFICATION', // approximate mapping
    'decl_understand_terms': 'KYC_VERIFICATION',
    'decl_no_fraud': 'KYC_VERIFICATION',
  }
  for (const decl of declarations) {
    if (map[decl]) consents[map[decl]] = true
  }
  return consents
}

/**
 * Convert consents object (wizard format) to declarations array (PDF format).
 */
export function mapConsentsToDeclarations(consents) {
  if (!consents) return []
  const declarations = []
  if (consents.BUREAU_PULL) declarations.push('decl_consent_crb')
  if (consents.ACCOUNT_AGGREGATOR) declarations.push('decl_consent_verify')
  // KYC_VERIFICATION maps to multiple declarations
  if (consents.KYC_VERIFICATION) {
    declarations.push('decl_info_true', 'decl_understand_terms', 'decl_no_fraud')
  }
  return declarations
}

export function selectedProduct(products, formData) {
  if (!Array.isArray(products) || !products.length) return null
  if (formData?.loan_product_id != null) {
    const byId = products.find((p) => String(p.id) === String(formData.loan_product_id))
    if (byId) return byId
  }
  return products.find((p) => p.name === formData?.loan_product) || null
}

/** Product-class pack with COLLATERAL left to the secured-collateral workflow. */
export function requiredDocumentsFor(product) {
  const pack = requiredPack(product?.product_class)
  return pack.filter((docType) => docType !== 'COLLATERAL')
}

/* ------------------------------ validation ------------------------------ */

function validatePersonal(form) {
  const errors = []
  if (!form.first_name?.trim()) errors.push('First name is required.')
  if (!form.last_name?.trim()) errors.push('Last name is required.')
  if (!form.id_number?.trim()) errors.push('National ID number is required.')
  else if (!/^[A-Za-z0-9-]{5,20}$/.test(form.id_number.trim())) {
    errors.push('National ID number must be 5–20 letters or digits.')
  }
  if (!form.id_type) errors.push('ID type is required.')
  if (!form.issuing_country?.trim()) errors.push('Issuing country is required.')

  if (ID_TYPES_REQUIRING_EXPIRY.has(form.id_type)) {
    if (!form.id_expiry) errors.push('ID expiry date is required for this ID type.')
    else if (dateValue(form.id_expiry) <= new Date()) errors.push('The ID has expired.')
  }

  if (!form.date_of_birth) errors.push('Date of birth is required.')
  else {
    const dob = dateValue(form.date_of_birth)
    if (!dob) errors.push('Date of birth is not a valid date.')
    else {
      const age = ageOn(dob)
      if (age < 18) errors.push('The applicant must be at least 18 years old.')
      if (age > 100) errors.push('Date of birth looks invalid.')
    }
  }

  if (!form.email?.trim()) errors.push('Email is required.')
  else if (!isEmail(form.email)) errors.push('Email address is not valid.')
  if (!form.phone?.trim()) errors.push('Phone number is required.')
  else if (!isKenyanPhone(form.phone)) {
    errors.push('Phone number must be a valid Kenyan number (e.g. 0712345678).')
  }

  // Contact verification gate — both must be verified before advancing
  if (form.email && !form.email_verified) {
    errors.push('Email must be verified before continuing.')
  }
  if (form.phone && !form.phone_verified) {
    errors.push('Phone number must be verified before continuing.')
  }
  return errors
}

function validateLoan(form, product) {
  const errors = []
  if (!form.loan_product) errors.push('Loan product is required.')

  const amount = toNumber(form.amount_requested)
  const tenure = toNumber(form.loan_term)
  const minAmount = Number(product?.min_amount ?? 1)
  const maxAmount = Number(product?.max_amount ?? Infinity)
  const minTenure = Number(product?.min_tenure_months ?? 1)
  const maxTenure = Number(product?.max_tenure_months ?? 84)

  if (amount == null || amount <= 0) errors.push('Requested amount is required.')
  else if (amount < minAmount || amount > maxAmount) {
    errors.push(
      `Amount must be between KES ${minAmount.toLocaleString()} and KES ${maxAmount.toLocaleString()}.`,
    )
  }

  if (tenure == null || !Number.isInteger(tenure) || tenure < 1) {
    errors.push('Loan term must be a whole number of months.')
  } else if (tenure < minTenure || tenure > maxTenure) {
    errors.push(`Loan term must be between ${minTenure} and ${maxTenure} months.`)
  }

  if (!form.purpose) errors.push('Purpose is required.')

  if (form.collateral_value !== '' && form.collateral_value != null) {
    const value = toNumber(form.collateral_value)
    if (value == null || value < 0) errors.push('Collateral value must be zero or more.')
  }
  return errors
}

function validateDocuments(form, required) {
  const missing = missingPack(form, required)
  const errors = []
  if (!missing.length) return []
  errors.push(`Upload the required documents: ${missing.join(', ')}.`)
  return errors
}

function validateIncome(form) {
  const errors = []
  if (!form.employment_status) errors.push('Employment status is required.')
  if (!form.employer_name?.trim()) {
    errors.push(
      form.employment_status === 'EMPLOYED' ? 'Employer name is required.' : 'Occupation or business name is required.',
    )
  }
  const income = toNumber(form.monthly_income)
  if (income == null || income <= 0) errors.push('Monthly income must be greater than zero.')

  if (form.employment_status === 'EMPLOYED') {
    if (!form.payslip_date) errors.push('Payslip date is required for employed applicants.')
    else {
      const d = dateValue(form.payslip_date)
      if (!d) errors.push('Payslip date is not a valid date.')
      else if (d > new Date()) errors.push('Payslip date cannot be in the future.')
    }
  }

  if (!money(form.monthly_expenses)) errors.push('Monthly expenses must be zero or more.')
  if (form.dependents === '' || form.dependents == null) errors.push('Number of dependants is required.')
  else {
    const dependents = Number(form.dependents)
    if (!Number.isInteger(dependents) || dependents < 0) {
      errors.push('Number of dependants must be a whole number.')
    }
  }
  if (!money(form.rent_or_housing)) errors.push('Rent or housing cost must be zero or more.')
  if (!money(form.other_income)) errors.push('Other income must be zero or more.')
  if (!money(form.existing_debt_service)) errors.push('Existing debt service must be zero or more.')

  for (const row of form.existing_debt_breakdown || []) {
    const hasAny = [row.type, row.lender, row.monthly_amount, row.outstanding_balance].some(
      (v) => v !== '' && v != null,
    )
    if (!hasAny) continue
    if (!row.type?.trim()) errors.push('Every debt row needs a type.')
    if (!money(row.monthly_amount)) errors.push('Every debt row needs a monthly amount.')
  }
  return errors
}

function validateAddress(form) {
  const a = form.address || {}
  const landmarkSelections = (a.landmarks || []).filter((l) => l.type !== 'street')
  const selectedCount = (a.street ? 1 : 0) + landmarkSelections.length
  const errors = []
  if (!a.county) errors.push('County is required.')
  if (!a.subcounty) errors.push('Sub-county is required.')
  if (!a.ward) errors.push('Ward is required.')
  if (!a.neighborhood) errors.push('Neighbourhood is required.')
  if (selectedCount < 3) errors.push('Select at least 3 landmarks / a street.')
  return errors
}

function validateReview(form) {
  const errors = []
  if (!form.declarations_accepted) errors.push('You must accept the declaration.')
  if (!form.sanctions_screened) {
    errors.push('Confirm that sanctions / PEP screening was completed.')
  }
  for (const consent of CONSENTS) {
    if (!form.consents?.[consent.key]) errors.push(`Consent required: ${consent.label}.`)
  }
  return errors
}

function validateProductSelection(form) {
  const errors = []
  if (!form.loan_product) errors.push('Loan product is required.')
  return errors
}

function validateTermsConditions(form) {
  const errors = []
  if (!form.terms_consent) errors.push('You must agree to the terms and conditions to proceed.')
  return errors
}

function validateProductForm(form, product) {
  // Delegate to product-specific validators when available
  // For now, validate the common loan fields that were in LoanDetails
  return validateLoan(form, product)
}

function validateGuarantors(form, product) {
  const errors = []
  const guarantors = form.guarantors || []
  const minRequired = form.guarantor_min_required ?? 1

  if (guarantors.length < minRequired) {
    errors.push(`At least ${minRequired} guarantor${minRequired > 1 ? 's' : ''} required.`)
  }

  // Validate each guarantor has required fields
  guarantors.forEach((g, idx) => {
    if (!g.first_name?.trim()) errors.push(`Guarantor ${idx + 1}: First name is required.`)
    if (!g.last_name?.trim()) errors.push(`Guarantor ${idx + 1}: Last name is required.`)
    if (!g.id_number?.trim()) errors.push(`Guarantor ${idx + 1}: National ID is required.`)
    if (!g.phone?.trim()) errors.push(`Guarantor ${idx + 1}: Phone number is required.`)
    else if (!isKenyanPhone(g.phone)) {
      errors.push(`Guarantor ${idx + 1}: Phone number must be a valid Kenyan number.`)
    }
    if (!g.email?.trim()) errors.push(`Guarantor ${idx + 1}: Email is required.`)
    else if (!isEmail(g.email)) {
      errors.push(`Guarantor ${idx + 1}: Email address is not valid.`)
    }
    if (!g.membership_number?.trim()) {
      errors.push(`Guarantor ${idx + 1}: Membership number is required.`)
    }
  })

  return errors
}

function validateSubmission(form, product) {
  // Final submission validation - includes all step validations plus guarantor approval check
  const errors = []

  // Run all step validations
  for (const step of STEPS) {
    errors.push(...validateStep(step.key, form, { product }))
  }

  // Additional submission-specific check: all guarantors must be APPROVED
  const guarantors = form.guarantors || []
  const pendingGuarantors = guarantors.filter((g) => g.status !== 'APPROVED')
  if (pendingGuarantors.length > 0) {
    errors.push(`${pendingGuarantors.length} guarantor${pendingGuarantors.length > 1 ? 's' : ''} still pending approval. All guarantors must approve before submission.`)
  }

  return errors
}

export function validateStep(key, form, { product } = {}) {
  switch (key) {
    case 'personal':
      return validatePersonal(form)
    case 'product-selection':
      return validateProductSelection(form)
    case 'terms-conditions':
      return validateTermsConditions(form)
    case 'product-form':
      return validateProductForm(form, product)
    case 'guarantors':
      return validateGuarantors(form, product)
    case 'documents':
      return validateDocuments(form, requiredDocumentsFor(product))
    case 'income':
      return validateIncome(form)
    case 'address':
      return validateAddress(form)
    case 'review':
      return validateReview(form)
    default:
      return []
  }
}

export function validateApplication(form, context = {}) {
  return STEPS.flatMap((step) => validateStep(step.key, form, context))
}

/* ------------------------------- payload -------------------------------- */

function addressPayload(address = {}) {
  const payload = {}
  const set = (key, value) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      payload[key] = String(value).trim()
    }
  }
  set('building_or_premise', address.building_or_premise)
  set('unit_or_house_number', address.unit_or_house_number || address.plot_number)
  set('street_or_road_name', address.street_or_road_name || address.street?.name)
  set('estate_or_neighborhood', address.estate_or_neighborhood || address.neighborhood?.name)
  set('sub_county', address.sub_county || address.subcounty?.name)
  set('county', address.county?.name || address.county)
  set('postal_code', address.postal_code)

  if (address.landmark_school) payload.landmark_school = address.landmark_school
  if (address.landmark_health) payload.landmark_health = address.landmark_health
  if (address.landmark_church) payload.landmark_church = address.landmark_church

  for (const landmark of address.landmarks || []) {
    const name = landmark?.name
    if (!name) continue
    if (landmark.type === 'school') payload.landmark_school = name
    else if (landmark.type === 'health_center') payload.landmark_health = name
    else if (landmark.type === 'market' || landmark.type === 'church') {
      payload.landmark_church = name
    } else if (landmark.type === 'building') {
      payload.building_or_premise = name
    }
  }
  return payload
}

function cleanedDebt(form) {
  return (form.existing_debt_breakdown || [])
    .map((row) => ({
      type: (row.type || '').trim(),
      lender: (row.lender || '').trim(),
      monthly_amount: toNumber(row.monthly_amount) ?? 0,
      outstanding_balance: toNumber(row.outstanding_balance) ?? 0,
    }))
    .filter((row) => row.type || row.lender || row.monthly_amount || row.outstanding_balance)
}

/**
 * Build the flat canonical payload the multi-step endpoint expects. File
 * slots are included as File objects and appended to FormData by the hook.
 */
export function buildApplicationPayload(form, { channel = 'APP' } = {}) {
  const payload = {
    channel: channel || form.channel || 'APP',

    first_name: form.first_name?.trim() || '',
    middle_name: form.middle_name?.trim() || '',
    last_name: form.last_name?.trim() || '',

    id_number: form.id_number?.trim() || '',
    id_type: form.id_type || 'NATIONAL_ID',
    issuing_country: form.issuing_country?.trim().toUpperCase() || 'KE',

    email: form.email?.trim() || '',
    phone: form.phone?.trim() || '',
    email_verified: !!form.email_verified,
    phone_verified: !!form.phone_verified,

    loan_product: form.loan_product,
    requested_amount: toNumber(form.amount_requested),
    tenure_months: toNumber(form.loan_term),
    purpose: form.purpose || 'PERSONAL',

    employment_status: form.employment_status || '',
    employer_name: form.employer_name?.trim() || '',
    monthly_income: toNumber(form.monthly_income) ?? 0,
    stated_income: toNumber(form.monthly_income) ?? 0,

    salary_domiciled: !!form.salary_domiciled,

    monthly_expenses: toNumber(form.monthly_expenses) ?? 0,
    dependents: toNumber(form.dependents) ?? 0,
    rent_or_housing: toNumber(form.rent_or_housing) ?? 0,
    other_income: toNumber(form.other_income) ?? 0,
    existing_debt_service: toNumber(form.existing_debt_service) ?? 0,
    existing_debt_breakdown: cleanedDebt(form),
    declaration_version: DECLARATION_VERSION,

    consents: CONSENTS.filter((c) => form.consents?.[c.key]).map((c) => c.key),
    consent_version: CONSENT_VERSION,

    // Guarantors
    guarantors: (form.guarantors || []).map((g) => ({
      first_name: g.first_name?.trim() || '',
      middle_name: g.middle_name?.trim() || '',
      last_name: g.last_name?.trim() || '',
      id_number: g.id_number?.trim() || '',
      phone: g.phone?.trim() || '',
      email: g.email?.trim() || '',
      relationship: g.relationship?.trim() || '',
      employer: g.employer?.trim() || '',
      monthly_income: toNumber(g.monthly_income) ?? 0,
      membership_number: g.membership_number?.trim() || '',
      status: g.status || 'PENDING',
    })),

    ...addressPayload(form.address),
  }

  if (form.date_of_birth) payload.date_of_birth = form.date_of_birth
  if (form.id_expiry) payload.id_expiry = form.id_expiry
  if (form.payslip_date) payload.payslip_date = form.payslip_date

  if (form.collateral_value !== '' && form.collateral_value != null) {
    payload.collateral_value = toNumber(form.collateral_value) ?? 0
  }

  // An explicit operator attestation is a stated screening result. Without it
  // the backend correctly leaves the applicant NOT_SCREENED (POL-05).
  if (form.sanctions_screened) {
    payload.sanctions_hit = false
    payload.sanctions_status = 'CLEAR'
  }

  // Identity: a combined PDF stands in for both sides, otherwise both slots
  // must carry the same real evidence.
  if (isRealFile(form.id_photo_combined)) {
    payload.id_photo_front = form.id_photo_combined
    payload.id_photo_back = form.id_photo_combined
  } else {
    if (isRealFile(form.id_photo_front)) payload.id_photo_front = form.id_photo_front
    if (isRealFile(form.id_photo_back)) payload.id_photo_back = form.id_photo_back
  }

  for (const { key } of DOC_SLOT_FIELDS) {
    if (key.startsWith('id_photo_')) continue
    if (isRealFile(form[key])) payload[key] = form[key]
  }

  // Product-specific fields captured by the digitized PDF-style forms. The
  // backend canonical mapping ignores unknown keys today, but sending them
  // preserves the applicant's answers for the product-detail persistence layer
  // and for audit logs without changing the existing contract.
  const productFields = [
    // Home Loan
    'property_type', 'property_usage', 'property_county', 'property_address',
    'title_deed_no', 'land_ref_no', 'property_value', 'ltv_ratio',
    'own_contribution', 'seller_name', 'seller_id_no', 'seller_phone',
    'seller_email', 'seller_address', 'lawyer_name', 'lawyer_phone',
    'lawyer_email', 'valuation_ref', 'valuation_date', 'valuation_amount',
    'security_type', 'insurance_types',
    // Asset financing / secured loan
    'vehicle_make', 'vehicle_model', 'vehicle_year', 'vehicle_color',
    'vehicle_reg_no', 'chassis_no', 'engine_no', 'logbook_no', 'vehicle_value',
    'mileage', 'transmission', 'fuel_type', 'vehicle_condition',
    'insurance_company', 'insurance_policy_no', 'sum_insured',
    // Shared product-form blocks (bank, employer, next of kin)
    'bank_name', 'bank_account_name', 'bank_account', 'bank_branch',
    'employer_address', 'employer_phone', 'job_title', 'years_employed',
    'net_monthly_income', 'kin_name', 'kin_id_no', 'kin_phone',
    'kin_relationship', 'kin_address',
    // WEZESHA Groups
    'group_name', 'group_reg_no', 'group_reg_date', 'group_type',
    'meeting_frequency', 'meeting_day', 'meeting_venue', 'group_address',
    'total_members', 'active_members', 'group_bank_account', 'group_officials',
    'group_members', 'total_savings', 'total_shares_value', 'outstanding_loans',
    'monthly_group_income', 'monthly_group_expenses', 'group_bank_balance',
    'collateral_description', 'purpose_details', 'group_declarations',
    'shares_held', 'years_in_group', 'role',
    'chairperson_name', 'chairperson_id', 'secretary_name', 'secretary_id',
    'treasurer_name', 'treasurer_id',
    // WEZESHA individual
    'full_name', 'kra_pin', 'gender', 'marital_status', 'physical_address',
    'postal_address', 'membership_number', 'date_joined', 'member_status',
    'total_shares', 'monthly_contribution', 'income_source', 'business_name',
    'business_type', 'business_location', 'years_in_business', 'farm_location',
    'farm_size', 'main_crop', 'years_farming', 'spouse_income',
    'purpose_description', 'guarantor_details',
    'additional_collateral', 'business_phone', 'business_reg_no',
    // Public-sector / generic form (never the payslip password)
    'county_formation', 'station', 'payroll_number', 'repayment_mode',
  ]
  for (const key of productFields) {
    const value = form[key]
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value) && value.length === 0) continue
    payload[key] = value
  }

  // Signatures: the typed signature stays the canonical value; the drawn
  // canvas image is attached when present so the downloaded/archived PDF can
  // show it. Group officials sign individually.
  if (form.signature?.trim()) payload.signature = form.signature.trim()
  if (form.signature_date) payload.signature_date = form.signature_date
  for (const key of [
    'signature_image',
    'chairperson_signature_image',
    'secretary_signature_image',
    'treasurer_signature_image',
  ]) {
    if (form[key]) payload[key] = form[key]
  }

  return payload
}
