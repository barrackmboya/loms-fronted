// StepMenu — clickable step navigation for the multi-step loan application.
//
// Every chip is navigable (past, current, or future). Clicking or
// keyboard-activating a chip calls onStepClick(index) so the parent can jump
// to that step; the parent decides whether the landed step is editable or
// read-only. The read-only "preview" look-ahead is intentionally not part of
// this component.
export function StepMenu({ steps, activeIndex, onStepClick }) {
  const handleClick = (idx) => {
    onStepClick(idx)
  }

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onStepClick(idx)
    }
  }

  return (
    <div className="flex flex-wrap gap-1 mb-6">
      {steps.map((step, idx) => {
        const isCurrent = idx === activeIndex
        const isPast = idx < activeIndex
        const isFuture = idx > activeIndex

        return (
          <div
            key={step.key}
            role="button"
            tabIndex={0}
            aria-current={isCurrent ? 'step' : undefined}
            aria-label={`Step ${idx + 1}: ${step.label}${isCurrent ? ', current step' : ''}`}
            onClick={() => handleClick(idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors border cursor-pointer relative"
            style={{
              backgroundColor: isCurrent
                ? '#0f766e'
                : isPast
                ? 'rgba(23, 107, 99, 0.1)'
                : 'rgba(235, 245, 244, 0.6)',
              color: isCurrent ? '#ffffff' : isPast ? '#0f766e' : '#6b7280',
              borderColor: isCurrent ? '#0f766e' : isPast ? 'rgba(23, 107, 99, 0.2)' : 'transparent',
              opacity: 1,
            }}
          >
            <span className="font-mono">{idx + 1}</span>
            <span className="flex-1 truncate">{step.label}</span>
          </div>
        )
      })}
    </div>
  )
}
