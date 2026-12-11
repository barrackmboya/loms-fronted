// Home Loan Form — digitized from Homeloan-application-form.pdf + Home-Loan-Application-Requirements.pdf
// Used for: KPS Home Loan (home-loan)
// Now using FormComponents and form-styles.css for consistent styling
// Updated to use wizard field names (matching backend API contract)

import { useMemo } from 'react'
import { AlertCircle, CheckCircle, FileText, Home, User, CreditCard, Calendar, Building2, Mail, Phone, DollarSign, Briefcase, MapPin, Key, Gavel, Scale } from 'lucide-react'
import {
  LoanForm,
  LoanFormSection,
  LoanFormField,
  LoanFormInput,
  LoanFormSelect,
  LoanFormTextarea,
  LoanFormCurrencyInput,
  LoanFormCheckboxGroup,
  LoanFormRadioGroup,
  SignaturePad,
} from './FormComponents'
import { useFormTheme } from './form-styles'
import {
  PURPOSES,
  EMPLOYMENT_STATUSES,
  CONSENTS,
  mapEmploymentTypeToStatus,
  mapEmploymentStatusToType,
  parseExistingLoans,
  formatExistingLoans,
  mapDeclarationsToConsents,
  mapConsentsToDeclarations,
} from '../lib/form'

const PURPOSE_OPTIONS = [
  { value: 'PURCHASE', label: 'Purchase Ready Property' },
  { value: 'CONSTRUCTION', label: 'Construct New Home' },
  { value: 'RENOVATION', label: 'Renovate Existing Home' },
  { value: 'LAND_PURCHASE', label: 'Purchase Land for Construction' },
  { value: 'EQUITY_RELEASE', label: 'Equity Release / Refinance' },
]

const PROPERTY_TYPE_OPTIONS = [
  { value: 'APARTMENT', label: 'Apartment / Flat' },
  { value: 'MAISONETTE', label: 'Maisonette' },
  { value: 'BUNGALOW', label: 'Bungalow' },
  { value: 'TOWNHOUSE', label: 'Townhouse' },
  { value: 'LAND', label: 'Vacant Land' },
  { value: 'COMMERCIAL', label: 'Commercial Property' },
]

const PROPERTY_USAGE_OPTIONS = [
  { value: 'OWNER_OCCUPIED', label: 'Owner Occupied' },
  { value: 'INVESTMENT', label: 'Investment / Rental' },
  { value: 'SECOND_HOME', label: 'Second Home' },
]

const COUNTY_OPTIONS = [
  { value: 'NAIROBI', label: 'Nairobi' },
  { value: 'MOMBASA', label: 'Mombasa' },
  { value: 'KIAMBU', label: 'Kiambu' },
  { value: 'MACHACOS', label: 'Machakos' },
  { value: 'KAJIADO', label: 'Kajiado' },
  { value: 'NAKURU', label: 'Nakuru' },
  { value: 'UASIN_GISHU', label: 'Uasin Gishu' },
  { value: 'KISUMU', label: 'Kisumu' },
  { value: 'OTHER', label: 'Other County' },
]

const EMPLOYMENT_TYPE_OPTIONS = [
  { value: 'PERMANENT', label: 'Permanent / Full-time' },
  { value: 'CONTRACT', label: 'Contract (min 2 years remaining)' },
  { value: 'SELF_EMPLOYED', label: 'Self-Employed (min 3 years)' },
  { value: 'PENSIONER', label: 'Pensioner' },
]

const BANK_OPTIONS = [
  { value: 'KCB', label: 'KCB Bank' },
  { value: 'EQUITY', label: 'Equity Bank' },
  { value: 'COOP', label: 'Co-operative Bank' },
  { value: 'ABSA', label: 'ABSA Bank' },
  { value: 'STANCHART', label: 'Standard Chartered' },
  { value: 'STANBIC', label: 'Stanbic Bank' },
  { value: 'NCBA', label: 'NCBA Bank' },
  { value: 'DTB', label: 'Diamond Trust Bank' },
  { value: 'I&M', label: 'I&M Bank' },
  { value: 'FAMILY', label: 'Family Bank' },
  { value: 'OTHER', label: 'Other' },
]

