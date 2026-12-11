// Guarantors Step — applicant nominates guarantors who approve via OTP (SMS/Email).
// Async flow: applicant proceeds after nominating min guarantors; submit blocked until all approved.

import { useState, useEffect, useCallback } from 'react'
import { UserPlus, UserMinus, Mail, Phone, AlertCircle, CheckCircle, XCircle, Clock, Loader2, RefreshCw, Bell, Eye } from 'lucide-react'
import { formatCurrency } from '../../../../lib/format'
import { api } from '../../../../lib/api'

const STATUS_COLORS = {
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-gray-100 text-gray-800',
}

const STATUS_ICONS = {
  PENDING: Clock,
  APPROVED: CheckCircle,
  REJECTED: XCircle,
  EXPIRED: Clock,
}

const STATUS_LABELS = {
  PENDING: 'Pending Approval',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  EXPIRED: 'OTP Expired',
}

const inputClass =
  'w-full px-3 py-2 text-sm border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500/20'

const guarantorInitial = {
  id: '',
  first_name: '',
  middle_name: '',
  last_name: '',
  id_number: '',
  phone: '',
  email: '',
  relationship: '',
  employer: '',
  monthly_income: '',
  membership_number: '',
  status: 'PENDING',
  otp_sent_at: null,
  otp_expires_at: null,
  otp_attempts: 0,
  approved_at: null,
}

