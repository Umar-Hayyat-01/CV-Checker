const MARGIN = 18
const PAGE_WIDTH = 210
const PAGE_HEIGHT = 297
const LINE_HEIGHT = 5.2
const CHARCOAL = [43, 43, 46]
const GRAY = [107, 107, 115]

function plain(text) {
  return String(text).replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '')
}

export function buildSummaryText(result, fileName) {
  const { scores, decision, ats, job, skills } = result
  const lines = [
    `CV analysis: ${fileName || 'CV'}`,
    `Final decision: ${decision.decision}`,
    `Overall score: ${scores.overall}/100`,
    `ATS score: ${scores.ats}/100 (${ats.status})`,
    `Job match: ${scores.job === null ? 'no job description' : `${scores.job}%`}`,
    `Skill coverage: ${scores.skills}%`,
    '',
    `Skills found: ${skills.detected.map((s) => s.name).join(', ') || 'none'}`,
  ]
  if (job) lines.push(`Missing required skills: ${job.missingSkills.map((s) => s.name).join(', ') || 'none'}`)
  lines.push('', 'Strengths:', ...result.strengths.map((s) => `- ${s}`), '', 'Weaknesses:', ...result.weaknesses.map((s) => `- ${s}`), '', 'Suggestions:', ...result.suggestions.map((s) => `- ${s}`))
  return lines.join('\n')
}

export async function buildReport(result, fileName) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const width = PAGE_WIDTH - MARGIN * 2
  let y = MARGIN

  const ensureSpace = (height) => {
    if (y + height > PAGE_HEIGHT - MARGIN) {
      doc.addPage()
      y = MARGIN
    }
  }

  const write = (text, { size = 10, bold = false, color = CHARCOAL, indent = 0, gap = 0 } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(size)
    doc.setTextColor(...color)
    doc.splitTextToSize(plain(text), width - indent).forEach((line) => {
      ensureSpace(LINE_HEIGHT)
      doc.text(line, MARGIN + indent, y)
      y += LINE_HEIGHT * (size / 10)
    })
    y += gap
  }

  const heading = (text) => {
    ensureSpace(14)
    y += 4
    write(text, { size: 13, bold: true, gap: 1 })
    doc.setDrawColor(200, 200, 205)
    doc.line(MARGIN, y - 2, PAGE_WIDTH - MARGIN, y - 2)
    y += 2
  }

  const list = (items, empty = 'None') => {
    if (!items.length) return write(empty, { color: GRAY })
    items.forEach((item) => write(`- ${item}`, { indent: 3 }))
  }

  const { scores, decision, ats, job, skills } = result
  write('CV Analysis Report', { size: 20, bold: true, gap: 2 })
  write(`File: ${fileName || 'CV'}`, { color: GRAY })
  write(`Date: ${new Date(result.createdAt).toLocaleString()}`, { color: GRAY, gap: 2 })

  heading('Final decision')
  write(decision.decision, { size: 14, bold: true, gap: 1 })
  write(`Overall score ${scores.overall}/100 | ATS ${scores.ats}/100 (${ats.status}) | Job match ${scores.job === null ? 'not provided' : `${scores.job}%`} | Skill coverage ${scores.skills}%`)
  y += 2
  decision.reasons.forEach((r) => write(`${r.title}. ${r.evidence}`, { indent: 3 }))

  heading('ATS checks')
  ats.checks.forEach((c) => write(`${c.label}: ${c.earned}/${c.max} - ${c.note}`, { indent: 3 }))
  write('Missing sections', { bold: true })
  list(ats.missingSections)

  if (job) {
    heading('Job match')
    job.breakdown.filter((p) => p.value !== null).forEach((p) => write(`${p.label}: ${p.value}% - ${p.note}`, { indent: 3 }))
    write('Matching skills', { bold: true })
    list(job.matchingSkills.map((s) => s.name))
    write('Missing skills', { bold: true })
    list(job.missingSkills.map((s) => s.name))
    write('Missing keywords', { bold: true })
    list(job.missingKeywords.slice(0, 12).map((k) => k.term))
  }

  heading('Skills found in the CV')
  Object.entries(skills.byCategory).forEach(([category, items]) => {
    write(category.charAt(0).toUpperCase() + category.slice(1), { bold: true })
    list(items.map((s) => `${s.name}${s.evidence ? ` (${s.evidence.slice(0, 70)})` : ''}`))
  })

  heading('Strengths')
  list(result.strengths)
  heading('Weaknesses')
  list(result.weaknesses)
  heading('Improvement suggestions')
  list(result.suggestions)
  return doc
}

export async function downloadReport(result, fileName) {
  const doc = await buildReport(result, fileName)
  const base = (fileName || 'cv').replace(/\.[^.]+$/, '').replace(/[^a-z0-9-_]/gi, '-')
  doc.save(`cv-analysis-${base}.pdf`)
}
