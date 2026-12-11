// PDF export helpers for the digitized application forms.
//
// The editable form is HTML (accessible, responsive, validatable). To produce a
// PDF copy we rasterize the on-screen paper layout with html2canvas and place
// each block on an A4 page with jsPDF. Blocks are marked with `data-pdf-block`
// so sections never get cut in half.
//
// Both libraries are loaded dynamically so they stay out of the initial bundle.

const A4 = { width: 595.28, height: 841.89 } // points
const MARGIN = 28
const BLOCK_GAP = 6

function slugify(value) {
  return String(value || 'loan-application')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'loan-application'
}

async function capture(element) {
  const { default: html2canvas } = await import('html2canvas')
  return html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#ffffff',
    windowWidth: element.scrollWidth,
    ignoreElements: (node) => node?.classList?.contains('no-print'),
  })
}

/**
 * Download the paper element as a paginated A4 PDF.
 * @param {HTMLElement} paper - element containing the letterhead/sections
 * @param {string} [fileName]
 */
export async function downloadFormAsPdf(paper, fileName) {
  if (!paper) throw new Error('Nothing to export')
  const { jsPDF } = await import('jspdf')

  const pdf = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait' })
  const contentWidth = A4.width - MARGIN * 2
  const contentHeight = A4.height - MARGIN * 2

  const blocks = Array.from(paper.querySelectorAll('[data-pdf-block]'))
  const targets = blocks.length ? blocks : [paper]

  let cursorY = MARGIN
  let pageCount = 1

  for (const block of targets) {
    // Skip genuinely empty blocks (e.g. conditionals that rendered nothing).
    if (!block.offsetHeight) continue

    const canvas = await capture(block)
    if (!canvas.width || !canvas.height) continue

    let drawWidth = contentWidth
    let drawHeight = (canvas.height / canvas.width) * drawWidth

    // A single oversized block is scaled down rather than cut in half.
    if (drawHeight > contentHeight) {
      drawHeight = contentHeight
      drawWidth = (canvas.width / canvas.height) * drawHeight
    }

    if (cursorY + drawHeight > A4.height - MARGIN) {
      pdf.addPage()
      pageCount += 1
      cursorY = MARGIN
    }

    const x = MARGIN + (contentWidth - drawWidth) / 2
    const image = canvas.toDataURL('image/jpeg', 0.94)
    pdf.addImage(image, 'JPEG', x, cursorY, drawWidth, drawHeight, undefined, 'FAST')
    cursorY += drawHeight + BLOCK_GAP
  }

  // Page numbers in the footer area.
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(8)
    pdf.setTextColor(120, 130, 145)
    pdf.text(
      `Page ${page} of ${pageCount} · Generated ${new Date().toLocaleString()}`,
      MARGIN,
      A4.height - 14,
    )
  }

  pdf.save(`${slugify(fileName)}.pdf`)
}

/** Print the current page. The print stylesheet hides wizard chrome. */
export function printForm() {
  if (typeof window !== 'undefined') window.print()
}