const KIN_RELATIONSHIP_OPTIONS = [
  { value: 'SPOUSE', label: 'Spouse' },
  { value: 'PARENT', label: 'Parent' },
  { value: 'SIBLING', label: 'Sibling' },
  { value: 'CHILD', label: 'Child' },
  { value: 'RELATIVE', label: 'Other Relative' },
  { value: 'FRIEND', label: 'Friend' },
]

const SECURITY_TYPE_OPTIONS = [
  { value: 'FIRST_CHARGE', label: 'First Legal Charge on Property' },
  { value: 'FIRST_CHARGE_GUARANTORS', label: 'First Charge + Guarantors' },
  { value: 'FIRST_CHARGE_INSURANCE', label: 'First Charge + Mortgage Protection Insurance' },
  { value: 'FIRST_CHARGE_ALL', label: 'First Charge + Guarantors + Insurance' },
]

const INSURANCE_OPTIONS = [
  { value: 'mortgage_protection', label: 'Mortgage Protection Insurance (Life Cover)' },
  { value: 'property_insurance', label: 'Property Insurance (Fire & Perils)' },
  { value: 'title_insurance', label: 'Title Insurance (where applicable)' },
]

const DECLARATION_OPTIONS = [
  { value: 'decl_info_true', label: 'All information provided is true and complete to the best of my knowledge' },
  { value: 'decl_consent_crb', label: 'I consent to credit reference bureau (CRB) checks' },
  { value: 'decl_consent_verify', label: 'I authorize the SACCO to verify all information including property details' },
  { value: 'decl_understand_terms', label: 'I understand the loan terms, interest rates, and repayment obligations' },
  { value: 'decl_no_fraud', label: 'I have not committed fraud or been declared bankrupt' },
  { value: 'decl_property_clear', label: 'The property has no existing encumbrances or disputes (to my knowledge)' },
  { value: 'decl_insurance', label: 'I agree to take up required insurance policies as per SACCO policy' },
]

