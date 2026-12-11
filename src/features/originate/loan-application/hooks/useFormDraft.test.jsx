// Tests for the resume-later draft store used by both application entry points.

import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useFormDraft } from './useFormDraft'
import { createInitialForm } from '../lib/form'

const draftApi = vi.hoisted(() => ({
  get: vi.fn(),
  save: vi.fn(),
  delete: vi.fn(),
}))

vi.mock('../../../../lib/api', () => ({
  api: { applicationDraft: draftApi },
}))

function memoryStorage() {
  const store = new Map()
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  }
}

describe('useFormDraft', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    Object.defineProperty(window, 'localStorage', {
      value: memoryStorage(),
      writable: true,
      configurable: true,
    })
    draftApi.get.mockReset().mockResolvedValue(null)
    draftApi.save.mockReset().mockResolvedValue({})
    draftApi.delete.mockReset().mockResolvedValue(null)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('saves the form and step, then restores them on the next mount', () => {
    const options = {
      storageKey: 'test_application_draft',
      createInitial: createInitialForm,
      maxStep: 8,
    }

    const first = renderHook(() => useFormDraft(options))
    act(() => {
      first.result.current.setFormData((prev) => ({ ...prev, first_name: 'Amina' }))
      first.result.current.setStepIndex(3)
    })
    act(() => {
      vi.advanceTimersByTime(700)
    })
    first.unmount()

    const second = renderHook(() => useFormDraft(options))
    expect(second.result.current.formData.first_name).toBe('Amina')
    expect(second.result.current.stepIndex).toBe(3)
    expect(second.result.current.restoredAt).toBeInstanceOf(Date)
  })

  it('clears the draft and starts from a blank form', () => {
    const options = {
      storageKey: 'test_application_draft',
      createInitial: createInitialForm,
      maxStep: 8,
    }
    const { result } = renderHook(() => useFormDraft(options))

    act(() => {
      result.current.setFormData((prev) => ({ ...prev, first_name: 'Amina' }))
      result.current.setStepIndex(4)
    })
    act(() => {
      vi.advanceTimersByTime(700)
    })

    act(() => result.current.resetDraft())

    expect(result.current.formData.first_name).toBe('')
    expect(result.current.stepIndex).toBe(0)
    expect(window.localStorage.getItem('test_application_draft')).toBeNull()
  })

  it('restores a newer server draft on another device', async () => {
    draftApi.get.mockResolvedValue({
      form_data: {
        first_name: 'Server',
        address: { county: 'Nairobi' },
        personal: { id_number: '123' },
      },
      step_index: 5,
      client_saved_at: '2026-12-11T10:00:00Z',
      updated_at: '2026-12-11T10:00:00Z',
    })

    const { result } = renderHook(() => useFormDraft({
      storageKey: 'test_remote_draft',
      createInitial: createInitialForm,
      maxStep: 8,
      remote: true,
      channel: 'WEB',
    }))

    await act(async () => { await Promise.resolve() })

    expect(draftApi.get).toHaveBeenCalledWith('test_remote_draft')
    expect(result.current.formData.first_name).toBe('Server')
    expect(result.current.formData.address.county).toBe('Nairobi')
    expect(result.current.formData.personal.id_number).toBe('123')
    expect(result.current.stepIndex).toBe(5)
    expect(result.current.restoredAt.toISOString()).toBe('2026-12-11T10:00:00.000Z')
  })

  it('keeps newer local work, then mirrors it to the server', async () => {
    window.localStorage.setItem('test_remote_draft', JSON.stringify({
      version: 2,
      savedAt: Date.now(),
      form: { first_name: 'Local' },
      step: 2,
    }))
    draftApi.get.mockResolvedValue({
      form_data: { first_name: 'Server' },
      step_index: 6,
      client_saved_at: '2020-01-01T00:00:00Z',
    })

    const { result } = renderHook(() => useFormDraft({
      storageKey: 'test_remote_draft',
      createInitial: createInitialForm,
      maxStep: 8,
      remote: true,
      channel: 'WEB',
    }))

    await act(async () => { await Promise.resolve() })
    expect(result.current.formData.first_name).toBe('Local')
    expect(result.current.stepIndex).toBe(2)

    act(() => {
      result.current.setFormData((prev) => ({ ...prev, first_name: 'Local edited' }))
      result.current.setStepIndex(3)
    })
    await act(async () => {
      vi.advanceTimersByTime(700)
      await Promise.resolve()
    })

    expect(draftApi.save).toHaveBeenCalled()
    const [key, payload] = draftApi.save.mock.calls.at(-1)
    expect(key).toBe('test_remote_draft')
    expect(payload).toMatchObject({
      channel: 'WEB',
      step_index: 3,
      payload_version: 2,
      form_data: expect.objectContaining({ first_name: 'Local edited' }),
    })
    expect(typeof payload.client_saved_at).toBe('string')
  })

  it('deletes the server draft when the local draft is cleared', async () => {
    const { result } = renderHook(() => useFormDraft({
      storageKey: 'test_remote_draft',
      createInitial: createInitialForm,
      maxStep: 8,
      remote: true,
    }))

    await act(async () => { await Promise.resolve() })
    act(() => result.current.clearDraft())

    expect(draftApi.delete).toHaveBeenCalledWith('test_remote_draft')
    expect(window.localStorage.getItem('test_remote_draft')).toBeNull()
  })
})
