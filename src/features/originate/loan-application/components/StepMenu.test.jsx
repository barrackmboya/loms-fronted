// Unit tests for the clickable step menu used by the loan-application wizard.
//
// Every chip (past, current, future) is navigable: clicking or keyboard-
// activating it calls onStepClick with its index so the parent can jump to
// that step. The read-only "preview" look-ahead is intentionally not part of
// this component.
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { StepMenu } from './StepMenu'

const STEPS = [
  { key: 'product-selection', label: 'Select Product' },
  { key: 'terms-conditions', label: 'Terms & Requirements' },
  { key: 'product-form', label: 'Application Form' },
  { key: 'personal', label: 'Personal Info' },
]

const buttons = () => screen.getAllByRole('button')

describe('StepMenu', () => {
  it('renders all step chips with their labels', () => {
    render(<StepMenu steps={STEPS} activeIndex={0} onStepClick={vi.fn()} />)

    STEPS.forEach((step) => expect(screen.getByText(step.label)).toBeInTheDocument())
    expect(buttons()).toHaveLength(STEPS.length)
  })

  it('calls onStepClick with the clicked step index', () => {
    const onStepClick = vi.fn()
    render(<StepMenu steps={STEPS} activeIndex={0} onStepClick={onStepClick} />)

    fireEvent.click(buttons()[3]) // Personal Info -> index 3
    expect(onStepClick).toHaveBeenCalledTimes(1)
    expect(onStepClick).toHaveBeenCalledWith(3)
  })

  it('navigates to any step including future steps', () => {
    const onStepClick = vi.fn()
    render(<StepMenu steps={STEPS} activeIndex={0} onStepClick={onStepClick} />)

    fireEvent.click(buttons()[2]) // Application Form -> index 2
    expect(onStepClick).toHaveBeenCalledWith(2)
  })

  it('marks the active step with aria-current="step"', () => {
    render(<StepMenu steps={STEPS} activeIndex={2} onStepClick={vi.fn()} />)

    expect(buttons()[2]).toHaveAttribute('aria-current', 'step')
  })

  it('keeps future steps clickable (not locked / not hidden)', () => {
    render(<StepMenu steps={STEPS} activeIndex={0} onStepClick={vi.fn()} />)

    const future = buttons()[2] // Application Form
    expect(future).toHaveAttribute('tabindex', '0')
    expect(future).not.toHaveAttribute('disabled')
  })

  it('activates a step on Enter key', () => {
    const onStepClick = vi.fn()
    render(<StepMenu steps={STEPS} activeIndex={0} onStepClick={onStepClick} />)

    fireEvent.keyDown(buttons()[1], { key: 'Enter' }) // Terms & Requirements -> index 1
    expect(onStepClick).toHaveBeenCalledWith(1)
  })

  it('activates a step on Space key', () => {
    const onStepClick = vi.fn()
    render(<StepMenu steps={STEPS} activeIndex={0} onStepClick={onStepClick} />)

    fireEvent.keyDown(buttons()[1], { key: ' ' })
    expect(onStepClick).toHaveBeenCalledWith(1)
  })
})