export function HomeLoanForm({ formData, updateField, product, readOnly = false }) {
  const { themeClass } = useFormTheme(product)
  const errors = useMemo(
    () => validateHomeLoanForm(formData, product),
    [formData, product],
  )

  // Handle employment_type <-> employment_status mapping
  const employmentType = mapEmploymentStatusToType(formData.employment_status)
  const handleEmploymentTypeChange = (value) => {
    if (readOnly) return
    updateField?.('employment_status', mapEmploymentTypeToStatus(value))
  }

  // Handle existing_loans <-> existing_debt_breakdown mapping
  const existingLoansString = formatExistingLoans(formData.existing_debt_breakdown)
  const handleExistingLoansChange = (value) => {
    if (readOnly) return
    updateField?.('existing_debt_breakdown', parseExistingLoans(value))
  }

  // Handle declarations <-> consents mapping
  const declarations = mapConsentsToDeclarations(formData.consents)
  const handleDeclarationsChange = (value) => {
    if (readOnly) return
    updateField?.('consents', mapDeclarationsToConsents(value))
    // Also set declarations_accepted if all required consents are given
    const requiredConsents = ['BUREAU_PULL', 'ACCOUNT_AGGREGATOR', 'KYC_VERIFICATION']
    const allGiven = requiredConsents.every(c => mapDeclarationsToConsents(value)[c])
    if (allGiven) updateField?.('declarations_accepted', true)
  }

  const handleChange = (key) => (e) => {
    if (readOnly) return
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    updateField?.(key, value)
  }

  const handleArrayChange = (key) => (newArray) => {
    if (readOnly) return
    updateField?.(key, newArray)
  }

  return (
    <LoanForm
      themeClass={themeClass}
      productName={product?.name || 'Home Loan'}
      title="Home Loan Application and Agreement Form"
      reference="KNPS/F07A Rev. 2023"
      downloadFileName="kps-home-loan-application"
    >
      {/* Section 1: Loan Request */}
      <LoanFormSection title="Loan Request" icon={CreditCard} required>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <LoanFormField
            label="Loan Amount (KES)"
            required
            error={errors.amount_requested}
            hint="Enter amount within product limits"
          >
            <LoanFormCurrencyInput
              value={formData.amount_requested || ''}
              onChange={handleChange('amount_requested')}
              error={errors.amount_requested}
              placeholder="5000000"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Loan Term (Months)"
            required
            error={errors.loan_term}
            hint="Typically 60–300 months (5–25 years)"
          >
            <LoanFormInput
              type="number"
              value={formData.loan_term || ''}
              onChange={handleChange('loan_term')}
              error={errors.loan_term}
              placeholder="240"
              min="12"
              max="360"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Loan Purpose"
            required
            error={errors.purpose}
          >
            <LoanFormSelect
              value={formData.purpose || ''}
              onChange={handleChange('purpose')}
              options={PURPOSE_OPTIONS}
              error={errors.purpose}
              placeholder="Select purpose"
              disabled={readOnly}
            />
          </LoanFormField>
        </div>
      </LoanFormSection>

      {/* Section 2: Property Details */}
      <LoanFormSection title="Property Details" icon={Home} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <LoanFormField
            label="Property Type"
            required
            error={errors.property_type}
          >
            <LoanFormSelect
              value={formData.property_type || ''}
              onChange={handleChange('property_type')}
              options={PROPERTY_TYPE_OPTIONS}
              error={errors.property_type}
              placeholder="Select property type"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Property Usage"
            required
            error={errors.property_usage}
          >
            <LoanFormSelect
              value={formData.property_usage || ''}
              onChange={handleChange('property_usage')}
              options={PROPERTY_USAGE_OPTIONS}
              error={errors.property_usage}
              placeholder="Select usage"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Property Location (County)"
            required
            error={errors.property_county}
          >
            <LoanFormSelect
              value={formData.property_county || ''}
              onChange={handleChange('property_county')}
              options={COUNTY_OPTIONS}
              error={errors.property_county}
              placeholder="Select county"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Property Address / Landmark"
            required
            error={errors.property_address}
          >
            <LoanFormInput
              value={formData.property_address || ''}
              onChange={handleChange('property_address')}
              error={errors.property_address}
              placeholder="E.g., Kilimani, Along Ring Road, Plot 123"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Title Deed / Lease Number"
            error={errors.title_deed_no}
            hint="If available (for purchase transactions)"
          >
            <LoanFormInput
              value={formData.title_deed_no || ''}
              onChange={handleChange('title_deed_no')}
              error={errors.title_deed_no}
              placeholder="e.g., IR 12345 or LR No. 67890"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Land Reference Number"
            error={errors.land_ref_no}
            hint="For land purchases"
          >
            <LoanFormInput
              value={formData.land_ref_no || ''}
              onChange={handleChange('land_ref_no')}
              error={errors.land_ref_no}
              placeholder="e.g., L.R. No. 12345/6"
              disabled={readOnly}
            />
          </LoanFormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
          <LoanFormField
            label="Property Value (KES)"
            required
            error={errors.property_value}
            hint="Current market value or purchase price"
          >
            <LoanFormCurrencyInput
              value={formData.property_value || ''}
              onChange={handleChange('property_value')}
              error={errors.property_value}
              placeholder="8000000"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Loan-to-Value Ratio (%)"
            required
            error={errors.ltv_ratio}
            hint="Typically max 80–90% of property value"
          >
            <LoanFormInput
              type="number"
              value={formData.ltv_ratio || ''}
              onChange={handleChange('ltv_ratio')}
              error={errors.ltv_ratio}
              placeholder="80"
              min="1"
              max="100"
              step="0.1"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Own Contribution (KES)"
            required
            error={errors.own_contribution}
            hint="Your equity in the property"
          >
            <LoanFormCurrencyInput
              value={formData.own_contribution || ''}
              onChange={handleChange('own_contribution')}
              error={errors.own_contribution}
              placeholder="1600000"
              disabled={readOnly}
            />
          </LoanFormField>
        </div>

        {/* Seller Details (for purchase) */}
        <div className="border-t border-border pt-4 mt-4">
          <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
            <User className="h-4 w-4" /> Seller / Developer Details
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <LoanFormField
              label="Seller/Developer Name"
              error={errors.seller_name}
            >
              <LoanFormInput
                value={formData.seller_name || ''}
                onChange={handleChange('seller_name')}
                error={errors.seller_name}
                placeholder="Individual or company name"
                disabled={readOnly}
              />
            </LoanFormField>
            <LoanFormField
              label="Seller ID / Company Reg No"
              error={errors.seller_id_no}
            >
              <LoanFormInput
                value={formData.seller_id_no || ''}
                onChange={handleChange('seller_id_no')}
                error={errors.seller_id_no}
                placeholder="National ID or Certificate of Incorporation"
                disabled={readOnly}
              />
            </LoanFormField>
            <LoanFormField
              label="Seller Phone"
              error={errors.seller_phone}
            >
              <LoanFormInput
                type="tel"
                value={formData.seller_phone || ''}
                onChange={handleChange('seller_phone')}
                error={errors.seller_phone}
                placeholder="0700000000"
                disabled={readOnly}
              />
            </LoanFormField>
            <LoanFormField
              label="Seller Email"
              error={errors.seller_email}
            >
              <LoanFormInput
                type="email"
                value={formData.seller_email || ''}
                onChange={handleChange('seller_email')}
                error={errors.seller_email}
                placeholder="seller@example.com"
                disabled={readOnly}
              />
            </LoanFormField>
            <LoanFormField
              label="Seller Physical Address"
              error={errors.seller_address}
            >
              <LoanFormTextarea
                value={formData.seller_address || ''}
                onChange={handleChange('seller_address')}
                error={errors.seller_address}
                rows={2}
                placeholder="Physical address"
                disabled={readOnly}
              />
            </LoanFormField>
            <LoanFormField
              label="Lawyer / Advocate Name"
              error={errors.lawyer_name}
            >
              <LoanFormInput
                value={formData.lawyer_name || ''}
                onChange={handleChange('lawyer_name')}
                error={errors.lawyer_name}
                placeholder="Handling conveyancing"
                disabled={readOnly}
              />
            </LoanFormField>
            <LoanFormField
              label="Lawyer Phone"
              error={errors.lawyer_phone}
            >
              <LoanFormInput
                type="tel"
                value={formData.lawyer_phone || ''}
                onChange={handleChange('lawyer_phone')}
                error={errors.lawyer_phone}
                placeholder="0700000000"
                disabled={readOnly}
              />
            </LoanFormField>
            <LoanFormField
              label="Lawyer Email"
              error={errors.lawyer_email}
            >
              <LoanFormInput
                type="email"
                value={formData.lawyer_email || ''}
                onChange={handleChange('lawyer_email')}
                error={errors.lawyer_email}
                placeholder="lawyer@example.com"
                disabled={readOnly}
              />
            </LoanFormField>
          </div>
        </div>
      </LoanFormSection>

      {/* Section 3: Employment Details */}
      <LoanFormSection title="Employment Details" icon={Briefcase} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <LoanFormField
            label="Employer Name"
            required
            error={errors.employer_name}
          >
            <LoanFormInput
              value={formData.employer_name || ''}
              onChange={handleChange('employer_name')}
              error={errors.employer_name}
              placeholder="Company name"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Employer Phone"
            required
            error={errors.employer_phone}
          >
            <LoanFormInput
              type="tel"
              value={formData.employer_phone || ''}
              onChange={handleChange('employer_phone')}
              error={errors.employer_phone}
              placeholder="0700000000"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Employer Address"
            required
            error={errors.employer_address}
          >
            <LoanFormTextarea
              value={formData.employer_address || ''}
              onChange={handleChange('employer_address')}
              error={errors.employer_address}
              rows={2}
              placeholder="Physical address of employer"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Employment Type"
            required
            error={errors.employment_status}
          >
            <LoanFormSelect
              value={employmentType}
              onChange={handleEmploymentTypeChange}
              options={EMPLOYMENT_TYPE_OPTIONS}
              error={errors.employment_status}
              placeholder="Select employment type"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Job Title / Position"
            required
            error={errors.job_title}
          >
            <LoanFormInput
              value={formData.job_title || ''}
              onChange={handleChange('job_title')}
              error={errors.job_title}
              placeholder="e.g., Senior Accountant"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Years with Current Employer"
            required
            error={errors.years_employed}
            hint="Min 2 years for employed, 3 years for self-employed"
          >
            <LoanFormInput
              type="number"
              value={formData.years_employed || ''}
              onChange={handleChange('years_employed')}
              error={errors.years_employed}
              placeholder="5"
              min="0"
              max="50"
              step="0.5"
              disabled={readOnly}
            />
          </LoanFormField>
        </div>
      </LoanFormSection>

      {/* Section 4: Income Details */}
      <LoanFormSection title="Monthly Income & Expenses" icon={DollarSign} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <LoanFormField
            label="Gross Monthly Income (KES)"
            required
            error={errors.monthly_income}
          >
            <LoanFormCurrencyInput
              value={formData.monthly_income || ''}
              onChange={handleChange('monthly_income')}
              error={errors.monthly_income}
              placeholder="100000"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Net Monthly Income (KES)"
            required
            error={errors.net_monthly_income}
            hint="After deductions"
          >
            <LoanFormCurrencyInput
              value={formData.net_monthly_income || ''}
              onChange={handleChange('net_monthly_income')}
              error={errors.net_monthly_income}
              placeholder="80000"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Spouse/Partner Monthly Income (KES)"
            error={errors.spouse_income}
            hint="If joint application"
          >
            <LoanFormCurrencyInput
              value={formData.spouse_income || ''}
              onChange={handleChange('spouse_income')}
              error={errors.spouse_income}
              placeholder="0"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Other Monthly Income (KES)"
            error={errors.other_income}
            hint="Rental, investments, etc."
          >
            <LoanFormCurrencyInput
              value={formData.other_income || ''}
              onChange={handleChange('other_income')}
              error={errors.other_income}
              placeholder="0"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Total Monthly Expenses (KES)"
            required
            error={errors.monthly_expenses}
            hint="Rent, utilities, food, transport, existing loans, school fees"
          >
            <LoanFormCurrencyInput
              value={formData.monthly_expenses || ''}
              onChange={handleChange('monthly_expenses')}
              error={errors.monthly_expenses}
              placeholder="40000"
              disabled={readOnly}
            />
          </LoanFormField>
        </div>

        <LoanFormField
          label="Existing Loans / Credit Facilities"
          required
          error={errors.existing_debt_breakdown}
          hint="List all current loans including mortgage, car loan, SACCO loans, mobile loans"
        >
          <LoanFormTextarea
            value={existingLoansString}
            onChange={handleExistingLoansChange}
            error={errors.existing_debt_breakdown}
            rows={3}
            placeholder="e.g., Car Loan: KES 300,000 @ KES 15,000/mo | M-Shwari: KES 20,000 | None"
            disabled={readOnly}
          />
        </LoanFormField>
      </LoanFormSection>

      {/* Section 5: Bank Account Details */}
      <LoanFormSection title="Bank Account for Disbursement" icon={Building2} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <LoanFormField
            label="Bank Name"
            required
            error={errors.bank_name}
          >
            <LoanFormSelect
              value={formData.bank_name || ''}
              onChange={handleChange('bank_name')}
              options={BANK_OPTIONS}
              error={errors.bank_name}
              placeholder="Select bank"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Branch"
            required
            error={errors.bank_branch}
          >
            <LoanFormInput
              value={formData.bank_branch || ''}
              onChange={handleChange('bank_branch')}
              error={errors.bank_branch}
              placeholder="e.g., Nairobi Main Branch"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Account Number"
            required
            error={errors.bank_account}
          >
            <LoanFormInput
              value={formData.bank_account || ''}
              onChange={handleChange('bank_account')}
              error={errors.bank_account}
              placeholder="1234567890"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Account Name"
            required
            error={errors.bank_account_name}
            hint="Must match applicant name"
          >
            <LoanFormInput
              value={formData.bank_account_name || ''}
              onChange={handleChange('bank_account_name')}
              error={errors.bank_account_name}
              placeholder="John Doe"
              disabled={readOnly}
            />
          </LoanFormField>
        </div>
      </LoanFormSection>

      {/* Section 6: Next of Kin */}
      <LoanFormSection title="Next of Kin" icon={User} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <LoanFormField
            label="Full Name"
            required
            error={errors.kin_name}
          >
            <LoanFormInput
              value={formData.kin_name || ''}
              onChange={handleChange('kin_name')}
              error={errors.kin_name}
              placeholder="Jane Doe"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Relationship"
            required
            error={errors.kin_relationship}
          >
            <LoanFormSelect
              value={formData.kin_relationship || ''}
              onChange={handleChange('kin_relationship')}
              options={KIN_RELATIONSHIP_OPTIONS}
              error={errors.kin_relationship}
              placeholder="Select relationship"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Phone Number"
            required
            error={errors.kin_phone}
          >
            <LoanFormInput
              type="tel"
              value={formData.kin_phone || ''}
              onChange={handleChange('kin_phone')}
              error={errors.kin_phone}
              placeholder="0712345678"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Physical Address"
            required
            error={errors.kin_address}
          >
            <LoanFormTextarea
              value={formData.kin_address || ''}
              onChange={handleChange('kin_address')}
              error={errors.kin_address}
              rows={2}
              placeholder="Physical address"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="ID Number"
            error={errors.kin_id_no}
          >
            <LoanFormInput
              value={formData.kin_id_no || ''}
              onChange={handleChange('kin_id_no')}
              error={errors.kin_id_no}
              placeholder="12345678"
              disabled={readOnly}
            />
          </LoanFormField>
        </div>
      </LoanFormSection>

      {/* Section 7: Collateral & Security */}
      <LoanFormSection title="Collateral & Security Details" icon={Key} required>
        <div className="space-y-4">
          <p className="text-sm text-foreground">
            The property being purchased/constructed will serve as primary collateral. Additional security may be required.
          </p>
          <LoanFormRadioGroup
            label="Type of Security"
            options={SECURITY_TYPE_OPTIONS}
            value={formData.security_type || 'FIRST_CHARGE'}
            onChange={handleChange('security_type')}
            required
            error={errors.security_type}
            inline={false}
            disabled={readOnly}
          />
          <LoanFormField
            label="Valuation Report Reference"
            error={errors.valuation_ref}
            hint="From approved valuer"
          >
            <LoanFormInput
              value={formData.valuation_ref || ''}
              onChange={handleChange('valuation_ref')}
              error={errors.valuation_ref}
              placeholder="VAL/2024/12345"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Valuation Date"
            error={errors.valuation_date}
          >
            <LoanFormInput
              type="date"
              value={formData.valuation_date || ''}
              onChange={handleChange('valuation_date')}
              error={errors.valuation_date}
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Valuation Amount (KES)"
            error={errors.valuation_amount}
          >
            <LoanFormCurrencyInput
              value={formData.valuation_amount || ''}
              onChange={handleChange('valuation_amount')}
              error={errors.valuation_amount}
              placeholder="8000000"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormCheckboxGroup
            label="Insurance"
            options={INSURANCE_OPTIONS}
            value={formData.insurance_types || []}
            onChange={handleArrayChange('insurance_types')}
            required
            error={errors.insurance_types}
            disabled={readOnly}
          />
        </div>
      </LoanFormSection>

      {/* Section 8: Declarations */}
      <LoanFormSection title="Declarations & Consent" icon={CheckCircle} required>
        <div className="space-y-3">
          <p className="text-sm text-foreground">
            By submitting this application, I declare that:
          </p>
          <LoanFormCheckboxGroup
            label=""
            options={CONSENTS.map(c => ({ value: c.key, label: c.label }))}
            value={declarations}
            onChange={handleDeclarationsChange}
            required
            error={errors.consents}
            disabled={readOnly}
          />
        </div>
      </LoanFormSection>

      {/* Section 9: Signature */}
      <LoanFormSection title="Applicant Signature" icon={FileText} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <LoanFormField
            label="Applicant Signature"
            required
            error={errors.signature}
            hint="Type your full name as signature"
          >
            <LoanFormInput
              value={formData.signature || ''}
              onChange={handleChange('signature')}
              error={errors.signature}
              placeholder="John Doe"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Date"
            required
            error={errors.signature_date}
          >
            <LoanFormInput
              type="date"
              value={formData.signature_date || ''}
              onChange={handleChange('signature_date')}
              error={errors.signature_date}
              disabled={readOnly}
            />
          </LoanFormField>
        </div>
        <SignaturePad
          value={formData.signature_image || ''}
          onChange={(value) => updateField?.('signature_image', value)}
          disabled={readOnly}
        />
        <p className="text-xs text-muted-foreground mt-2">
          Type your name and date, or draw your signature above. Either form of electronic signature is valid.
        </p>
      </LoanFormSection>
    </LoanForm>
  )
}

