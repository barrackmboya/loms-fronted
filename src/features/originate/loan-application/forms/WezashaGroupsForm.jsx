// WEZESHA Groups Form — digitized from WEZESHA-Application-form-Groups.pdf
// Used for: WEZESHA Groups product (wezasha-groups)
// Updated to use wizard field names (matching backend API contract)

import { useMemo } from 'react'
import { AlertCircle, CheckCircle, FileText, Home, User, CreditCard, Calendar, Building2, Mail, Phone, DollarSign, Briefcase, Users, Handshake, Shield } from 'lucide-react'
import {
  PURPOSES,
  CONSENTS,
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

function MemberRow({ member, index, onUpdate, onRemove, readOnly = false }) {
  const handleChange = (field) => (e) => {
    if (readOnly) return
    onUpdate(index, { ...member, [field]: e.target.value })
  }

  return (
    <div className="border border-border rounded-lg p-4 bg-background/50 space-y-3">
      <div className="flex items-center justify-between">
        <h5 className="font-medium text-foreground">Member {index + 1}</h5>
        {!readOnly && (
          <button
            type="button"
            onClick={onRemove}
            className="text-destructive hover:text-destructive/80 text-sm"
          >
            Remove
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Full Name" required>
          <Input
            value={member.full_name || ''}
            onChange={handleChange('full_name')}
            placeholder="John Doe"
            disabled={readOnly}
          />
        </Field>
        <Field label="ID Number" required>
          <Input
            value={member.id_number || ''}
            onChange={handleChange('id_number')}
            placeholder="12345678"
            disabled={readOnly}
          />
        </Field>
        <Field label="Phone Number" required>
          <Input
            type="tel"
            value={member.phone || ''}
            onChange={handleChange('phone')}
            placeholder="0712345678"
            disabled={readOnly}
          />
        </Field>
        <Field label="Membership Number" required>
          <Input
            value={member.membership_number || ''}
            onChange={handleChange('membership_number')}
            placeholder="MEM123456"
            disabled={readOnly}
          />
        </Field>
        <Field label="Shares Held (KES)" required>
          <CurrencyInput
            value={member.shares_held || ''}
            onChange={handleChange('shares_held')}
            placeholder="50000"
            disabled={readOnly}
          />
        </Field>
        <Field label="Monthly Contribution (KES)" required>
          <CurrencyInput
            value={member.monthly_contribution || ''}
            onChange={handleChange('monthly_contribution')}
            placeholder="5000"
            disabled={readOnly}
          />
        </Field>
        <Field label="Role in Group" required>
          <Select
            value={member.role || ''}
            onChange={handleChange('role')}
            options={[
              { value: 'CHAIRPERSON', label: 'Chairperson' },
              { value: 'SECRETARY', label: 'Secretary' },
              { value: 'TREASURER', label: 'Treasurer' },
              { value: 'MEMBER', label: 'Member' },
            ]}
            placeholder="Select role"
            disabled={readOnly}
          />
        </Field>
        <Field label="Years in Group" required>
          <Input
            type="number"
            value={member.years_in_group || ''}
            onChange={handleChange('years_in_group')}
            placeholder="3"
            min="0"
            max="50"
            step="0.5"
            disabled={readOnly}
          />
        </Field>
      </div>
    </div>
  )
}

// Group-specific purpose options (not in wizard PURPOSES)
const GROUP_PURPOSES = [
  { value: 'GROUP_BUSINESS', label: 'Group Business Expansion' },
  { value: 'TABLE_BANKING', label: 'Table Banking Capital' },
  { value: 'AGRICULTURE', label: 'Agricultural Inputs' },
  { value: 'ASSET_PURCHASE', label: 'Group Asset Purchase' },
  { value: 'EMERGENCY_FUND', label: 'Group Emergency Fund' },
  { value: 'OTHER', label: 'Other Group Purpose' },
]

// Group-specific declaration options (map to wizard consents)
const GROUP_DECLARATION_OPTIONS = [
  { value: 'decl_group_info_true', label: 'All information provided is true and complete' },
  { value: 'decl_group_consent_crb', label: 'We consent to CRB checks for the group and officials' },
  { value: 'decl_group_consent_verify', label: 'We authorize verification of all group information' },
  { value: 'decl_group_understand_terms', label: 'We understand the loan terms, interest, and repayment obligations' },
  { value: 'decl_group_no_fraud', label: 'No group official has committed fraud or been bankrupt' },
  { value: 'decl_group_minutes', label: 'Loan application approved in group meeting (minutes attached)' },
  { value: 'decl_group_joint_liability', label: 'All members accept joint and several liability for this loan' },
]

// Map group declarations to wizard consents
function mapGroupDeclarationsToConsents(declarations) {
  const consents = { BUREAU_PULL: false, ACCOUNT_AGGREGATOR: false, KYC_VERIFICATION: false }
  if (!declarations || !declarations.length) return consents
  const map = {
    'decl_group_consent_crb': 'BUREAU_PULL',
    'decl_group_consent_verify': 'ACCOUNT_AGGREGATOR',
    'decl_group_info_true': 'KYC_VERIFICATION',
    'decl_group_understand_terms': 'KYC_VERIFICATION',
    'decl_group_no_fraud': 'KYC_VERIFICATION',
    'decl_group_minutes': 'KYC_VERIFICATION',
    'decl_group_joint_liability': 'KYC_VERIFICATION',
  }
  for (const decl of declarations) {
    if (map[decl]) consents[map[decl]] = true
  }
  return consents
}

// Map wizard consents to group declarations
function mapConsentsToGroupDeclarations(consents) {
  if (!consents) return []
  const declarations = []
  if (consents.BUREAU_PULL) declarations.push('decl_group_consent_crb')
  if (consents.ACCOUNT_AGGREGATOR) declarations.push('decl_group_consent_verify')
  // KYC_VERIFICATION maps to multiple group declarations
  if (consents.KYC_VERIFICATION) {
    declarations.push('decl_group_info_true', 'decl_group_understand_terms', 'decl_group_no_fraud', 'decl_group_minutes', 'decl_group_joint_liability')
  }
  return declarations
}

export function WezashaGroupsForm({ formData, updateField, product, readOnly = false }) {
  const errors = useMemo(
    () => validateWezashaGroupsForm(formData, product),
    [formData, product],
  )

  // Handle group_declarations <-> consents mapping
  const groupDeclarations = mapConsentsToGroupDeclarations(formData.consents)
  const handleGroupDeclarationsChange = (value) => {
    if (readOnly) return
    updateField?.('consents', mapGroupDeclarationsToConsents(value))
    // Also set declarations_accepted if all required consents are given
    const requiredConsents = ['BUREAU_PULL', 'ACCOUNT_AGGREGATOR', 'KYC_VERIFICATION']
    const allGiven = requiredConsents.every(c => mapGroupDeclarationsToConsents(value)[c])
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

  const addMember = () => {
    const newMember = {
      full_name: '',
      id_number: '',
      phone: '',
      membership_number: '',
      shares_held: '',
      monthly_contribution: '',
      role: 'MEMBER',
      years_in_group: '',
    }
    updateField('group_members', [...(formData.group_members || []), newMember])
  }

  const updateMember = (index, updatedMember) => {
    const members = [...(formData.group_members || [])]
    members[index] = updatedMember
    updateField('group_members', members)
  }

  const removeMember = (index) => {
    const members = [...(formData.group_members || [])]
    members.splice(index, 1)
    updateField('group_members', members)
  }

  return (
    <LoanForm
      title="WEZESHA Group Loan Application and Agreement Form"
      subtitle={product?.name || 'WEZESHA Groups — group-based lending for registered chamas'}
      reference="KNPS/F07B Rev. 2020"
      downloadFileName="wezesha-group-loan-application"
    >
      {/* Section 1: Group Details */}
      <Section title="Group Details" icon={Users} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="Group Name"
            required
            error={errors.group_name}
          >
            <Input
              value={formData.group_name || ''}
              onChange={handleChange('group_name')}
              error={errors.group_name}
              placeholder="e.g., Umoja Women Group"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Group Registration Number"
            required
            error={errors.group_reg_no}
          >
            <Input
              value={formData.group_reg_no || ''}
              onChange={handleChange('group_reg_no')}
              error={errors.group_reg_no}
              placeholder="e.g., SDSC/2020/00123"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Date of Registration"
            required
            error={errors.group_reg_date}
          >
            <Input
              type="date"
              value={formData.group_reg_date || ''}
              onChange={handleChange('group_reg_date')}
              error={errors.group_reg_date}
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Group Type"
            required
            error={errors.group_type}
          >
            <Select
              value={formData.group_type || ''}
              onChange={handleChange('group_type')}
              options={[
                { value: 'WOMEN_GROUP', label: 'Women Group' },
                { value: 'YOUTH_GROUP', label: 'Youth Group' },
                { value: 'MIXED_GROUP', label: 'Mixed Group' },
                { value: 'DISABILITY_GROUP', label: 'Persons with Disabilities' },
                { value: 'OTHER', label: 'Other' },
              ]}
              error={errors.group_type}
              placeholder="Select group type"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Meeting Frequency"
            required
            error={errors.meeting_frequency}
          >
            <Select
              value={formData.meeting_frequency || ''}
              onChange={handleChange('meeting_frequency')}
              options={[
                { value: 'WEEKLY', label: 'Weekly' },
                { value: 'BIWEEKLY', label: 'Bi-weekly' },
                { value: 'MONTHLY', label: 'Monthly' },
              ]}
              error={errors.meeting_frequency}
              placeholder="Select frequency"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Meeting Day"
            required
            error={errors.meeting_day}
          >
            <Select
              value={formData.meeting_day || ''}
              onChange={handleChange('meeting_day')}
              options={[
                { value: 'MONDAY', label: 'Monday' },
                { value: 'TUESDAY', label: 'Tuesday' },
                { value: 'WEDNESDAY', label: 'Wednesday' },
                { value: 'THURSDAY', label: 'Thursday' },
                { value: 'FRIDAY', label: 'Friday' },
                { value: 'SATURDAY', label: 'Saturday' },
                { value: 'SUNDAY', label: 'Sunday' },
              ]}
              error={errors.meeting_day}
              placeholder="Select day"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Meeting Venue"
            required
            error={errors.meeting_venue}
          >
            <Input
              value={formData.meeting_venue || ''}
              onChange={handleChange('meeting_venue')}
              error={errors.meeting_venue}
              placeholder="e.g., Community Hall, Member's Home"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Group Physical Address"
            required
            error={errors.group_address}
          >
            <Textarea
              value={formData.group_address || ''}
              onChange={handleChange('group_address')}
              error={errors.group_address}
              rows={2}
              placeholder="Physical location of group meetings"
              disabled={readOnly}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
          <Field
            label="Total Members"
            required
            error={errors.total_members}
          >
            <Input
              type="number"
              value={formData.total_members || ''}
              onChange={handleChange('total_members')}
              error={errors.total_members}
              placeholder="15"
              min="5"
              max="100"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Active Members"
            required
            error={errors.active_members}
          >
            <Input
              type="number"
              value={formData.active_members || ''}
              onChange={handleChange('active_members')}
              error={errors.active_members}
              placeholder="12"
              min="5"
              max="100"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Group Bank Account"
            required
            error={errors.group_bank_account}
          >
            <Input
              value={formData.group_bank_account || ''}
              onChange={handleChange('group_bank_account')}
              error={errors.group_bank_account}
              placeholder="Account number"
              disabled={readOnly}
            />
          </Field>
        </div>
      </Section>

      {/* Section 2: Group Officials */}
      <Section title="Group Officials (Signatories)" icon={Shield} required>
        <p className="text-sm text-muted-foreground mb-4">
          List the 3–5 group officials who are signatories to the group account
        </p>
        <div className="space-y-3">
          {(formData.group_officials || []).map((official, idx) => (
            <div key={official.id || idx} className="border border-border rounded-lg p-4 bg-background/50 space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="font-medium text-foreground">Official {idx + 1}</h5>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      const officials = [...(formData.group_officials || [])]
                      officials.splice(idx, 1)
                      updateField('group_officials', officials)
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
                    value={official.full_name || ''}
                    onChange={(e) => {
                      if (readOnly) return
                      const officials = [...(formData.group_officials || [])]
                      officials[idx] = { ...official, full_name: e.target.value }
                      updateField('group_officials', officials)
                    }}
                    placeholder="John Doe"
                    disabled={readOnly}
                  />
                </Field>
                <Field label="Position" required>
                  <Select
                    value={official.position || ''}
                    onChange={(e) => {
                      if (readOnly) return
                      const officials = [...(formData.group_officials || [])]
                      officials[idx] = { ...official, position: e.target.value }
                      updateField('group_officials', officials)
                    }}
                    options={[
                      { value: 'CHAIRPERSON', label: 'Chairperson' },
                      { value: 'SECRETARY', label: 'Secretary' },
                      { value: 'TREASURER', label: 'Treasurer' },
                      { value: 'VICE_CHAIR', label: 'Vice Chairperson' },
                      { value: 'ASST_SECRETARY', label: 'Assistant Secretary' },
                      { value: 'ASST_TREASURER', label: 'Assistant Treasurer' },
                    ]}
                    placeholder="Select position"
                    disabled={readOnly}
                  />
                </Field>
                <Field label="ID Number" required>
                  <Input
                    value={official.id_number || ''}
                    onChange={(e) => {
                      if (readOnly) return
                      const officials = [...(formData.group_officials || [])]
                      officials[idx] = { ...official, id_number: e.target.value }
                      updateField('group_officials', officials)
                    }}
                    placeholder="12345678"
                    disabled={readOnly}
                  />
                </Field>
                <Field label="Phone Number" required>
                  <Input
                    type="tel"
                    value={official.phone || ''}
                    onChange={(e) => {
                      if (readOnly) return
                      const officials = [...(formData.group_officials || [])]
                      officials[idx] = { ...official, phone: e.target.value }
                      updateField('group_officials', officials)
                    }}
                    placeholder="0712345678"
                    disabled={readOnly}
                  />
                </Field>
                <Field label="Membership No." required>
                  <Input
                    value={official.membership_number || ''}
                    onChange={(e) => {
                      if (readOnly) return
                      const officials = [...(formData.group_officials || [])]
                      officials[idx] = { ...official, membership_number: e.target.value }
                      updateField('group_officials', officials)
                    }}
                    placeholder="MEM123456"
                    disabled={readOnly}
                  />
                </Field>
                <Field label="Years in Position" required>
                  <Input
                    type="number"
                    value={official.years_in_position || ''}
                    onChange={(e) => {
                      if (readOnly) return
                      const officials = [...(formData.group_officials || [])]
                      officials[idx] = { ...official, years_in_position: e.target.value }
                      updateField('group_officials', officials)
                    }}
                    placeholder="2"
                    min="0"
                    max="20"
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
                const officials = [...(formData.group_officials || []), {
                  id: `off_${Date.now()}`,
                  full_name: '',
                  position: '',
                  id_number: '',
                  phone: '',
                  membership_number: '',
                  years_in_position: '',
                }]
                updateField('group_officials', officials)
              }}
              className="loan-form__add-row-btn text-sm"
            >
              + Add Official
            </button>
          )}
        </div>
      </Section>

      {/* Section 3: Loan Request */}
      <Section title="Loan Request" icon={CreditCard} required>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field
            label="Loan Amount (KES)"
            required
            error={errors.amount_requested}
            hint="Within group limit (typically 3x group savings)"
          >
            <CurrencyInput
              value={formData.amount_requested || ''}
              onChange={handleChange('amount_requested')}
              error={errors.amount_requested}
              placeholder="500000"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Loan Term (Months)"
            required
            error={errors.loan_term}
            hint="Typically 12–36 months for group loans"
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
              options={GROUP_PURPOSES}
              error={errors.purpose}
              placeholder="Select purpose"
              disabled={readOnly}
            />
          </Field>
        </div>

        <Field
          label="Purpose Details"
          required
          error={errors.purpose_description}
          hint="Describe how the loan will be used by the group"
        >
          <Textarea
            value={formData.purpose_description || ''}
            onChange={handleChange('purpose_description')}
            error={errors.purpose_description}
            rows={3}
            placeholder="e.g., Purchase 2 dairy cows @ KES 150,000 each, construct cowshed..."
            disabled={readOnly}
          />
        </Field>
      </Section>

      {/* Section 4: Group Financial Position */}
      <Section title="Group Financial Position" icon={DollarSign} required>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="Total Group Savings (KES)"
            required
            error={errors.total_savings}
          >
            <CurrencyInput
              value={formData.total_savings || ''}
              onChange={handleChange('total_savings')}
              error={errors.total_savings}
              placeholder="300000"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Total Shares Value (KES)"
            required
            error={errors.total_shares_value}
          >
            <CurrencyInput
              value={formData.total_shares_value || ''}
              onChange={handleChange('total_shares_value')}
              error={errors.total_shares_value}
              placeholder="500000"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Outstanding Group Loans (KES)"
            required
            error={errors.outstanding_loans}
            hint="Current loans from SACCO or other lenders"
          >
            <CurrencyInput
              value={formData.outstanding_loans || ''}
              onChange={handleChange('outstanding_loans')}
              error={errors.outstanding_loans}
              placeholder="0"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Monthly Group Income (KES)"
            required
            error={errors.monthly_group_income}
            hint="Contributions + interest income + other"
          >
            <CurrencyInput
              value={formData.monthly_group_income || ''}
              onChange={handleChange('monthly_group_income')}
              error={errors.monthly_group_income}
              placeholder="50000"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Monthly Group Expenses (KES)"
            required
            error={errors.monthly_group_expenses}
          >
            <CurrencyInput
              value={formData.monthly_group_expenses || ''}
              onChange={handleChange('monthly_group_expenses')}
              error={errors.monthly_group_expenses}
              placeholder="10000"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Group Bank Balance (KES)"
            required
            error={errors.group_bank_balance}
          >
            <CurrencyInput
              value={formData.group_bank_balance || ''}
              onChange={handleChange('group_bank_balance')}
              error={errors.group_bank_balance}
              placeholder="200000"
              disabled={readOnly}
            />
          </Field>
        </div>
      </Section>

      {/* Section 5: Member Details (Beneficiaries) */}
      <Section title="Member Details (Loan Beneficiaries)" icon={Users} required>
        <p className="text-sm text-muted-foreground mb-4">
          List members who will directly benefit from this loan (minimum 3, maximum 10)
        </p>
        <div className="space-y-4">
          {(formData.group_members || []).map((member, idx) => (
            <MemberRow
              key={member.id || idx}
              member={member}
              index={idx}
              onUpdate={updateMember}
              onRemove={() => removeMember(idx)}
              readOnly={readOnly}
            />
          ))}
          {!readOnly && (
            <button
              type="button"
              onClick={addMember}
              disabled={(formData.group_members || []).length >= 10}
              className="loan-form__add-row-btn text-sm"
            >
              + Add Member ({(formData.group_members || []).length}/10)
            </button>
          )}
        </div>
      </Section>

      {/* Section 6: Collateral / Security */}
      <Section title="Security / Collateral" icon={Shield} required>
        <div className="space-y-4">
          <RadioGroup
            label="Type of Security"
            options={[
              { value: 'GROUP_GUARANTEE', label: 'Group Guarantee (Joint & Several Liability)' },
              { value: 'GROUP_ASSETS', label: 'Group Assets (e.g., land, equipment)' },
              { value: 'GROUP_GUARANTEE_ASSETS', label: 'Group Guarantee + Group Assets' },
              { value: 'MEMBER_GUARANTORS', label: 'Individual Member Guarantors' },
            ]}
            value={formData.security_type || 'GROUP_GUARANTEE'}
            onChange={handleChange('security_type')}
            required
            error={errors.security_type}
            inline={false}
            disabled={readOnly}
          />
          <Field
            label="Collateral Description"
            error={errors.collateral_description}
            hint="Details of assets offered as security"
          >
            <Textarea
              value={formData.collateral_description || ''}
              onChange={handleChange('collateral_description')}
              error={errors.collateral_description}
              rows={2}
              placeholder="e.g., 2-acre land in Kiambu, Title Deed IR 12345, valued at KES 3,000,000"
              disabled={readOnly}
            />
          </Field>
          <Field
            label="Collateral Value (KES)"
            error={errors.collateral_value}
          >
            <CurrencyInput
              value={formData.collateral_value || ''}
              onChange={handleChange('collateral_value')}
              error={errors.collateral_value}
              placeholder="3000000"
              disabled={readOnly}
            />
          </Field>
        </div>
      </Section>

      {/* Section 7: Declarations */}
      <Section title="Group Declarations & Consent" icon={CheckCircle} required>
        <div className="space-y-3">
          <p className="text-sm text-foreground">
            On behalf of the group, we declare that:
          </p>
          <CheckboxGroup
            label=""
            options={GROUP_DECLARATION_OPTIONS}
            value={groupDeclarations}
            onChange={handleGroupDeclarationsChange}
            required
            error={errors.group_declarations}
            disabled={readOnly}
          />
        </div>
      </Section>

      {/* Section 8: Signatures */}
      <Section title="Group Official Signatures" icon={FileText} required>
        <div className="space-y-4">
          <p className="text-sm text-foreground">
            Signatures of at least 3 group officials (Chairperson, Secretary, Treasurer mandatory)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {['chairperson', 'secretary', 'treasurer'].map((pos) => (
              <div key={pos} className="border border-border rounded-lg p-4 bg-background/50">
                <h5 className="font-medium text-foreground mb-3">{pos.charAt(0).toUpperCase() + pos.slice(1)}</h5>
                <Field label="Full Name" required>
                  <Input
                    value={formData[`${pos}_name`] || ''}
                    onChange={handleChange(`${pos}_name`)}
                    placeholder="John Doe"
                    disabled={readOnly}
                  />
                </Field>
                <Field label="Signature" required>
                  <Input
                    value={formData[`${pos}_signature`] || ''}
                    onChange={handleChange(`${pos}_signature`)}
                    placeholder="Type full name as signature"
                    disabled={readOnly}
                  />
                </Field>
                <SignaturePad
                  label="Draw signature"
                  value={formData[`${pos}_signature_image`] || ''}
                  onChange={(value) => updateField?.(`${pos}_signature_image`, value)}
                  disabled={readOnly}
                />
                <Field label="Date" required>
                  <Input
                    type="date"
                    value={formData[`${pos}_date`] || ''}
                    onChange={handleChange(`${pos}_date`)}
                    disabled={readOnly}
                  />
                </Field>
                <Field label="ID Number" required>
                  <Input
                    value={formData[`${pos}_id`] || ''}
                    onChange={handleChange(`${pos}_id`)}
                    placeholder="12345678"
                    disabled={readOnly}
                  />
                </Field>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </LoanForm>
  )
}

// Validation
function validateWezashaGroupsForm(formData, product) {
  const errors = {}

  if (!formData.group_name?.trim()) errors.group_name = 'Group name required'
  if (!formData.group_reg_no?.trim()) errors.group_reg_no = 'Registration number required'
  if (!formData.group_reg_date) errors.group_reg_date = 'Registration date required'
  if (!formData.group_type) errors.group_type = 'Group type required'
  if (!formData.meeting_frequency) errors.meeting_frequency = 'Meeting frequency required'
  if (!formData.meeting_day) errors.meeting_day = 'Meeting day required'
  if (!formData.meeting_venue?.trim()) errors.meeting_venue = 'Meeting venue required'
  if (!formData.group_address?.trim()) errors.group_address = 'Group address required'
  if (!formData.total_members || Number(formData.total_members) < 5) {
    errors.total_members = 'Minimum 5 total members required'
  }
  if (!formData.active_members || Number(formData.active_members) < 5) {
    errors.active_members = 'Minimum 5 active members required'
  }
  if (!formData.group_bank_account?.trim()) errors.group_bank_account = 'Group bank account required'

  if (!formData.group_officials || formData.group_officials.length < 3) {
    errors.group_officials = 'At least 3 group officials required'
  } else {
    formData.group_officials.forEach((o, idx) => {
      if (!o.full_name?.trim()) errors[`group_officials_${idx}_name`] = `Official ${idx + 1} name required`
      if (!o.position) errors[`group_officials_${idx}_pos`] = `Official ${idx + 1} position required`
      if (!o.id_number?.trim()) errors[`group_officials_${idx}_id`] = `Official ${idx + 1} ID required`
      if (!o.phone?.trim()) errors[`group_officials_${idx}_phone`] = `Official ${idx + 1} phone required`
      if (!o.membership_number?.trim()) errors[`group_officials_${idx}_mem`] = `Official ${idx + 1} membership number required`
    })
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
  if (!formData.purpose_description?.trim()) errors.purpose_description = 'Purpose details required'

  if (!formData.total_savings && Number(formData.total_savings) !== 0) errors.total_savings = 'Total savings required'
  if (!formData.total_shares_value && Number(formData.total_shares_value) !== 0) errors.total_shares_value = 'Total shares value required'
  if (!formData.outstanding_loans && Number(formData.outstanding_loans) !== 0) errors.outstanding_loans = 'Outstanding loans required (0 if none)'
  if (!formData.monthly_group_income && Number(formData.monthly_group_income) !== 0) errors.monthly_group_income = 'Monthly group income required'
  if (!formData.monthly_group_expenses && Number(formData.monthly_group_expenses) !== 0) errors.monthly_group_expenses = 'Monthly group expenses required'
  if (!formData.group_bank_balance && Number(formData.group_bank_balance) !== 0) errors.group_bank_balance = 'Group bank balance required'

  if (!formData.group_members || formData.group_members.length < 3) {
    errors.group_members = 'Minimum 3 member beneficiaries required'
  } else if (formData.group_members.length > 10) {
    errors.group_members = 'Maximum 10 member beneficiaries allowed'
  } else {
    formData.group_members.forEach((m, idx) => {
      if (!m.full_name?.trim()) errors[`member_${idx}_name`] = `Member ${idx + 1} name required`
      if (!m.id_number?.trim()) errors[`member_${idx}_id`] = `Member ${idx + 1} ID required`
      if (!m.phone?.trim()) errors[`member_${idx}_phone`] = `Member ${idx + 1} phone required`
      if (!m.membership_number?.trim()) errors[`member_${idx}_mem`] = `Member ${idx + 1} membership number required`
      if (!m.shares_held && Number(m.shares_held) !== 0) errors[`member_${idx}_shares`] = `Member ${idx + 1} shares required`
      if (!m.monthly_contribution && Number(m.monthly_contribution) !== 0) errors[`member_${idx}_contrib`] = `Member ${idx + 1} contribution required`
      if (!m.role) errors[`member_${idx}_role`] = `Member ${idx + 1} role required`
      if (!m.years_in_group && Number(m.years_in_group) !== 0) errors[`member_${idx}_years`] = `Member ${idx + 1} years in group required`
    })
  }

  if (!formData.security_type) errors.security_type = 'Security type required'

  const requiredDeclarations = [
    'decl_group_info_true', 'decl_group_consent_crb', 'decl_group_consent_verify',
    'decl_group_understand_terms', 'decl_group_no_fraud', 'decl_group_minutes', 'decl_group_joint_liability'
  ]
  const groupDeclarations = mapConsentsToGroupDeclarations(formData.consents)
  const missingDecls = requiredDeclarations.filter((d) => !groupDeclarations.includes(d))
  if (missingDecls.length > 0) {
    errors.group_declarations = 'All group declarations must be accepted'
  }

  const requiredSignatures = ['chairperson', 'secretary', 'treasurer']
  requiredSignatures.forEach((pos) => {
    if (!formData[`${pos}_name`]?.trim()) errors[`${pos}_name`] = `${pos.charAt(0).toUpperCase() + pos.slice(1)} name required`
    if (!formData[`${pos}_signature`]?.trim() && !formData[`${pos}_signature_image`]) errors[`${pos}_signature`] = `${pos.charAt(0).toUpperCase() + pos.slice(1)} signature required`
    if (!formData[`${pos}_date`]) errors[`${pos}_date`] = `${pos.charAt(0).toUpperCase() + pos.slice(1)} date required`
    if (!formData[`${pos}_id`]?.trim()) errors[`${pos}_id`] = `${pos.charAt(0).toUpperCase() + pos.slice(1)} ID required`
  })

  return errors
}