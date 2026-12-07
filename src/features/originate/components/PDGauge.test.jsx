import { describe, it, expect, beforeEach, afterEach, afterAll, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { PDGauge } from './PDGauge'

describe('PDGauge', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  afterAll(() => {
    vi.resetAllMocks()
  })

  describe('Zones', () => {
    it('renders three contiguous coloured arcs spanning 0-100', () => {
      const { container } = render(<PDGauge score={50} />)
      const strokes = Array.from(
        container.querySelectorAll('path[stroke]')
      ).map((p) => p.getAttribute('stroke'))

      expect(strokes).toContain('#22c55e') // low risk (green)
      expect(strokes).toContain('#f59e0b') // medium risk (amber)
      expect(strokes).toContain('#ef4444') // high risk (red)
    })
  })

  describe('Score display', () => {
    it('shows the score as a large bold number with a % suffix', () => {
      render(<PDGauge score={37} />)
      expect(screen.getByText('37%')).toBeInTheDocument()
    })

    it('colours the score to match its zone', () => {
      const { rerender } = render(<PDGauge score={25} />) // green zone
      expect(screen.getByText('25%').style.fill).toBe('#15803d')

      rerender(<PDGauge score={55} />) // amber zone
      expect(screen.getByText('55%').style.fill).toBe('#b45309')

      rerender(<PDGauge score={85} />) // red zone
      expect(screen.getByText('85%').style.fill).toBe('#b91c1c')
    })

    it('shows the label as a header above the gauge', () => {
      render(<PDGauge score={50} />)
      expect(screen.getByText('12-Month PD')).toBeInTheDocument()
    })

    it('accepts a custom label', () => {
      render(<PDGauge score={50} label="Credit score" />)
      expect(screen.getByText('Credit score')).toBeInTheDocument()
    })
  })

  describe('Needle position', () => {
    it('lands at far left for score 0 (green zone)', async () => {
      const { container } = render(<PDGauge score={0} />)
      const needle = container.querySelector('svg g[style]')
      await waitFor(() => {
        expect(needle.getAttribute('style')).toContain('rotate(180deg)')
      })
    })

    it('lands left-of-centre for score 25 (green zone)', async () => {
      const { container } = render(<PDGauge score={25} />)
      const needle = container.querySelector('svg g[style]')
      await waitFor(() => {
        expect(needle.getAttribute('style')).toContain('rotate(225deg)')
      })
    })

    it('lands right-of-centre for score 55 (amber zone)', async () => {
      const { container } = render(<PDGauge score={55} />)
      const needle = container.querySelector('svg g[style]')
      await waitFor(() => {
        expect(needle.getAttribute('style')).toContain('rotate(279deg)')
      })
    })

    it('lands at far right for score 100 (red zone)', async () => {
      const { container } = render(<PDGauge score={100} />)
      const needle = container.querySelector('svg g[style]')
      await waitFor(() => {
        expect(needle.getAttribute('style')).toContain('rotate(360deg)')
      })
    })
  })

  describe('Null / unavailable state', () => {
    it('shows a greyed-out gauge with an em dash and a tooltip when score is null', () => {
      const { container } = render(<PDGauge score={null} />)

      expect(screen.getByText('—')).toBeInTheDocument()
      const svg = container.querySelector('svg')
      expect(svg.getAttribute('aria-label')).toBe(
        '12-month probability of default: score not yet available.'
      )
      expect(container.querySelector('.pd-gauge').getAttribute('title')).toBe(
        'Score not yet available.'
      )
      // Grey track instead of coloured zones, no needle
      expect(container.querySelector('path[stroke="#9ca3af"]')).toBeInTheDocument()
      expect(container.querySelector('svg g')).toBeNull()
    })

    it('treats undefined as unavailable', () => {
      const { container } = render(<PDGauge score={undefined} />)

      expect(screen.getByText('—')).toBeInTheDocument()
      const svg = container.querySelector('svg')
      expect(svg.getAttribute('aria-label')).toContain('score not yet available')
    })
  })

  describe('Accessibility', () => {
    it('exposes role=img and an aria-label describing the score and risk', () => {
      const { container } = render(<PDGauge score={50} />)
      const svg = container.querySelector('svg')
      expect(svg.getAttribute('role')).toBe('img')
      expect(svg.getAttribute('aria-label')).toBe(
        '12-month probability of default: 50 percent, medium risk.'
      )
    })

    it('reports high risk at score 85', () => {
      const { container } = render(<PDGauge score={85} />)
      const svg = container.querySelector('svg')
      expect(svg.getAttribute('aria-label')).toContain('high risk')
    })
  })

  describe('Scale', () => {
    it('renders six tick lines at multiples of 20', () => {
      const { container } = render(<PDGauge score={50} />)
      const ticks = container.querySelectorAll('svg line[stroke="#666"]')
      expect(ticks).toHaveLength(6)
    })

    it('renders labels 0, 20, 40, 60, 80, 100 along the arc', () => {
      render(<PDGauge score={50} />)
      for (const label of ['0', '20', '40', '60', '80', '100']) {
        expect(screen.getByText(label)).toBeInTheDocument()
      }
    })

    it('anchors the 0 label to the end (left side) and the 100 label to the start (right side)', () => {
      const { container } = render(<PDGauge score={50} />)
      const labels = Array.from(container.querySelectorAll('svg text'))
      const zero = labels.find((t) => t.textContent === '0')
      const hundred = labels.find((t) => t.textContent === '100')
      expect(zero.getAttribute('text-anchor')).toBe('end')
      expect(hundred.getAttribute('text-anchor')).toBe('start')
    })

    it('does not render scale ticks or labels when score is null', () => {
      const { container } = render(<PDGauge score={null} />)
      expect(container.querySelectorAll('svg line[stroke="#666"]')).toHaveLength(0)
      expect(container.querySelectorAll('svg text')).toHaveLength(1) // score "—" only; label is a header div outside the svg
    })
  })
})
