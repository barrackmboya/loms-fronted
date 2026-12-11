// WEZESHA Revised Form — digitized from WEZESHA-Application-form-revised-Jan-2026.pdf
// Used for: WEZESHA Revised, Digital Loan (wezasha-revised, digital-loan)
// Updated to use wizard field names (matching backend API contract)

import { useMemo } from 'react'
import { AlertCircle, CheckCircle, FileText, Home, User, CreditCard, Calendar, Building2, Mail, Phone, DollarSign, Briefcase, Users, Shield } from 'lucide-react'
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
import { LoanForm, SignaturePad } from './FormComponents'

const sectionStyle = 'grid gap-3'
const fieldLabel = 'block text-[10.5px] font-bold uppercase tracking-[0.035em] text-[#16357c] mb-1'
const inputClass = 'w-full min-h-8 px-0.5 py-1.5 text-[13px] bg-transparent border-0 border-b border-slate-400 rounded-none focus:outline-none focus:border-[#16357c] focus:ring-0 disabled:bg-slate-100 disabled:cursor-not-allowed'
const selectClass = `${inputClass} pr-6`

function Section({ title, icon: Icon, children, required = false }) {
  return (
    <section className="mb-4" data-pdf-block>
      <div className="flex items-center gap-2 mb-2.5 pb-1 border-b-2 border-[#16357c]">
        {Icon && <Icon className="h-4 w-4 text-[#16357c]" aria-hidden="true" />}
        <h2 className="text-[12.5px] font-bold uppercase tracking-[0.045em] text-[#16357c]">
          {title}
          {required && <span className="ml-1 text-[10px] font-semibold normal-case tracking-normal text-[#b42318]">(Required)</span>}
        </h2>
      </div>
      <div className={sectionStyle}>{children}</div>
    </section>
  )
}