// Validation
function validateHomeLoanForm(formData, product) {
  const errors = {}

  if (!formData.amount_requested || Number(formData.amount_requested) <= 0) {
    errors.amount_requested = 'Loan amount is required'
  } else if (product?.min_amount && Number(formData.amount_requested) < Number(product.min_amount)) {
    errors.amount_requested = `Minimum amount is KES ${Number(product.min_amount).toLocaleString()}`
  } else if (product?.max_amount && Number(formData.amount_requested) > Number(product.max_amount)) {
    errors.amount_requested = `Maximum amount is KES ${Number(product.max_amount).toLocaleString()}`
  }

  if (!formData.loan_term || Number(formData.loan_term) <= 0) {
    errors.loan_term = 'Loan term is required'
  } else if (product?.min_term && Number(formData.loan_term) < Number(product.min_term)) {
    errors.loan_term = `Minimum term is ${product.min_term} months`
  } else if (product?.max_term && Number(formData.loan_term) > Number(product.max_term)) {
    errors.loan_term = `Maximum term is ${product.max_term} months`
  }

  if (!formData.purpose) {
    errors.purpose = 'Loan purpose is required'
  }

  if (!formData.property_type) errors.property_type = 'Property type required'
  if (!formData.property_usage) errors.property_usage = 'Property usage required'
  if (!formData.property_county) errors.property_county = 'Property county required'
  if (!formData.property_address?.trim()) errors.property_address = 'Property address required'
  if (!formData.property_value || Number(formData.property_value) <= 0) {
    errors.property_value = 'Property value required'
  }
  if (!formData.ltv_ratio || Number(formData.ltv_ratio) <= 0 || Number(formData.ltv_ratio) > 100) {
    errors.ltv_ratio = 'Valid LTV ratio required (1-100%)'
  }
  if (!formData.own_contribution && Number(formData.own_contribution) !== 0) {
    errors.own_contribution = 'Own contribution required (0 if 100% financing)'
  }

  if (!formData.employer_name?.trim()) errors.employer_name = 'Employer name required'
  if (!formData.employer_address?.trim()) errors.employer_address = 'Employer address required'
  if (!formData.employer_phone?.trim()) errors.employer_phone = 'Employer phone required'
  if (!formData.employment_status) errors.employment_status = 'Employment type required'
  if (!formData.job_title?.trim()) errors.job_title = 'Job title required'
  if (!formData.years_employed && Number(formData.years_employed) !== 0) errors.years_employed = 'Years employed required'

  if (!formData.monthly_income || Number(formData.monthly_income) <= 0) {
    errors.monthly_income = 'Monthly income required'
  }
  if (!formData.net_monthly_income || Number(formData.net_monthly_income) <= 0) {
    errors.net_monthly_income = 'Net monthly income required'
  }
  if (!formData.monthly_expenses && Number(formData.monthly_expenses) !== 0) {
    errors.monthly_expenses = 'Monthly expenses required'
  }
  const existingLoansStr = formatExistingLoans(formData.existing_debt_breakdown)
  if (!existingLoansStr.trim()) errors.existing_debt_breakdown = 'Existing loans declaration required'

  if (!formData.bank_name) errors.bank_name = 'Bank name required'
  if (!formData.bank_branch?.trim()) errors.bank_branch = 'Branch required'
  if (!formData.bank_account?.trim()) errors.bank_account = 'Account number required'
  if (!formData.bank_account_name?.trim()) errors.bank_account_name = 'Account name required'

  if (!formData.kin_name?.trim()) errors.kin_name = 'Next of kin name required'
  if (!formData.kin_relationship) errors.kin_relationship = 'Relationship required'
  if (!formData.kin_phone?.trim()) errors.kin_phone = 'Next of kin phone required'
  if (!formData.kin_address?.trim()) errors.kin_address = 'Next of kin address required'

  if (!formData.security_type) errors.security_type = 'Security type required'

  const requiredConsents = ['BUREAU_PULL', 'ACCOUNT_AGGREGATOR', 'KYC_VERIFICATION']
  const missingConsents = requiredConsents.filter(c => !formData.consents?.[c])
  if (missingConsents.length > 0) {
    errors.consents = 'All declarations must be accepted'
  }

  if (!formData.signature?.trim() && !formData.signature_image) errors.signature = 'Signature required'
  if (!formData.signature_date) errors.signature_date = 'Signature date required'

  return errors
}