// Secured Loan Form — for KPS Asset Financing Loan
// Derived from GenericLoanForm with additional collateral fields
// Now using FormComponents and form-styles.css for consistent styling
// Updated to use wizard field names (matching backend API contract)

import { useMemo } from 'react'
import { AlertCircle, CheckCircle, FileText, Home, User, CreditCard, Calendar, Building2, Mail, Phone, DollarSign, Briefcase, Car, Key, Shield } from 'lucide-react'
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
  { value: 'VEHICLE_PURCHASE', label: 'Vehicle Purchase' },
  { value: 'BUSINESS_CAPITAL', label: 'Business Capital' },
  { value: 'PERSONAL', label: 'Personal Expenses' },
  { value: 'DEBT_CONSOLIDATION', label: 'Debt Consolidation' },
  { value: 'EMERGENCY', label: 'Emergency' },
  { value: 'OTHER', label: 'Other' },
]

const VEHICLE_MAKE_OPTIONS = [
  { value: 'TOYOTA', label: 'Toyota' },
  { value: 'NISSAN', label: 'Nissan' },
  { value: 'MAZDA', label: 'Mazda' },
  { value: 'MITSUBISHI', label: 'Mitsubishi' },
  { value: 'HONDA', label: 'Honda' },
  { value: 'SUBARU', label: 'Subaru' },
  { value: 'VOLKSWAGEN', label: 'Volkswagen' },
  { value: 'MERCEDES', label: 'Mercedes-Benz' },
  { value: 'BMW', label: 'BMW' },
  { value: 'FORD', label: 'Ford' },
  { value: 'ISUZU', label: 'Isuzu' },
  { value: 'OTHER', label: 'Other' },
]

const TRANSMISSION_OPTIONS = [
  { value: 'MANUAL', label: 'Manual' },
  { value: 'AUTOMATIC', label: 'Automatic' },
]

const FUEL_TYPE_OPTIONS = [
  { value: 'PETROL', label: 'Petrol' },
  { value: 'DIESEL', label: 'Diesel' },
  { value: 'HYBRID', label: 'Hybrid' },
  { value: 'ELECTRIC', label: 'Electric' },
]

const VEHICLE_CONDITION_OPTIONS = [
  { value: 'EXCELLENT', label: 'Excellent' },
  { value: 'GOOD', label: 'Good' },
  { value: 'FAIR', label: 'Fair' },
]

