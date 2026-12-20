import { SKILLS, SKILL_CATEGORIES } from './skillsData.js'

const TARGET_SKILLS = 10
const EVIDENCE_LENGTH = 140

function findEvidence(lines, skill) {
  const line = lines.find((l) => skill.pattern.test(l))
  return line ? line.trim().slice(0, EVIDENCE_LENGTH) : ''
}

// A skill is only reported when its name appears in the text
export function findSkills(text, withEvidence = false) {
  const lines = withEvidence ? text.split('\n') : []
  return SKILLS.filter((skill) => skill.pattern.test(text)).map(({ name, category, group }) => {
    const skill = SKILLS.find((s) => s.name === name)
    return { name, category, group, evidence: withEvidence ? findEvidence(lines, skill) : '' }
  })
}

export function analyzeSkills(cvText, requiredSkills = []) {
  const detected = findSkills(cvText, true)
  const byCategory = Object.fromEntries(Object.keys(SKILL_CATEGORIES).map((key) => [key, detected.filter((s) => s.category === key)]))
  const detectedNames = new Set(detected.map((s) => s.name))
  const matching = requiredSkills.filter((s) => detectedNames.has(s.name))
  const missing = requiredSkills.filter((s) => !detectedNames.has(s.name))
  const hasJob = requiredSkills.length > 0
  const coverage = hasJob ? (matching.length / requiredSkills.length) * 100 : Math.min(100, (detected.length / TARGET_SKILLS) * 100)
  return {
    detected,
    byCategory,
    counts: Object.keys(SKILL_CATEGORIES).map((key) => ({ name: SKILL_CATEGORIES[key], value: byCategory[key].length })),
    matching,
    missing,
    coverage: Math.round(coverage),
    basis: hasJob ? 'job' : 'general',
    target: TARGET_SKILLS,
  }
}