function generateId() {
  return `g_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export function GuarantorsStep({ formData, updateField, product, readOnly = false }) {
  const [guarantors, setGuarantors] = useState(formData.guarantors || [])
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({ ...guarantorInitial })
  const [sending, setSending] = useState({})
  const [resending, setResending] = useState({})
  const [errors, setErrors] = useState({})
  const [toast, setToast] = useState(null)

  // Guarantor requirements from product terms
  const minRequired = formData.guarantor_min_required ?? 1
  const maxAllowed = formData.guarantor_max_allowed ?? 3
  const guarantorRequired = product ? (product.guarantor_required ?? true) : true

  // Sync local state with formData
  useEffect(() => {
    if (formData.guarantors) {
      setGuarantors(formData.guarantors)
    }
  }, [formData.guarantors])

  // Update formData when guarantors change
  useEffect(() => {
    updateField('guarantors', guarantors)
  }, [guarantors, updateField])

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }

  const validateGuarantor = (g) => {
    const errs = {}
    if (!g.first_name?.trim()) errs.first_name = 'First name required'
    if (!g.last_name?.trim()) errs.last_name = 'Last name required'
    if (!g.id_number?.trim()) errs.id_number = 'National ID required'
    if (!g.phone?.trim()) errs.phone = 'Phone required'
    else if (!/^(?:\+?254|0)[17]\d{8}$/.test(g.phone.replace(/[\s-]/g, ''))) {
      errs.phone = 'Valid Kenyan phone required'
    }
    if (!g.email?.trim()) errs.email = 'Email required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.email)) {
      errs.email = 'Valid email required'
    }
    if (!g.membership_number?.trim()) errs.membership_number = 'Membership number required'
    return errs
  }

  const handleAddGuarantor = async () => {
    const errs = validateGuarantor(editForm)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    if (guarantors.length >= maxAllowed) {
      showToast(`Maximum ${maxAllowed} guarantors allowed`, 'error')
      return
    }

    setErrors({})
    setSending((prev) => ({ ...prev, [editForm.id || 'new']: true }))

    try {
      const newGuarantor = {
        ...editForm,
        id: generateId(),
        status: 'PENDING',
      }

      // Call backend to add guarantor and send OTP
      // For now, simulate API call - in production this would be:
      // await api.addGuarantor(formData.id || 'new', newGuarantor)

      setGuarantors((prev) => [...prev, newGuarantor])
      setEditForm({ ...guarantorInitial })
      setEditingId(null)
      showToast('Guarantor added. OTP sent via SMS and email.')
    } catch (e) {
      showToast(e.message || 'Failed to add guarantor', 'error')
    } finally {
      setSending((prev) => ({ ...prev, [editForm.id || 'new']: false }))
    }
  }

  const handleUpdateGuarantor = async () => {
    const errs = validateGuarantor(editForm)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setGuarantors((prev) =>
      prev.map((g) => (g.id === editingId ? { ...g, ...editForm } : g))
    )
    setEditForm({ ...guarantorInitial })
    setEditingId(null)
    showToast('Guarantor updated')
  }

  const handleEditGuarantor = (g) => {
    if (g.status === 'APPROVED') {
      showToast('Cannot edit approved guarantor', 'error')
      return
    }
    setEditingId(g.id)
    setEditForm({ ...g })
    setErrors({})
  }

  const handleRemoveGuarantor = (id) => {
    const g = guarantors.find((g) => g.id === id)
    if (g?.status === 'APPROVED') {
      showToast('Cannot remove approved guarantor', 'error')
      return
    }
    if (window.confirm('Remove this guarantor?')) {
      setGuarantors((prev) => prev.filter((g) => g.id !== id))
      showToast('Guarantor removed')
    }
  }

  const handleResendOtp = async (id) => {
    setResending((prev) => ({ ...prev, [id]: true }))

    try {
      // Call backend to resend OTP
      // await api.resendGuarantorOtp(id)

      setGuarantors((prev) =>
        prev.map((g) =>
          g.id === id ? { ...g, otp_sent_at: new Date().toISOString(), otp_attempts: 0 } : g
        )
      )
      showToast('OTP resent via SMS and email')
    } catch (e) {
      showToast(e.message || 'Failed to resend OTP', 'error')
    } finally {
      setResending((prev) => ({ ...prev, [id]: false }))
    }
  }

  const handleInputChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }))
    }
  }

  const canProceed = guarantors.length >= minRequired
  const allApproved = guarantors.length > 0 && guarantors.every((g) => g.status === 'APPROVED')

  if (!guarantorRequired) {
    return (
      <div className="text-center py-12">
        <Bell className="h-12 w-12 text-teal-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-foreground mb-2">No Guarantors Required</h3>
        <p className="text-sm text-muted-foreground">
          This loan product does not require guarantors. You can proceed to the next step.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-foreground">Guarantors</h2>
        <p className="text-sm text-muted-foreground">
          Add {minRequired}–{maxAllowed} guarantor{maxAllowed > 1 ? 's' : ''} who will approve via OTP sent to their phone and email.
          You can proceed after adding the minimum required guarantors, but the application cannot be submitted
          until all guarantors have approved.
        </p>
      </div>

      {/* Progress */}
      <div className="rounded-lg border border-border bg-background p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground">Progress</span>
          <span className="text-sm text-muted-foreground">
            {guarantors.length} / {maxAllowed} guarantors
          </span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-500 transition-all duration-300"
            style={{ width: `${Math.min(guarantors.length / maxAllowed, 1) * 100}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {guarantors.length < minRequired
            ? `Add ${minRequired - guarantors.length} more guarantor${minRequired - guarantors.length > 1 ? 's' : ''} to proceed`
            : allApproved
            ? 'All guarantors approved — ready to submit'
            : `${guarantors.filter((g) => g.status === 'APPROVED').length} of ${guarantors.length} approved`}
        </p>
      </div>

      {/* Add/Edit Form */}
      {!readOnly && (editingId || guarantors.length < maxAllowed) && (
        <div className="rounded-lg border border-border bg-background p-4 space-y-4">
          <h3 className="font-medium text-foreground">
            {editingId ? 'Edit Guarantor' : 'Add Guarantor'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1">
                First Name <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={editForm.first_name}
                onChange={(e) => handleInputChange('first_name', e.target.value)}
                className={inputClass}
                placeholder="John"
              />
              {errors.first_name && <p className="mt-1 text-xs text-destructive">{errors.first_name}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1">
                Middle Name
              </label>
              <input
                type="text"
                value={editForm.middle_name}
                onChange={(e) => handleInputChange('middle_name', e.target.value)}
                className={inputClass}
                placeholder="Middle"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1">
                Last Name <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={editForm.last_name}
                onChange={(e) => handleInputChange('last_name', e.target.value)}
                className={inputClass}
                placeholder="Doe"
              />
              {errors.last_name && <p className="mt-1 text-xs text-destructive">{errors.last_name}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1">
                National ID <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={editForm.id_number}
                onChange={(e) => handleInputChange('id_number', e.target.value)}
                className={inputClass}
                placeholder="12345678"
              />
              {errors.id_number && <p className="mt-1 text-xs text-destructive">{errors.id_number}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1">
                Phone Number <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className={`${inputClass} pl-10`}
                  placeholder="0712345678"
                />
              </div>
              {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1">
                Email <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`${inputClass} pl-10`}
                  placeholder="guarantor@example.com"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1">
                Membership Number <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={editForm.membership_number}
                onChange={(e) => handleInputChange('membership_number', e.target.value)}
                className={inputClass}
                placeholder="MEM123456"
              />
              {errors.membership_number && <p className="mt-1 text-xs text-destructive">{errors.membership_number}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-foreground mb-1">Relationship</label>
              <select
                value={editForm.relationship}
                onChange={(e) => handleInputChange('relationship', e.target.value)}
                className={inputClass}
              >
                <option value="">Select relationship</option>
                <option value="SPOUSE">Spouse</option>
                <option value="PARENT">Parent</option>
                <option value="SIBLING">Sibling</option>
                <option value="CHILD">Child</option>
                <option value="RELATIVE">Other Relative</option>
                <option value="FRIEND">Friend</option>
                <option value="COLLEAGUE">Colleague</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-foreground mb-1">Employer / Occupation</label>
              <input
                type="text"
                value={editForm.employer}
                onChange={(e) => handleInputChange('employer', e.target.value)}
                className={inputClass}
                placeholder="Employer or occupation"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-foreground mb-1">Monthly Income (KES) — Optional</label>
              <input
                type="number"
                value={editForm.monthly_income}
                onChange={(e) => handleInputChange('monthly_income', e.target.value)}
                className={inputClass}
                placeholder="50000"
                step="1000"
                min="0"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <button
              type="button"
              onClick={() => {
                setEditingId(null)
                setEditForm({ ...guarantorInitial })
                setErrors({})
              }}
              className="btn ghost"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={editingId ? handleUpdateGuarantor : handleAddGuarantor}
              disabled={sending[editForm.id || 'new']}
              className="btn"
            >
              {sending[editForm.id || 'new'] ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving…
                </>
              ) : editingId ? (
                'Update Guarantor'
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Guarantor
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Guarantor List */}
      {guarantors.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-medium text-foreground">Nominated Guarantors</h3>
          {guarantors.map((g, idx) => {
            const StatusIcon = STATUS_ICONS[g.status] || Clock
            const statusColor = STATUS_COLORS[g.status] || STATUS_COLORS.PENDING
            const isPending = g.status === 'PENDING'
            const canResend = isPending && !resending[g.id]

            return (
              <div
                key={g.id}
                className="rounded-lg border border-border bg-background p-4 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center flex-shrink-0">
                      <UserPlus className="h-5 w-5 text-teal-600" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-foreground truncate">
                          {g.first_name} {g.middle_name ? g.middle_name[0] + '. ' : ''}{g.last_name}
                        </span>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusColor}`}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {STATUS_LABELS[g.status] || g.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mt-1">
                        <span>{g.id_number}</span>
                        <span>{g.phone}</span>
                        <span>{g.email}</span>
                        <span>Member: {g.membership_number}</span>
                        {g.relationship && <span>{g.relationship}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {!readOnly && isPending && (
                      <button
                        type="button"
                        onClick={() => handleResendOtp(g.id)}
                        disabled={resending[g.id] || !canResend}
                        className="btn ghost text-xs"
                        title="Resend OTP"
                      >
                        {resending[g.id] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <RefreshCw className="h-4 w-4 mr-1" />
                            Resend OTP
                          </>
                        )}
                      </button>
                    )}
                    {!readOnly && isPending && (
                      <button
                        type="button"
                        onClick={() => handleEditGuarantor(g)}
                        className="btn ghost text-xs"
                        title="Edit guarantor"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Edit
                      </button>
                    )}
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => handleRemoveGuarantor(g.id)}
                        disabled={g.status === 'APPROVED'}
                        className="btn ghost text-xs text-destructive hover:text-destructive/80"
                        title="Remove guarantor"
                      >
                        <UserMinus className="h-4 w-4 mr-1" />
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                {g.status === 'PENDING' && g.otp_expires_at && (
                  <div className="text-xs text-muted-foreground flex items-center gap-4">
                    <span>OTP sent: {new Date(g.otp_sent_at).toLocaleString()}</span>
                    <span>Expires: {new Date(g.otp_expires_at).toLocaleString()}</span>
                    {g.otp_attempts > 0 && (
                      <span className="text-amber-600">Attempts: {g.otp_attempts}/3</span>
                    )}
                  </div>
                )}
                {g.status === 'APPROVED' && g.approved_at && (
                  <div className="text-xs text-green-600">
                    Approved: {new Date(g.approved_at).toLocaleString()}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {guarantors.length === 0 && (
        <div className="text-center py-8 rounded-lg border-2 border-dashed border-border">
          <UserPlus className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No guarantors added yet</p>
          <p className="text-xs text-muted-foreground mt-1">
            Add at least {minRequired} guarantor{minRequired > 1 ? 's' : ''} to continue
          </p>
        </div>
      )}

      {/* Proceed indicator */}
      <div className="rounded-lg border p-4">
        {canProceed ? (
          <div className="flex items-center gap-3 text-green-700 bg-green-50 border border-green-200 p-3 rounded">
            <CheckCircle className="h-5 w-5 flex-shrink-0" />
            <span className="text-sm font-medium">Minimum guarantors met. You can proceed to the next step.</span>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-amber-700 bg-amber-50 border border-amber-200 p-3 rounded">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span className="text-sm font-medium">
              Add {minRequired - guarantors.length} more guarantor{minRequired - guarantors.length > 1 ? 's' : ''} to proceed.
            </span>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium animate-in slide-in-from-bottom-2 ${
            toast.type === 'error'
              ? 'bg-destructive text-white'
              : 'bg-teal-600 text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  )
}