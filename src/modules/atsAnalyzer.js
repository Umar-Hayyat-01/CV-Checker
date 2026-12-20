import { countActionVerbs, countQuantified, detectSections, extractContacts } from './textModel.js'

const PASS_SCORE = 75
const REVIEW_SCORE = 50

const SECTION_CHECKS = [
  { key: 'summary', label: 'Professional summary', max: 9, tip: 'Add a short summary under a heading such as "Professional Summary".' },
  { key: 'education', label: 'Education section', max: 12, tip: 'Add an "Education" section with degree, institute and years.' },
  { key: 'experience', label: 'Work experience section', max: 14, tip: 'Add a "Work Experience" section. Include internships, teaching or volunteer work if you have no jobs yet.' },
  { key: 'skills', label: 'Skills section', max: 10, tip: 'Add a "Skills" section so ATS software can match keywords quickly.' },
  { key: 'projects', label: 'Projects section', max: 6, tip: 'Add a "Projects" section with what you built and the tools you used.' },
  { key: 'certifications', label: 'Certifications section', max: 4, tip: 'List courses or certificates under a "Certifications" heading.' },
]

function ratio(value, target) {
  return Math.min(1, value / target)
}

function makeCheck(id, label, max, share, note, tip) {
  const earned = Math.round(max * share * 10) / 10
  return { id, label, max, earned, passed: share >= 1, note, tip }
}

export function analyzeAts(cvText) {
  const sections = detectSections(cvText)
  const contacts = extractContacts(cvText)
  const words = cvText.split(/\s+/).filter(Boolean).length
  const lines = cvText.split('\n').filter((l) => l.trim()).length
  const verbs = countActionVerbs(cvText)
  const numbers = countQuantified(cvText)
  const oddChars = (cvText.match(/[^\x20-\x7E\n]/g) || []).length
  const pipes = (cvText.match(/[|]/g) || []).length

  const checks = [
    makeCheck('email', 'Email address', 6, contacts.email ? 1 : 0, contacts.email || 'No email found', 'Add a professional email address at the top of your CV.'),
    makeCheck('phone', 'Phone number', 6, contacts.phone ? 1 : 0, contacts.phone || 'No phone number found', 'Add a phone number with the country code.'),
    makeCheck('profile', 'Online profile', 3, contacts.profile ? 1 : 0, contacts.profile || 'No LinkedIn, GitHub or portfolio link found', 'Add a LinkedIn, GitHub or portfolio link.'),
    ...SECTION_CHECKS.map((s) => makeCheck(s.key, s.label, s.max, sections[s.key].found ? 1 : 0, sections[s.key].found ? `Found heading "${sections[s.key].heading}"` : 'Standard heading not found', s.tip)),
    makeCheck('length', 'CV length', 6, words >= 200 && words <= 900 ? 1 : words >= 120 && words <= 1200 ? 0.5 : 0, `${words} words (best range is 200 to 900)`, 'Keep the CV between 200 and 900 words so it is complete but easy to scan.'),
    makeCheck('structure', 'Readable structure', 5, ratio(lines, 15), `${lines} text lines`, 'Use short lines and bullet points instead of long paragraphs.'),
    makeCheck('format', 'Simple formatting', 4, pipes < 5 && oddChars / Math.max(cvText.length, 1) < 0.02 ? 1 : 0, `${pipes} table separators, ${oddChars} unusual symbols`, 'Avoid tables, columns and decorative symbols. ATS software often reads them in the wrong order.'),
    makeCheck('verbs', 'Action verbs', 8, ratio(verbs, 6), `${verbs} different action verbs (target 6)`, 'Start bullet points with verbs such as "developed", "taught" or "managed".'),
    makeCheck('numbers', 'Measurable results', 7, ratio(numbers, 3), `${numbers} measurable results (target 3)`, 'Add numbers to achievements, for example "taught 40 students" or "raised scores by 15%".'),
  ]

  const score = Math.round(checks.reduce((sum, c) => sum + c.earned, 0))
  const status = score >= PASS_SCORE ? 'Pass' : score >= REVIEW_SCORE ? 'Needs Improvement' : 'Fail'
  const failed = checks.filter((c) => !c.passed)
  const missingSections = SECTION_CHECKS.filter((s) => !sections[s.key].found).map((s) => s.label.replace(' section', ''))

  return {
    score,
    status,
    checks,
    missingSections,
    problems: failed.map((c) => `${c.label}: ${c.note}`),
    recommendations: failed.map((c) => c.tip),
    strengths: checks.filter((c) => c.passed).map((c) => `${c.label}: ${c.note}`),
    stats: { words, lines, verbs, numbers },
    sections: Object.fromEntries(Object.entries(sections).map(([key, s]) => [key, { found: s.found, heading: s.heading }])),
    contacts,
    experienceText: sections.experience.body,
  }
}
