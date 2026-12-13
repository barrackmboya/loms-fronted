import { describe, expect, it } from 'vitest'
import { buildApplicationPayload, createInitialForm } from './form'

describe('buildApplicationPayload', () => {
  it('includes canonical identity, loan and consent fields', () => {
    const form = {
      ...createInitialForm(),
      first_name: 'Amina',
      last_name: 'Otieno',
      id_number: '12345678',
      email: 'amina@example.com',
      phone: '0712345678',
      loan_product: 'jumbo-loan',
      amount_requested: '250000',
      loan_term: '36',
      consents: {
        BUREAU_PULL: true,
        ACCOUNT_AGGREGATOR: true,
        KYC_VERIFICATION: true,
      },
    }

    const payload = buildApplicationPayload(form)

    expect(payload.first_name).toBe('Amina')
    expect(payload.last_name).toBe('Otieno')
    expect(payload.id_number).toBe('12345678')
    expect(payload.requested_amount).toBe(250000)
    expect(payload.tenure_months).toBe(36)
    expect(payload.consents).toEqual([
      'BUREAU_PULL',
      'ACCOUNT_AGGREGATOR',
      'KYC_VERIFICATION',
    ])
  })

  it('carries product-specific and drawn-signature fields to the backend', () => {
    const form = {
      ...createInitialForm(),
      property_type: 'RESIDENTIAL',
      property_county: 'Nairobi',
      vehicle_make: 'Toyota',
      group_name: 'Umoja Women Group',
      group_members: [{ id: 'm1', full_name: 'Jane Doe' }],
      membership_number: 'KPS-00123',
      bank_name: 'KCB',
      insurance_company: 'Jubilee',
      kin_name: 'John Doe',
      payslip_password: 'secret',
      signature: 'Amina Otieno',
      signature_date: '2026-12-12',
      signature_image: 'data:image/png;base64,AAA',
      chairperson_signature_image: 'data:image/png;base64,BBB',
    }

    const payload = buildApplicationPayload(form)

    expect(payload.property_type).toBe('RESIDENTIAL')
    expect(payload.property_county).toBe('Nairobi')
    expect(payload.vehicle_make).toBe('Toyota')
    expect(payload.group_name).toBe('Umoja Women Group')
    expect(payload.group_members).toEqual([{ id: 'm1', full_name: 'Jane Doe' }])
    expect(payload.membership_number).toBe('KPS-00123')
    expect(payload.bank_name).toBe('KCB')
    expect(payload.insurance_company).toBe('Jubilee')
    expect(payload.kin_name).toBe('John Doe')
    expect(payload).not.toHaveProperty('payslip_password')
    expect(payload.signature).toBe('Amina Otieno')
    expect(payload.signature_date).toBe('2026-12-12')
    expect(payload.signature_image).toBe('data:image/png;base64,AAA')
    expect(payload.chairperson_signature_image).toBe('data:image/png;base64,BBB')
  })

  it('omits empty product fields and empty lists', () => {
    const payload = buildApplicationPayload(createInitialForm())

    expect(payload).not.toHaveProperty('property_type')
    expect(payload).not.toHaveProperty('vehicle_make')
    expect(payload).not.toHaveProperty('group_members')
    expect(payload).not.toHaveProperty('signature_image')
    expect(payload).not.toHaveProperty('signature')
  })
})
