// Persist an in-progress loan application so an applicant can close the panel
// (or the browser) and resume later. Files cannot be serialised to localStorage;
// they are stripped and must be re-attached, but every text/select/checkbox
// answer and the current step survive.

import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../../../../lib/api'

const DEFAULT_KEY = 'loms_application_draft'

function isEmptyObject(value) {
  return (
    value != null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).length === 0
  )
}

// Merge stored wizard state over a fresh form, deep-merging the nested blocks
// so newly added fields still get their defaults. Files read back as {} and
// are treated as "not attached" on resume.
function mergeDraftForm(createInitial, storedForm) {
  const base = createInitial()
  const merged = { ...base, ...storedForm }
  merged.address = { ...base.address, ...(storedForm.address || {}) }
  merged.personal = {
    ...base.personal,
    ...(storedForm.personal || {}),
    photos: { ...base.personal?.photos, ...(storedForm.personal?.photos || {}) },
  }
  merged.consents = { ...base.consents, ...(storedForm.consents || {}) }

  for (const [key, value] of Object.entries(merged)) {
    if (isEmptyObject(value)) merged[key] = null
  }
  return merged
}

// JSON form state without File/function values. The server draft stores the
// answers only; attachments are re-selected after a resume.
function serializableForm(form) {
  try {
    return JSON.parse(
      JSON.stringify(form, (key, value) => {
        if (typeof File !== 'undefined' && value instanceof File) return undefined
        if (typeof value === 'function') return undefined
        return value
      }),
    )
  } catch {
    return {}
  }
}

function readDraft(storageKey, createInitial, version) {
  if (typeof localStorage === 'undefined') {
    return { form: createInitial(), step: 0, restoredAt: null }
  }
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return { form: createInitial(), step: 0, restoredAt: null }

    const parsed = JSON.parse(raw)
    // v2 writes { version, form, step }; older drafts wrote the form directly.
    const storedForm = parsed?.form ?? parsed
    const storedStep = Number.isFinite(parsed?.step) ? parsed.step : 0
    if (!storedForm || typeof storedForm !== 'object') {
      return { form: createInitial(), step: 0, restoredAt: null }
    }
    if (parsed?.version != null && parsed.version !== version) {
      return { form: createInitial(), step: 0, restoredAt: null }
    }

    return {
      form: mergeDraftForm(createInitial, storedForm),
      step: Math.max(0, storedStep),
      restoredAt: parsed?.savedAt ? new Date(parsed.savedAt) : new Date(),
    }
  } catch (error) {
    console.warn('Failed to restore application draft:', error)
    return { form: createInitial(), step: 0, restoredAt: null }
  }
}

function writeDraft(storageKey, version, form, step) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify(
        { version, savedAt: Date.now(), form, step },
        (key, value) => {
          if (typeof File !== 'undefined' && value instanceof File) return undefined
          if (typeof value === 'function') return undefined
          return value
        },
      ),
    )
  } catch (error) {
    // Quota errors (e.g. a signature data URL) must not break the wizard.
    console.warn('Failed to save application draft:', error)
  }
}

export function useFormDraft({
  storageKey = DEFAULT_KEY,
  createInitial,
  version = 2,
  maxStep = 8,
  enabled = true,
  remote = false,
  channel = 'APP',
  draftKey = storageKey,
  productKey = '',
} = {}) {
  const initial = useRef(null)
  if (initial.current === null) {
    initial.current = readDraft(storageKey, createInitial, version)
  }

  const [formData, setFormData] = useState(initial.current.form)
  const [stepIndex, setStepIndex] = useState(
    Math.min(Math.max(0, initial.current.step), maxStep),
  )
  const [restoredAt, setRestoredAt] = useState(initial.current.restoredAt)
  const [savedAt, setSavedAt] = useState(null)
  // Don't push to the server until the initial fetch has resolved: an older
  // local copy must not overwrite a newer server draft.
  const [remoteReady, setRemoteReady] = useState(!remote)
  const remoteKey = draftKey || storageKey

  useEffect(() => {
    if (!remote || !enabled) return undefined
    let cancelled = false

    api.applicationDraft
      .get(remoteKey)
      .then((draft) => {
        if (cancelled || !draft?.form_data) return
        const remoteAt = new Date(draft.client_saved_at || draft.updated_at || 0)
        const localAt = initial.current?.restoredAt
        const remoteIsNewer =
          !localAt || Number.isNaN(localAt.getTime()) || remoteAt > localAt
        // Server wins only when it is newer than the local draft, so a resume
        // on another device restores, while unsaved local work is not clobbered.
        if (remoteIsNewer) {
          setFormData(mergeDraftForm(createInitial, draft.form_data))
          setStepIndex(
            Math.min(Math.max(0, Number(draft.step_index) || 0), maxStep),
          )
          setRestoredAt(remoteAt)
          setSavedAt(remoteAt)
        }
      })
      .catch((error) => {
        // Offline or expired session: the local draft remains authoritative.
        console.warn('Failed to restore server draft:', error)
      })
      .finally(() => {
        if (!cancelled) setRemoteReady(true)
      })

    return () => {
      cancelled = true
    }
  }, [remote, enabled, remoteKey, createInitial, maxStep])

  useEffect(() => {
    if (!enabled) return undefined
    const timer = setTimeout(() => {
      writeDraft(storageKey, version, formData, stepIndex)
      setSavedAt(new Date())

      if (remote && remoteReady) {
        api.applicationDraft
          .save(remoteKey, {
            channel,
            product_key: productKey || formData?.loan_product || '',
            step_index: stepIndex,
            payload_version: version,
            form_data: serializableForm(formData),
            client_saved_at: new Date().toISOString(),
          })
          .catch((error) => {
            // A failed mirror must never block the wizard.
            console.warn('Failed to save server draft:', error)
          })
      }
    }, 600)
    return () => clearTimeout(timer)
  }, [
    enabled, formData, stepIndex, storageKey, version,
    remote, remoteReady, remoteKey, channel, productKey,
  ])

  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(storageKey)
    } catch (error) {
      console.warn('Failed to clear application draft:', error)
    }
    if (remote) {
      api.applicationDraft.delete(remoteKey).catch((error) => {
        console.warn('Failed to delete server draft:', error)
      })
    }
    setRestoredAt(null)
    setSavedAt(null)
  }, [storageKey, remote, remoteKey])

  const resetDraft = useCallback(() => {
    clearDraft()
    setFormData(createInitial())
    setStepIndex(0)
  }, [clearDraft, createInitial])

  return {
    formData,
    setFormData,
    stepIndex,
    setStepIndex,
    savedAt,
    restoredAt,
    clearDraft,
    resetDraft,
  }
}
