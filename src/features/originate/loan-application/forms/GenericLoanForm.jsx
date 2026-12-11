// Generic Loan Form — digitized from Loan-Application-form-2023-edited.pdf
// Used for: KPS unsecured personal loans (Jumbo, Premier, Mega, Super, Refinancing,
// Muslim Normal, Normal, Emergency, Muslim Emergency, School Fees, Bima)
// Now using FormComponents and form-styles.css for consistent styling
// Updated to use wizard field names (matching backend API contract)

import { useMemo } from 'react'
import { AlertCircle, CheckCircle, FileText, Home, User, CreditCard, Calendar, Building2, Mail, Phone, DollarSign, Briefcase } from 'lucide-react'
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

export function GenericLoanForm({ formData, updateField, product, readOnly = false }) {
  const { themeClass } = useFormTheme(product)
  const errors = useMemo(
    () => validateGenericLoanForm(formData, product),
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
      productName={product?.name || 'KPS Unsecured Loan'}
      title="Application for Loan and Agreement Form"
      reference="KNPS/F07A Rev. 2023"
      downloadFileName="kps-loan-application"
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
              placeholder="50000"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Loan Term (Months)"
            required
            error={errors.loan_term}
            hint="Repayment period in months"
          >
            <LoanFormInput
              type="number"
              value={formData.loan_term || ''}
              onChange={handleChange('loan_term')}
              error={errors.loan_term}
              placeholder="12"
              min="1"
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
              options={PURPOSES}
              error={errors.purpose}
              placeholder="Select purpose"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Payslip Password"
            required
            error={errors.payslip_password}
            hint="Password for online payslip verification"
          >
            <LoanFormInput
              type="password"
              value={formData.payslip_password || ''}
              onChange={handleChange('payslip_password')}
              error={errors.payslip_password}
              placeholder="Payslip password"
              disabled={readOnly}
            />
          </LoanFormField>
        </div>
      </LoanFormSection>

      {/* Section 2: Employment Details */}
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
            label="Payroll Number"
            required
            error={errors.payroll_number}
            hint="KPS SACCO payroll number"
          >
            <LoanFormInput
              value={formData.payroll_number || ''}
              onChange={handleChange('payroll_number')}
              error={errors.payroll_number}
              placeholder="e.g., KPS/12345"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="County / Formation"
            required
            error={errors.county_formation}
          >
            <LoanFormInput
              value={formData.county_formation || ''}
              onChange={handleChange('county_formation')}
              error={errors.county_formation}
              placeholder="e.g., Nairobi"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Sub-County"
            required
            error={errors.sub_county}
          >
            <LoanFormInput
              value={formData.sub_county || ''}
              onChange={handleChange('sub_county')}
              error={errors.sub_county}
              placeholder="e.g., Westlands"
              disabled={readOnly}
            />
          </LoanFormField>
          <LoanFormField
            label="Station"
            required
            error={errors.station}
          >
            <LoanFormInput
              value={formData.station || ''}
              onChange={handleChange('station')}
              error={errors.station}
              placeholder="e.g., Central Police Station"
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
              options={EMPLOYMENT_STATUSES}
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
            hint="Enter years and months (e.g., 3.5 for 3 years 6 months)"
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

      {/* Section 3: Income Details */}
      <LoanFormSection title="Monthly Income & Expenses" icon={DollarSign} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <LoanFormField
            label="Monthly Income (KES)"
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
            hint="After deductions (tax, NSSF, NHIF, etc.)"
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
            hint="Rental, side business, spouse income, etc."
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
            hint="Rent, utilities, food, transport, existing loan repayments"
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

        {/* Existing Loans */}
        <LoanFormField
          label="Existing Loans / Credit Facilities"
          required
          error={errors.existing_debt_breakdown}
          hint="List all current loans (bank, SACCO, mobile loans, hire purchase)"
        >
          <LoanFormTextarea
            value={existingLoansString}
            onChange={handleExistingLoansChange}
            error={errors.existing_debt_breakdown}
            rows={3}
            placeholder="e.g., M-Shwari: KES 15,000 | Bank Loan: KES 200,000 | None"
            disabled={readOnly}
          />
        </LoanFormField>
      </LoanFormSection>

      {/* Mode of Repayment */}
      <LoanFormSection title="Mode of Loan Repayment" icon={Phone} required>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <LoanFormRadioGroup
            label="Repayment Mode"
            options={[
              { value: 'CHECK_OFF', label: 'Check off' },
              { value: 'STANDING_ORDER', label: 'Standing order' },
              { value: 'CASH_MPESA', label: 'Cash/Mpesa' },
            ]}
            value={formData.repayment_mode || ''}
            onChange={handleChange('repayment_mode')}
            error={errors.repayment_mode}
            required
            disabled={readOnly}
          />
        </div>
      </LoanFormSection>

      {/* Section 4: Bank Account Details */}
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

      {/* Section 5: Next of Kin */}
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
        </div>
      </LoanFormSection>

      {/* Section 6: Declarations */}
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

      {/* Section 7: Signature */}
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
function validateGenericLoanForm(formData, product) {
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

  if (!formData.payslip_password?.trim()) errors.payslip_password = 'Payslip password required'

  if (!formData.employer_name?.trim()) errors.employer_name = 'Employer name required'
  if (!formData.employer_address?.trim()) errors.employer_address = 'Employer address required'
  if (!formData.employer_phone?.trim()) errors.employer_phone = 'Employer phone required'
  if (!formData.payroll_number?.trim()) errors.payroll_number = 'Payroll number required'
  if (!formData.county_formation?.trim()) errors.county_formation = 'County / Formation required'
  if (!formData.sub_county?.trim()) errors.sub_county = 'Sub-County required'
  if (!formData.station?.trim()) errors.station = 'Station required'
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
  if (!formData.other_income?.trim()) errors.other_income = 'Other income required'
  const existingLoansStr = formatExistingLoans(formData.existing_debt_breakdown)
  if (!existingLoansStr.trim()) errors.existing_debt_breakdown = 'Existing loans declaration required (write "None" if applicable)'

  if (!formData.repayment_mode) errors.repayment_mode = 'Repayment mode required'

  if (!formData.bank_name) errors.bank_name = 'Bank name required'
  if (!formData.bank_branch?.trim()) errors.bank_branch = 'Branch required'
  if (!formData.bank_account?.trim()) errors.bank_account = 'Account number required'
  if (!formData.bank_account_name?.trim()) errors.bank_account_name = 'Account name required'

  if (!formData.kin_name?.trim()) errors.kin_name = 'Next of kin name required'
  if (!formData.kin_relationship) errors.kin_relationship = 'Relationship required'
  if (!formData.kin_phone?.trim()) errors.kin_phone = 'Next of kin phone required'
  if (!formData.kin_address?.trim()) errors.kin_address = 'Next of kin address required'

  const requiredConsents = ['BUREAU_PULL', 'ACCOUNT_AGGREGATOR', 'KYC_VERIFICATION']
  const missingConsents = requiredConsents.filter(c => !formData.consents?.[c])
  if (missingConsents.length > 0) {
    errors.consents = 'All declarations must be accepted'
  }

  if (!formData.signature?.trim() && !formData.signature_image) errors.signature = 'Signature required'
  if (!formData.signature_date) errors.signature_date = 'Signature date required'

  return errors
}