function Field({ label, required, children, error, hint }) {
  return (
    <div className="relative">
      {label ? (
        <label className={fieldLabel}>
          {label} {required && <span className="text-destructive">*</span>}
        </label>
      ) : null}
      {children}
      {error && <p className="mt-1 text-xs text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />{error}</p>}
      {hint && !error && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

function Input({ value, onChange, error, type = 'text', placeholder, disabled, ...props }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      className={`${inputClass} ${error ? 'border-destructive/50 focus:ring-destructive/20' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      placeholder={placeholder}
      disabled={disabled}
      {...props}
    />
  )
}

function Select({ value, onChange, options, error, placeholder, disabled, ...props }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className={`${selectClass} ${error ? 'border-destructive/50 focus:ring-destructive/20' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      disabled={disabled}
      {...props}
    >
      <option value="">{placeholder || 'Select...'}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  )
}

function Textarea({ value, onChange, error, rows = 3, placeholder, disabled, ...props }) {
  return (
    <textarea
      value={value}
      onChange={onChange}
      className={`${inputClass} ${error ? 'border-destructive/50 focus:ring-destructive/20' : ''} resize-y ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      rows={rows}
      placeholder={placeholder}
      disabled={disabled}
      {...props}
    />
  )
}

function CheckboxGroup({ label, options, value, onChange, required, error, disabled }) {
  const handleChange = (optValue) => {
    if (disabled) return
    const newValue = value.includes(optValue)
      ? value.filter((v) => v !== optValue)
      : [...value, optValue]
    onChange(newValue)
  }
  return (
    <Field label={label} required={required} error={error}>
      <div className="flex flex-wrap gap-4">
        {options.map((opt) => (
          <label key={opt.value} className={`flex items-center gap-2 ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
            <input
              type="checkbox"
              value={opt.value}
              checked={value.includes(opt.value)}
              onChange={() => handleChange(opt.value)}
              className="h-4 w-4 rounded border-border text-[#16357c] focus:ring-2 focus:ring-[#16357c]/20"
              disabled={disabled}
            />
            <span className="text-sm text-foreground">{opt.label}</span>
          </label>
        ))}
      </div>
    </Field>
  )
}

function RadioGroup({ label, options, value, onChange, required, error, inline = true, disabled }) {
  return (
    <Field label={label} required={required} error={error}>
      <div className={inline ? 'flex flex-wrap gap-6' : 'space-y-2'}>
        {options.map((opt) => (
          <label key={opt.value} className={`flex items-center gap-2 ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
            <input
              type="radio"
              value={opt.value}
              checked={value === opt.value}
              onChange={() => !disabled && onChange(opt.value)}
              className="h-4 w-4 border-border text-[#16357c] focus:ring-2 focus:ring-[#16357c]/20"
              disabled={disabled}
            />
            <span className="text-sm text-foreground">{opt.label}</span>
          </label>
        ))}
      </div>
    </Field>
  )
}

function CurrencyInput({ value, onChange, error, placeholder = '0.00', disabled }) {
  const handleChange = (e) => {
    if (disabled) return
    const val = e.target.value.replace(/[^0-9.]/g, '')
    onChange(val)
  }
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">KES</span>
      <input
        type="number"
        value={value}
        onChange={handleChange}
        className={`${inputClass} pl-8 ${error ? 'border-destructive/50 focus:ring-destructive/20' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        placeholder={placeholder}
        step="1000"
        min="0"
        disabled={disabled}
      />
    </div>
  )
}

export function WezashaRevisedForm({ formData, updateField, product, readOnly = false }) {
  const errors = useMemo(
    () => validateWezashaRevisedForm(formData, product),
    [formData, product],
  )

  // Handle employment_type <-> employment_status mapping (for employed branch)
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
      title="WEZESHA Loan Application and Agreement Form"
      subtitle={product?.name || 'WEZESHA Revised / Digital Loan — individual member loan with group backing'}
      reference="KNPS/F07B Rev. 2020"
      downloadFileName="wezesha-individual-loan-application"
    >
      {/* Section 1: Personal Information */}
      <Section title="Personal Information" icon={User} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="Full Name"
            required
            error={errors.full_name}
          >
            <Input
              value={formData.full_name || ''}
              onChange={handleChange('full_name')}
              error={errors.full_name}
              placeholder="John Michael Doe"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="National ID Number"
            required
            error={errors.id_number}
          >
            <Input
              value={formData.id_number || ''}
              onChange={handleChange('id_number')}
              error={errors.id_number}
              placeholder="12345678"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="KRA PIN"
            required
            error={errors.kra_pin}
          >
            <Input
              value={formData.kra_pin || ''}
              onChange={handleChange('kra_pin')}
              error={errors.kra_pin}
              placeholder="A001234567B"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Date of Birth"
            required
            error={errors.date_of_birth}
          >
            <Input
              type="date"
              value={formData.date_of_birth || ''}
              onChange={handleChange('date_of_birth')}
              error={errors.date_of_birth}
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Gender"
            required
            error={errors.gender}
          >
            <Select
              value={formData.gender || ''}
              onChange={handleChange('gender')}
              options={[
                { value: 'MALE', label: 'Male' },
                { value: 'FEMALE', label: 'Female' },
              ]}
              error={errors.gender}
              placeholder="Select gender"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Marital Status"
            required
            error={errors.marital_status}
          >
            <Select
              value={formData.marital_status || ''}
              onChange={handleChange('marital_status')}
              options={[
                { value: 'SINGLE', label: 'Single' },
                { value: 'MARRIED', label: 'Married' },
                { value: 'DIVORCED', label: 'Divorced' },
                { value: 'WIDOWED', label: 'Widowed' },
              ]}
              error={errors.marital_status}
              placeholder="Select status"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Phone Number"
            required
            error={errors.phone}
          >
            <Input
              type="tel"
              value={formData.phone || ''}
              onChange={handleChange('phone')}
              error={errors.phone}
              placeholder="0712345678"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Email Address"
            required
            error={errors.email}
          >
            <Input
              type="email"
              value={formData.email || ''}
              onChange={handleChange('email')}
              error={errors.email}
              placeholder="john@example.com"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Physical Address"
            required
            error={errors.physical_address}
          >
            <Textarea
              value={formData.physical_address || ''}
              onChange={handleChange('physical_address')}
              error={errors.physical_address}
              rows={2}
              placeholder="Current residential address"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Postal Address"
            error={errors.postal_address}
          >
            <Input
              value={formData.postal_address || ''}
              onChange={handleChange('postal_address')}
              error={errors.postal_address}
              placeholder="P.O. Box 12345 - 00100 Nairobi"
              disabled={readOnly}
            />
          </Field>
        </div>
      </Section>

      {/* Section 2: Membership Details */}
      <Section title="SACCO Membership Details" icon={Users} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="Membership Number"
            required
            error={errors.membership_number}
          >
            <Input
              value={formData.membership_number || ''}
              onChange={handleChange('membership_number')}
              error={errors.membership_number}
              placeholder="MEM123456"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Date Joined SACCO"
            required
            error={errors.date_joined}
          >
            <Input
              type="date"
              value={formData.date_joined || ''}
              onChange={handleChange('date_joined')}
              error={errors.date_joined}
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Member Status"
            required
            error={errors.member_status}
          >
            <Select
              value={formData.member_status || ''}
              onChange={handleChange('member_status')}
              options={[
                { value: 'ACTIVE', label: 'Active' },
                { value: 'DORMANT', label: 'Dormant' },
                { value: 'SUSPENDED', label: 'Suspended' },
              ]}
              error={errors.member_status}
              placeholder="Select status"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Total Shares (KES)"
            required
            error={errors.total_shares}
            hint="Your share capital in the SACCO"
          >
            <CurrencyInput
              value={formData.total_shares || ''}
              onChange={handleChange('total_shares')}
              error={errors.total_shares}
              placeholder="50000"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Monthly Share Contribution (KES)"
            required
            error={errors.monthly_contribution}
          >
            <CurrencyInput
              value={formData.monthly_contribution || ''}
              onChange={handleChange('monthly_contribution')}
              error={errors.monthly_contribution}
              placeholder="2000"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Total Savings/Deposits (KES)"
            required
            error={errors.total_savings}
          >
            <CurrencyInput
              value={formData.total_savings || ''}
              onChange={handleChange('total_savings')}
              error={errors.total_savings}
              placeholder="100000"
              disabled={readOnly}
            />
          </Field>
        </div>
      </Section>

      {/* Section 3: Employment / Business Details */}
      <Section title="Employment / Business Details" icon={Briefcase} required>
        <RadioGroup
          label="Income Source"
          options={[
            { value: 'EMPLOYED', label: 'Employed' },
            { value: 'SELF_EMPLOYED', label: 'Self-Employed / Business' },
            { value: 'FARMER', label: 'Farmer' },
            { value: 'PENSIONER', label: 'Pensioner' },
            { value: 'OTHER', label: 'Other' },
          ]}
          value={formData.income_source || 'EMPLOYED'}
          onChange={handleChange('income_source')}
          required
          error={errors.income_source}
          inline
          disabled={readOnly}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          {formData.income_source === 'EMPLOYED' && (
            <>
              <Field
                label="Employer Name"
                required
                error={errors.employer_name}
              >
                <Input
                  value={formData.employer_name || ''}
                  onChange={handleChange('employer_name')}
                  error={errors.employer_name}
                  placeholder="Company name"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Employer Phone"
                required
                error={errors.employer_phone}
              >
                <Input
                  type="tel"
                  value={formData.employer_phone || ''}
                  onChange={handleChange('employer_phone')}
                  error={errors.employer_phone}
                  placeholder="0700000000"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Employer Address"
                required
                error={errors.employer_address}
              >
                <Textarea
                  value={formData.employer_address || ''}
                  onChange={handleChange('employer_address')}
                  error={errors.employer_address}
                  rows={2}
                  placeholder="Physical address"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Job Title"
                required
                error={errors.job_title}
              >
                <Input
                  value={formData.job_title || ''}
                  onChange={handleChange('job_title')}
                  error={errors.job_title}
                  placeholder="e.g., Accountant"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Employment Type"
                required
                error={errors.employment_status}
              >
                <Select
                  value={employmentType}
                  onChange={handleEmploymentTypeChange}
                  options={[
                    { value: 'PERMANENT', label: 'Permanent' },
                    { value: 'CONTRACT', label: 'Contract' },
                    { value: 'CASUAL', label: 'Casual' },
                  ]}
                  error={errors.employment_status}
                  placeholder="Select type"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Years Employed"
                required
                error={errors.years_employed}
              >
                <Input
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
              </Field>
            </>
          )}

          {formData.income_source === 'SELF_EMPLOYED' && (
            <>
              <Field
                label="Business Name"
                required
                error={errors.business_name}
              >
                <Input
                  value={formData.business_name || ''}
                  onChange={handleChange('business_name')}
                  error={errors.business_name}
                  placeholder="Business name"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Business Registration No."
                error={errors.business_reg_no}
              >
                <Input
                  value={formData.business_reg_no || ''}
                  onChange={handleChange('business_reg_no')}
                  error={errors.business_reg_no}
                  placeholder="e.g., PVT-XXXXXX"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Business Type"
                required
                error={errors.business_type}
              >
                <Select
                  value={formData.business_type || ''}
                  onChange={handleChange('business_type')}
                  options={[
                    { value: 'RETAIL', label: 'Retail / Shop' },
                    { value: 'WHOLESALE', label: 'Wholesale' },
                    { value: 'SERVICES', label: 'Services' },
                    { value: 'MANUFACTURING', label: 'Manufacturing' },
                    { value: 'AGRICULTURE', label: 'Agriculture' },
                    { value: 'TRANSPORT', label: 'Transport' },
                    { value: 'OTHER', label: 'Other' },
                  ]}
                  error={errors.business_type}
                  placeholder="Select business type"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Business Location"
                required
                error={errors.business_location}
              >
                <Input
                  value={formData.business_location || ''}
                  onChange={handleChange('business_location')}
                  error={errors.business_location}
                  placeholder="e.g., Nairobi CBD, Tom Mboya Street"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Years in Business"
                required
                error={errors.years_in_business}
              >
                <Input
                  type="number"
                  value={formData.years_in_business || ''}
                  onChange={handleChange('years_in_business')}
                  error={errors.years_in_business}
                  placeholder="5"
                  min="0"
                  max="50"
                  step="0.5"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Business Phone"
                error={errors.business_phone}
              >
                <Input
                  type="tel"
                  value={formData.business_phone || ''}
                  onChange={handleChange('business_phone')}
                  error={errors.business_phone}
                  placeholder="0700000000"
                  disabled={readOnly}
                />
              </Field>
            </>
          )}

          {formData.income_source === 'FARMER' && (
            <>
              <Field
                label="Farm Location"
                required
                error={errors.farm_location}
              >
                <Input
                  value={formData.farm_location || ''}
                  onChange={handleChange('farm_location')}
                  error={errors.farm_location}
                  placeholder="County, Sub-county, Village"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Farm Size (Acres)"
                required
                error={errors.farm_size}
              >
                <Input
                  type="number"
                  value={formData.farm_size || ''}
                  onChange={handleChange('farm_size')}
                  error={errors.farm_size}
                  placeholder="2.5"
                  min="0"
                  step="0.1"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Main Crop / Activity"
                required
                error={errors.main_crop}
              >
                <Select
                  value={formData.main_crop || ''}
                  onChange={handleChange('main_crop')}
                  options={[
                    { value: 'MAIZE', label: 'Maize' },
                    { value: 'TEA', label: 'Tea' },
                    { value: 'COFFEE', label: 'Coffee' },
                    { value: 'DAIRY', label: 'Dairy' },
                    { value: 'HORTICULTURE', label: 'Horticulture' },
                    { value: 'MIXED', label: 'Mixed Farming' },
                    { value: 'OTHER', label: 'Other' },
                  ]}
                  error={errors.main_crop}
                  placeholder="Select main crop"
                  disabled={readOnly}
                />
              </Field>
              <Field
                label="Years Farming"
                required
                error={errors.years_farming}
              >
                <Input
                  type="number"
                  value={formData.years_farming || ''}
                  onChange={handleChange('years_farming')}
                  error={errors.years_farming}
                  placeholder="10"
                  min="0"
                  max="50"
                  disabled={readOnly}
                />
              </Field>
            </>
          )}
        </div>
      </Section>

      {/* Section 4: Loan Request */}
      <Section title="Loan Request" icon={CreditCard} required>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field
            label="Loan Amount (KES)"
            required
            error={errors.amount_requested}
            hint="Max 3x total savings/shares"
          >
            <CurrencyInput
              value={formData.amount_requested || ''}
              onChange={handleChange('amount_requested')}
              error={errors.amount_requested}
              placeholder="300000"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Loan Term (Months)"
            required
            error={errors.loan_term}
            hint="6–36 months"
          >
            <Input
              type="number"
              value={formData.loan_term || ''}
              onChange={handleChange('loan_term')}
              error={errors.loan_term}
              placeholder="24"
              min="6"
              max="60"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Loan Purpose"
            required
            error={errors.purpose}
          >
            <Select
              value={formData.purpose || ''}
              onChange={handleChange('purpose')}
              options={[
                { value: 'BUSINESS_EXPANSION', label: 'Business Expansion' },
                { value: 'WORKING_CAPITAL', label: 'Working Capital' },
                { value: 'ASSET_PURCHASE', label: 'Asset Purchase' },
                { value: 'FARM_INPUTS', label: 'Farm Inputs' },
                { value: 'EDUCATION', label: 'Education' },
                { value: 'MEDICAL', label: 'Medical' },
                { value: 'HOME_IMPROVEMENT', label: 'Home Improvement' },
                { value: 'EMERGENCY', label: 'Emergency' },
                { value: 'DEBT_CONSOLIDATION', label: 'Debt Consolidation' },
                { value: 'OTHER', label: 'Other' },
              ]}
              error={errors.purpose}
              placeholder="Select purpose"
              disabled={readOnly}
            />
          </Field>
        </div>

        <Field
          label="Purpose Description"
          required
          error={errors.purpose_description}
        >
          <Textarea
            value={formData.purpose_description || ''}
            onChange={handleChange('purpose_description')}
            error={errors.purpose_description}
            rows={3}
            placeholder="Detailed description of how funds will be used..."
            disabled={readOnly}
          />
        </Field>
      </Section>

      {/* Section 5: Income & Expenses */}
      <Section title="Monthly Income & Expenses" icon={DollarSign} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="Gross Monthly Income (KES)"
            required
            error={errors.monthly_income}
          >
            <CurrencyInput
              value={formData.monthly_income || ''}
              onChange={handleChange('monthly_income')}
              error={errors.monthly_income}
              placeholder="50000"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Net Monthly Income (KES)"
            required
            error={errors.net_monthly_income}
          >
            <CurrencyInput
              value={formData.net_monthly_income || ''}
              onChange={handleChange('net_monthly_income')}
              error={errors.net_monthly_income}
              placeholder="40000"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Spouse Income (KES)"
            error={errors.spouse_income}
          >
            <CurrencyInput
              value={formData.spouse_income || ''}
              onChange={handleChange('spouse_income')}
              error={errors.spouse_income}
              placeholder="0"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Other Income (KES)"
            error={errors.other_income}
          >
            <CurrencyInput
              value={formData.other_income || ''}
              onChange={handleChange('other_income')}
              error={errors.other_income}
              placeholder="0"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Total Monthly Expenses (KES)"
            required
            error={errors.monthly_expenses}
            hint="Rent, food, transport, school fees, existing loans"
          >
            <CurrencyInput
              value={formData.monthly_expenses || ''}
              onChange={handleChange('monthly_expenses')}
              error={errors.monthly_expenses}
              placeholder="25000"
              disabled={readOnly}
            />
          </Field>
        </div>

        <Field
          label="Existing Loans / Credit Facilities"
          required
          error={errors.existing_debt_breakdown}
          hint="List all: SACCO loans, bank loans, mobile loans, hire purchase"
        >
          <Textarea
            value={existingLoansString}
            onChange={handleExistingLoansChange}
            error={errors.existing_debt_breakdown}
            rows={3}
            placeholder="e.g., SACCO: KES 100,000 @ 5,000/mo | M-Shwari: KES 15,000 | None"
            disabled={readOnly}
          />
        </Field>
      </Section>

      {/* Section 6: Bank Account */}
      <Section title="Bank Account for Disbursement" icon={Building2} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="Bank Name"
            required
            error={errors.bank_name}
          >
            <Select
              value={formData.bank_name || ''}
              onChange={handleChange('bank_name')}
              options={[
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
              ]}
              error={errors.bank_name}
              placeholder="Select bank"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Branch"
            required
            error={errors.bank_branch}
          >
            <Input
              value={formData.bank_branch || ''}
              onChange={handleChange('bank_branch')}
              error={errors.bank_branch}
              placeholder="e.g., Nairobi Main"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Account Number"
            required
            error={errors.bank_account}
          >
            <Input
              value={formData.bank_account || ''}
              onChange={handleChange('bank_account')}
              error={errors.bank_account}
              placeholder="1234567890"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Account Name"
            required
            error={errors.bank_account_name}
            hint="Must match applicant name"
          >
            <Input
              value={formData.bank_account_name || ''}
              onChange={handleChange('bank_account_name')}
              error={errors.bank_account_name}
              placeholder="John Doe"
              disabled={readOnly}
            />
          </Field>
        </div>
      </Section>

      {/* Section 7: Next of Kin */}
      <Section title="Next of Kin" icon={User} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="Full Name"
            required
            error={errors.kin_name}
          >
            <Input
              value={formData.kin_name || ''}
              onChange={handleChange('kin_name')}
              error={errors.kin_name}
              placeholder="Jane Doe"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Relationship"
            required
            error={errors.kin_relationship}
          >
            <Select
              value={formData.kin_relationship || ''}
              onChange={handleChange('kin_relationship')}
              options={[
                { value: 'SPOUSE', label: 'Spouse' },
                { value: 'PARENT', label: 'Parent' },
                { value: 'SIBLING', label: 'Sibling' },
                { value: 'CHILD', label: 'Child' },
                { value: 'RELATIVE', label: 'Other Relative' },
                { value: 'FRIEND', label: 'Friend' },
              ]}
              error={errors.kin_relationship}
              placeholder="Select relationship"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Phone Number"
            required
            error={errors.kin_phone}
          >
            <Input
              type="tel"
              value={formData.kin_phone || ''}
              onChange={handleChange('kin_phone')}
              error={errors.kin_phone}
              placeholder="0712345678"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Physical Address"
            required
            error={errors.kin_address}
          >
            <Textarea
              value={formData.kin_address || ''}
              onChange={handleChange('kin_address')}
              error={errors.kin_address}
              rows={2}
              placeholder="Physical address"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="ID Number"
            error={errors.kin_id_no}
          >
            <Input
              value={formData.kin_id_no || ''}
              onChange={handleChange('kin_id_no')}
              error={errors.kin_id_no}
              placeholder="12345678"
              disabled={readOnly}
            />
          </Field>
        </div>
      </Section>

      {/* Section 8: Guarantors (WEZESHA requires group member guarantors) */}
      <Section title="Guarantors (Fellow Group Members)" icon={Shield} required>
        <p className="text-sm text-muted-foreground mb-4">
          WEZESHA loans require 2–3 guarantors who are active SACCO members in the same group.
          Guarantors will be contacted for approval via OTP.
        </p>
        <div className="space-y-3">
          {(formData.guarantor_details || []).map((g, idx) => (
            <div key={g.id || idx} className="border border-border rounded-lg p-4 bg-background/50 space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="font-medium text-foreground">Guarantor {idx + 1}</h5>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      const guarantors = [...(formData.guarantor_details || [])]
                      guarantors.splice(idx, 1)
                      updateField('guarantor_details', guarantors)
                    }}
                    className="text-destructive hover:text-destructive/80 text-sm"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Field label="Full Name" required>
                  <Input
                    value={g.full_name || ''}
                    onChange={(e) => {
                      if (readOnly) return
                      const guarantors = [...(formData.guarantor_details || [])]
                      guarantors[idx] = { ...g, full_name: e.target.value }
                      updateField('guarantor_details', guarantors)
                    }}
                    placeholder="John Doe"
                    disabled={readOnly}
                  />
                </Field>
                <Field label="Membership Number" required>
                  <Input
                    value={g.membership_number || ''}
                    onChange={(e) => {
                      if (readOnly) return
                      const guarantors = [...(formData.guarantor_details || [])]
                      guarantors[idx] = { ...g, membership_number: e.target.value }
                      updateField('guarantor_details', guarantors)
                    }}
                    placeholder="MEM123456"
                    disabled={readOnly}
                  />
                </Field>
                <Field label="Phone Number" required>
                  <Input
                    type="tel"
                    value={g.phone || ''}
                    onChange={(e) => {
                      if (readOnly) return
                      const guarantors = [...(formData.guarantor_details || [])]
                      guarantors[idx] = { ...g, phone: e.target.value }
                      updateField('guarantor_details', guarantors)
                    }}
                    placeholder="0712345678"
                    disabled={readOnly}
                  />
                </Field>
                <Field label="ID Number" required>
                  <Input
                    value={g.id_number || ''}
                    onChange={(e) => {
                      if (readOnly) return
                      const guarantors = [...(formData.guarantor_details || [])]
                      guarantors[idx] = { ...g, id_number: e.target.value }
                      updateField('guarantor_details', guarantors)
                    }}
                    placeholder="12345678"
                    disabled={readOnly}
                  />
                </Field>
                <Field label="Shares Held (KES)" required>
                  <CurrencyInput
                    value={g.shares_held || ''}
                    onChange={(e) => {
                      if (readOnly) return
                      const guarantors = [...(formData.guarantor_details || [])]
                      guarantors[idx] = { ...g, shares_held: e.target.value }
                      updateField('guarantor_details', guarantors)
                    }}
                    placeholder="50000"
                    disabled={readOnly}
                  />
                </Field>
                <Field label="Relationship to Applicant" required>
                  <Select
                    value={g.relationship || ''}
                    onChange={(e) => {
                      if (readOnly) return
                      const guarantors = [...(formData.guarantor_details || [])]
                      guarantors[idx] = { ...g, relationship: e.target.value }
                      updateField('guarantor_details', guarantors)
                    }}
                    options={[
                      { value: 'GROUP_MEMBER', label: 'Group Member' },
                      { value: 'RELATIVE', label: 'Relative' },
                      { value: 'FRIEND', label: 'Friend' },
                      { value: 'COLLEAGUE', label: 'Colleague' },
                    ]}
                    placeholder="Select relationship"
                    disabled={readOnly}
                  />
                </Field>
              </div>
            </div>
          ))}
          {!readOnly && (
            <button
              type="button"
              onClick={() => {
                const guarantors = [...(formData.guarantor_details || []), {
                  id: `guar_${Date.now()}`,
                  full_name: '',
                  membership_number: '',
                  phone: '',
                  id_number: '',
                  shares_held: '',
                  relationship: 'GROUP_MEMBER',
                }]
                updateField('guarantor_details', guarantors)
              }}
              disabled={(formData.guarantor_details || []).length >= 3}
              className="loan-form__add-row-btn text-sm"
            >
              + Add Guarantor ({(formData.guarantor_details || []).length}/3)
            </button>
          )}
        </div>
      </Section>

      {/* Section 9: Security / Collateral */}
      <Section title="Security / Collateral" icon={Shield} required>
        <RadioGroup
          label="Type of Security"
          options={[
            { value: 'SHARES_GUARANTORS', label: 'Shares + Guarantors (Standard WEZESHA)' },
            { value: 'SHARES_ONLY', label: 'Shares Only (Up to 80% of shares value)' },
            { value: 'SHARES_GUARANTORS_ASSETS', label: 'Shares + Guarantors + Additional Assets' },
          ]}
          value={formData.security_type || 'SHARES_GUARANTORS'}
          onChange={handleChange('security_type')}
          required
          error={errors.security_type}
          inline={false}
          disabled={readOnly}
        />
        <Field
          label="Additional Collateral Details"
          error={errors.additional_collateral}
        >
          <Textarea
            value={formData.additional_collateral || ''}
            onChange={handleChange('additional_collateral')}
            error={errors.additional_collateral}
            rows={2}
            placeholder="If offering assets beyond shares, describe here..."
            disabled={readOnly}
          />
        </Field>
      </Section>

      {/* Section 10: Declarations */}
      <Section title="Declarations & Consent" icon={CheckCircle} required>
        <div className="space-y-3">
          <p className="text-sm text-foreground">
            I declare that:
          </p>
          <CheckboxGroup
            label=""
            options={CONSENTS.map(c => ({ value: c.key, label: c.label }))}
            value={declarations}
            onChange={handleDeclarationsChange}
            required
            error={errors.consents}
            disabled={readOnly}
          />
        </div>
      </Section>

      {/* Section 11: Signature */}
      <Section title="Applicant Signature" icon={FileText} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="Applicant Signature"
            required
            error={errors.signature}
            hint="Type your full name as signature"
          >
            <Input
              value={formData.signature || ''}
              onChange={handleChange('signature')}
              error={errors.signature}
              placeholder="John Michael Doe"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Date"
            required
            error={errors.signature_date}
          >
            <Input
              type="date"
              value={formData.signature_date || ''}
              onChange={handleChange('signature_date')}
              error={errors.signature_date}
              disabled={readOnly}
            />
          </Field>
        </div>
        <SignaturePad
          value={formData.signature_image || ''}
          onChange={(value) => updateField?.('signature_image', value)}
          disabled={readOnly}
        />
        <p className="text-xs text-muted-foreground mt-2">
          Type your name and date, or draw your signature above. Either form of electronic signature is valid.
        </p>
      </Section>
    </LoanForm>
  )
}

// Validation
function validateWezashaRevisedForm(formData, product) {
  const errors = {}

  if (!formData.full_name?.trim()) errors.full_name = 'Full name required'
  if (!formData.id_number?.trim()) errors.id_number = 'National ID required'
  if (!formData.kra_pin?.trim()) errors.kra_pin = 'KRA PIN required'
  if (!formData.date_of_birth) errors.date_of_birth = 'Date of birth required'
  if (!formData.gender) errors.gender = 'Gender required'
  if (!formData.marital_status) errors.marital_status = 'Marital status required'
  if (!formData.phone?.trim()) errors.phone = 'Phone number required'
  if (!formData.email?.trim()) errors.email = 'Email required'
  if (!formData.physical_address?.trim()) errors.physical_address = 'Physical address required'

  if (!formData.membership_number?.trim()) errors.membership_number = 'Membership number required'
  if (!formData.date_joined) errors.date_joined = 'Date joined required'
  if (!formData.member_status) errors.member_status = 'Member status required'
  if (!formData.total_shares && Number(formData.total_shares) !== 0) errors.total_shares = 'Total shares required'
  if (!formData.monthly_contribution && Number(formData.monthly_contribution) !== 0) errors.monthly_contribution = 'Monthly contribution required'
  if (!formData.total_savings && Number(formData.total_savings) !== 0) errors.total_savings = 'Total savings required'

  if (!formData.income_source) errors.income_source = 'Income source required'

  if (formData.income_source === 'EMPLOYED') {
    if (!formData.employer_name?.trim()) errors.employer_name = 'Employer name required'
    if (!formData.employer_phone?.trim()) errors.employer_phone = 'Employer phone required'
    if (!formData.employer_address?.trim()) errors.employer_address = 'Employer address required'
    if (!formData.job_title?.trim()) errors.job_title = 'Job title required'
    if (!formData.employment_status) errors.employment_status = 'Employment type required'
    if (!formData.years_employed && Number(formData.years_employed) !== 0) errors.years_employed = 'Years employed required'
  }

  if (formData.income_source === 'SELF_EMPLOYED') {
    if (!formData.business_name?.trim()) errors.business_name = 'Business name required'
    if (!formData.business_type) errors.business_type = 'Business type required'
    if (!formData.business_location?.trim()) errors.business_location = 'Business location required'
    if (!formData.years_in_business && Number(formData.years_in_business) !== 0) errors.years_in_business = 'Years in business required'
  }

  if (formData.income_source === 'FARMER') {
    if (!formData.farm_location?.trim()) errors.farm_location = 'Farm location required'
    if (!formData.farm_size && Number(formData.farm_size) !== 0) errors.farm_size = 'Farm size required'
    if (!formData.main_crop) errors.main_crop = 'Main crop required'
    if (!formData.years_farming && Number(formData.years_farming) !== 0) errors.years_farming = 'Years farming required'
  }

  if (!formData.amount_requested || Number(formData.amount_requested) <= 0) {
    errors.amount_requested = 'Loan amount required'
  } else if (product?.min_amount && Number(formData.amount_requested) < Number(product.min_amount)) {
    errors.amount_requested = `Minimum amount is KES ${Number(product.min_amount).toLocaleString()}`
  } else if (product?.max_amount && Number(formData.amount_requested) > Number(product.max_amount)) {
    errors.amount_requested = `Maximum amount is KES ${Number(product.max_amount).toLocaleString()}`
  }

  if (!formData.loan_term || Number(formData.loan_term) <= 0) {
    errors.loan_term = 'Loan term required'
  } else if (product?.min_term && Number(formData.loan_term) < Number(product.min_term)) {
    errors.loan_term = `Minimum term is ${product.min_term} months`
  } else if (product?.max_term && Number(formData.loan_term) > Number(product.max_term)) {
    errors.loan_term = `Maximum term is ${product.max_term} months`
  }

  if (!formData.purpose) errors.purpose = 'Loan purpose required'
  if (!formData.purpose_description?.trim()) errors.purpose_description = 'Purpose description required'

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

  if (!formData.guarantor_details || formData.guarantor_details.length < 2) {
    errors.guarantor_details = 'Minimum 2 guarantors required for WEZESHA'
  } else if (formData.guarantor_details.length > 3) {
    errors.guarantor_details = 'Maximum 3 guarantors allowed'
  } else {
    formData.guarantor_details.forEach((g, idx) => {
      if (!g.full_name?.trim()) errors[`guar_${idx}_name`] = `Guarantor ${idx + 1} name required`
      if (!g.membership_number?.trim()) errors[`guar_${idx}_mem`] = `Guarantor ${idx + 1} membership number required`
      if (!g.phone?.trim()) errors[`guar_${idx}_phone`] = `Guarantor ${idx + 1} phone required`
      if (!g.id_number?.trim()) errors[`guar_${idx}_id`] = `Guarantor ${idx + 1} ID required`
      if (!g.shares_held && Number(g.shares_held) !== 0) errors[`guar_${idx}_shares`] = `Guarantor ${idx + 1} shares required`
      if (!g.relationship) errors[`guar_${idx}_rel`] = `Guarantor ${idx + 1} relationship required`
    })
  }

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