const EMPLOYMENT_TYPE_OPTIONS = [
  { value: 'PERMANENT', label: 'Permanent / Full-time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'SELF_EMPLOYED', label: 'Self-Employed' },
  { value: 'CASUAL', label: 'Casual / Part-time' },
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

const INSURANCE_OPTIONS = [
  { value: 'comprehensive', label: 'Comprehensive Motor Insurance' },
  { value: 'gap', label: 'GAP Insurance (for car loans)' },
  { value: 'credit_life', label: 'Credit Life Insurance' },
]

const INSURANCE_COMPANY_OPTIONS = [
  { value: 'BRITAM', label: 'Britam' },
  { value: 'JUBILEE', label: 'Jubilee Insurance' },
  { value: 'ICEA_LION', label: 'ICEA Lion' },
  { value: 'CIC', label: 'CIC Insurance' },
  { value: 'APA', label: 'APA Insurance' },
  { value: 'GA', label: 'GA Insurance' },
  { value: 'MADISON', label: 'Madison Insurance' },
  { value: 'OTHER', label: 'Other' },
]

const DECLARATION_OPTIONS = [
  { value: 'decl_info_true', label: 'All information provided is true and complete' },
  { value: 'decl_consent_crb', label: 'I consent to CRB checks' },
  { value: 'decl_consent_verify', label: 'I authorize verification of all information including vehicle details' },
  { value: 'decl_understand_terms', label: 'I understand the loan terms, interest rates, and repayment obligations' },
  { value: 'decl_no_fraud', label: 'I have not committed fraud or been declared bankrupt' },
  { value: 'decl_vehicle_clear', label: 'The vehicle has no existing loans, liens, or disputes' },
  { value: 'decl_insurance', label: 'I agree to maintain comprehensive insurance for the loan duration' },
  { value: 'decl_logbook_deposit', label: 'I agree to deposit the original logbook with the SACCO' },
]

export function SecuredLoanForm({ formData, updateField, product, readOnly = false }) {
  const { themeClass } = useFormTheme(product)
  const errors = useMemo(
    () => validateSecuredLoanForm(formData, product),
    [formData, product],
  )

  const isLogbook = product?.product_class === 'SECURED' && product?.id === 'asset-financing-loan'
  const isCar = false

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
      productName={product?.name || 'KPS Asset Financing Loan'}
      title="Asset Financing Loan Application and Agreement Form"
      reference="KNPS/F07A Rev. 2023"
      downloadFileName="kps-asset-financing-application"
    >
      {/* Form Header */}
      {/* Section 1: Loan Request */}
      <LoanFormSection title="Loan Request" icon={CreditCard} required>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <LoanFormField
            label="Loan Amount (KES)"
            required
            error={errors.amount_requested}
            hint="Typically 50–80% of vehicle value"
          >
            <LoanFormCurrencyInput
              value={formData.amount_requested || ''}
              onChange={handleChange('amount_requested')}
              error={errors.amount_requested}
              placeholder="500000"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Loan Term (Months)"
            required
            error={errors.loan_term}
            hint={isCar ? '12–60 months' : '6–36 months'}
          >
            <LoanFormInput
              type="number"
              value={formData.loan_term || ''}
              onChange={handleChange('loan_term')}
              error={errors.loan_term}
              placeholder="36"
              min={isCar ? 12 : 6}
              max={isCar ? 60 : 36}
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

      {/* Section 2: Vehicle Details (Collateral) */}
      <LoanFormSection title="Vehicle Details (Collateral)" icon={Car} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <LoanFormField
            label="Vehicle Make"
            required
            error={errors.vehicle_make}
          >
            <LoanFormSelect
              value={formData.vehicle_make || ''}
              onChange={handleChange('vehicle_make')}
              options={VEHICLE_MAKE_OPTIONS}
              error={errors.vehicle_make}
              placeholder="Select make"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Vehicle Model"
            required
            error={errors.vehicle_model}
          >
            <LoanFormInput
              value={formData.vehicle_model || ''}
              onChange={handleChange('vehicle_model')}
              error={errors.vehicle_model}
              placeholder="e.g., Corolla, Hilux, X-Trail"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Year of Manufacture"
            required
            error={errors.vehicle_year}
          >
            <LoanFormInput
              type="number"
              value={formData.vehicle_year || ''}
              onChange={handleChange('vehicle_year')}
              error={errors.vehicle_year}
              placeholder="2018"
              min="2000"
              max={new Date().getFullYear() + 1}
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Color"
            required
            error={errors.vehicle_color}
          >
            <LoanFormInput
              value={formData.vehicle_color || ''}
              onChange={handleChange('vehicle_color')}
              error={errors.vehicle_color}
              placeholder="White, Silver, Black, etc."
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Registration Number"
            required
            error={errors.vehicle_reg_no}
            hint="e.g., KCA 123A"
          >
            <LoanFormInput
              value={formData.vehicle_reg_no || ''}
              onChange={handleChange('vehicle_reg_no')}
              error={errors.vehicle_reg_no}
              placeholder="KCA 123A"
              style={{ textTransform: 'uppercase' }}
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Chassis Number"
            required
            error={errors.chassis_no}
          >
            <LoanFormInput
              value={formData.chassis_no || ''}
              onChange={handleChange('chassis_no')}
              error={errors.chassis_no}
              placeholder="VIN / Chassis number"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Engine Number"
            required
            error={errors.engine_no}
          >
            <LoanFormInput
              value={formData.engine_no || ''}
              onChange={handleChange('engine_no')}
              error={errors.engine_no}
              placeholder="Engine number"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Logbook Number"
            required
            error={errors.logbook_no}
            hint="Logbook serial number"
          >
            <LoanFormInput
              value={formData.logbook_no || ''}
              onChange={handleChange('logbook_no')}
              error={errors.logbook_no}
              placeholder="Logbook number"
              disabled={readOnly}
            />
          </LoanFormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
          <LoanFormField
            label="Current Market Value (KES)"
            required
            error={errors.vehicle_value}
            hint="Current valuation amount"
          >
            <LoanFormCurrencyInput
              value={formData.vehicle_value || ''}
              onChange={handleChange('vehicle_value')}
              error={errors.vehicle_value}
              placeholder="800000"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Mileage (km)"
            error={errors.mileage}
          >
            <LoanFormInput
              type="number"
              value={formData.mileage || ''}
              onChange={handleChange('mileage')}
              error={errors.mileage}
              placeholder="50000"
              min="0"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Transmission"
            required
            error={errors.transmission}
          >
            <LoanFormSelect
              value={formData.transmission || ''}
              onChange={handleChange('transmission')}
              options={TRANSMISSION_OPTIONS}
              error={errors.transmission}
              placeholder="Select transmission"
              disabled={readOnly}
            />
          </LoanFormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <LoanFormField
            label="Fuel Type"
            required
            error={errors.fuel_type}
          >
            <LoanFormSelect
              value={formData.fuel_type || ''}
              onChange={handleChange('fuel_type')}
              options={FUEL_TYPE_OPTIONS}
              error={errors.fuel_type}
              placeholder="Select fuel type"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Vehicle Condition"
            required
            error={errors.vehicle_condition}
          >
            <LoanFormSelect
              value={formData.vehicle_condition || ''}
              onChange={handleChange('vehicle_condition')}
              options={VEHICLE_CONDITION_OPTIONS}
              error={errors.vehicle_condition}
              placeholder="Select condition"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Valuation Report Reference"
            required
            error={errors.valuation_ref}
            hint="From approved motor vehicle valuer"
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
            required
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
        </div>

        {/* Seller/Dealer Details (for purchase) */}
        {formData.purpose === 'VEHICLE_PURCHASE' && (
          <div className="border-t border-border pt-4 mt-4">
            <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
              <Building2 className="h-4 w-4" /> Seller / Dealer Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LoanFormField
                label="Seller/Dealer Name"
                required
                error={errors.seller_name}
              >
                <LoanFormInput
                  value={formData.seller_name || ''}
                  onChange={handleChange('seller_name')}
                  error={errors.seller_name}
                  placeholder="Individual or dealership name"
                  disabled={readOnly}
                />
              </LoanFormField>
              <LoanFormField
                label="Seller ID / Company Reg No"
                required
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
                required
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
                required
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
            </div>
          </div>
        )}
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
          >
            <LoanFormInput
              type="number"
              value={formData.years_employed || ''}
              onChange={handleChange('years_employed')}
              error={errors.years_employed}
              placeholder="3"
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
              placeholder="50000"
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
              placeholder="40000"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Other Monthly Income (KES)"
            error={errors.other_income}
            hint="Rental, side business, spouse income"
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
            hint="Rent, utilities, food, transport, existing loans"
          >
            <LoanFormCurrencyInput
              value={formData.monthly_expenses || ''}
              onChange={handleChange('monthly_expenses')}
              error={errors.monthly_expenses}
              placeholder="25000"
              disabled={readOnly}
            />
          </LoanFormField>
        </div>

        <LoanFormField
          label="Existing Loans / Credit Facilities"
          required
          error={errors.existing_debt_breakdown}
          hint="List all current loans including any vehicle loans"
        >
          <LoanFormTextarea
            value={existingLoansString}
            onChange={handleExistingLoansChange}
            error={errors.existing_debt_breakdown}
            rows={3}
            placeholder="e.g., Existing Car Loan: KES 200,000 @ KES 15,000/mo | M-Shwari: KES 15,000 | None"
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

      {/* Section 7: Insurance Requirements */}
      <LoanFormSection title="Insurance Requirements" icon={Shield} required>
        <div className="space-y-4">
          <p className="text-sm text-foreground">
            Comprehensive insurance is mandatory for the duration of the loan.
          </p>
          <LoanFormCheckboxGroup
            label="Insurance Coverage Required"
            options={INSURANCE_OPTIONS}
            value={formData.insurance_types || []}
            onChange={handleArrayChange('insurance_types')}
            required
            error={errors.insurance_types}
            disabled={readOnly}
          />
          <LoanFormField
            label="Preferred Insurance Company"
            error={errors.insurance_company}
          >
            <LoanFormSelect
              value={formData.insurance_company || ''}
              onChange={handleChange('insurance_company')}
              options={INSURANCE_COMPANY_OPTIONS}
              error={errors.insurance_company}
              placeholder="Select insurer"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Insurance Policy Number"
            error={errors.insurance_policy_no}
            hint="If already insured"
          >
            <LoanFormInput
              value={formData.insurance_policy_no || ''}
              onChange={handleChange('insurance_policy_no')}
              error={errors.insurance_policy_no}
              placeholder="Policy number"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Sum Insured (KES)"
            error={errors.sum_insured}
          >
            <LoanFormCurrencyInput
              value={formData.sum_insured || ''}
              onChange={handleChange('sum_insured')}
              error={errors.sum_insured}
              placeholder="800000"
              disabled={readOnly}
            />
          </LoanFormField>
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
function validateSecuredLoanForm(formData, product) {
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

  // Vehicle details
  if (!formData.vehicle_make) errors.vehicle_make = 'Vehicle make required'
  if (!formData.vehicle_model?.trim()) errors.vehicle_model = 'Vehicle model required'
  if (!formData.vehicle_year || Number(formData.vehicle_year) < 2000) errors.vehicle_year = 'Valid year required (2000 onwards)'
  if (!formData.vehicle_color?.trim()) errors.vehicle_color = 'Vehicle color required'
  if (!formData.vehicle_reg_no?.trim()) errors.vehicle_reg_no = 'Registration number required'
  if (!formData.chassis_no?.trim()) errors.chassis_no = 'Chassis number required'
  if (!formData.engine_no?.trim()) errors.engine_no = 'Engine number required'
  if (!formData.logbook_no?.trim()) errors.logbook_no = 'Logbook number required'
  if (!formData.vehicle_value || Number(formData.vehicle_value) <= 0) errors.vehicle_value = 'Vehicle value required'
  if (!formData.transmission) errors.transmission = 'Transmission type required'
  if (!formData.fuel_type) errors.fuel_type = 'Fuel type required'
  if (!formData.vehicle_condition) errors.vehicle_condition = 'Vehicle condition required'
  if (!formData.valuation_ref?.trim()) errors.valuation_ref = 'Valuation report reference required'
  if (!formData.valuation_date) errors.valuation_date = 'Valuation date required'

  // Seller details for purchase
  if (formData.purpose === 'VEHICLE_PURCHASE') {
    if (!formData.seller_name?.trim()) errors.seller_name = 'Seller name required'
    if (!formData.seller_id_no?.trim()) errors.seller_id_no = 'Seller ID/Reg number required'
    if (!formData.seller_phone?.trim()) errors.seller_phone = 'Seller phone required'
    if (!formData.seller_address?.trim()) errors.seller_address = 'Seller address required'
  }

  // Employment
  if (!formData.employer_name?.trim()) errors.employer_name = 'Employer name required'
  if (!formData.employer_address?.trim()) errors.employer_address = 'Employer address required'
  if (!formData.employer_phone?.trim()) errors.employer_phone = 'Employer phone required'
  if (!formData.employment_status) errors.employment_status = 'Employment type required'
  if (!formData.job_title?.trim()) errors.job_title = 'Job title required'
  if (!formData.years_employed && Number(formData.years_employed) !== 0) errors.years_employed = 'Years employed required'

  // Income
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

  // Bank
  if (!formData.bank_name) errors.bank_name = 'Bank name required'
  if (!formData.bank_branch?.trim()) errors.bank_branch = 'Branch required'
  if (!formData.bank_account?.trim()) errors.bank_account = 'Account number required'
  if (!formData.bank_account_name?.trim()) errors.bank_account_name = 'Account name required'

  // Next of kin
  if (!formData.kin_name?.trim()) errors.kin_name = 'Next of kin name required'
  if (!formData.kin_relationship) errors.kin_relationship = 'Relationship required'
  if (!formData.kin_phone?.trim()) errors.kin_phone = 'Next of kin phone required'
  if (!formData.kin_address?.trim()) errors.kin_address = 'Next of kin address required'

  // Insurance
  if (!formData.insurance_types || formData.insurance_types.length === 0) {
    errors.insurance_types = 'At least one insurance type required'
  }

  const requiredConsents = ['BUREAU_PULL', 'ACCOUNT_AGGREGATOR', 'KYC_VERIFICATION']
  const missingConsents = requiredConsents.filter(c => !formData.consents?.[c])
  if (missingConsents.length > 0) {
    errors.consents = 'All declarations must be accepted'
  }

  if (!formData.signature?.trim() && !formData.signature_image) errors.signature = 'Signature required'
  if (!formData.signature_date) errors.signature_date = 'Signature date required'

  return errors
}