import { buildStemText, contentStems, cosineSimilarity, detectEducationLevel, extractKeywords, hasTerm } from './textModel.js'
import { findSkills } from './skillAnalyzer.js'

const WEIGHTS = { skills: 40, keywords: 20, requirements: 20, experience: 10, qualification: 10 }
const MIN_JOB_WORDS = 8
const FULL_LINE = 0.6
const PARTIAL_LINE = 0.3
const LEVEL_NAMES = ['none', 'diploma', 'bachelor', 'master', 'doctorate']

function requirementLines(jobText) {
  return jobText
    .split(/\n|(?<=[.;])\s+/)
    .map((line) => line.replace(/^[\s\-•*▪●]+|^\d+[.)]\s+/, '').trim())
    .filter((line) => line.length >= 20)
    .map((text) => ({ text, stems: contentStems(text) }))
    .filter((line) => line.stems.length >= 2)
    .slice(0, 30)
}

function requiredYears(jobText) {
  if (!/experience/i.test(jobText)) return 0
  const match = jobText.match(/(\d+)\s*\+?\s*(?:years?|yrs?)/i)
  return match ? Number(match[1]) : 0
}

export function analyzeJob(cvText, jobText, cvYears) {
  if (jobText.trim().split(/\s+/).length < MIN_JOB_WORDS) return null
  const cvStemText = buildStemText(cvText)
  const cvStemSet = new Set(contentStems(cvText))
  const cvSkillNames = new Set(findSkills(cvText).map((s) => s.name))
  const required = findSkills(jobText)
  const matchingSkills = required.filter((s) => cvSkillNames.has(s.name))
  const missingSkills = required.filter((s) => !cvSkillNames.has(s.name))

  const skillNames = new Set(required.map((s) => s.name.toLowerCase()))
  const keywords = extractKeywords(jobText, 25).filter((k) => !skillNames.has(k.term))
  const matchedKeywords = keywords.filter((k) => hasTerm(cvStemText, k.key))
  const missingKeywords = keywords.filter((k) => !hasTerm(cvStemText, k.key))

  const lines = requirementLines(jobText).map((line) => {
    const missing = line.stems.filter((s) => !cvStemSet.has(s))
    return { text: line.text, coverage: 1 - missing.length / line.stems.length, missingTerms: missing }
  })
  const partialRequirements = lines.filter((l) => l.coverage >= PARTIAL_LINE && l.coverage < FULL_LINE)
  const unmetRequirements = lines.filter((l) => l.coverage < PARTIAL_LINE)
  const metRequirements = lines.filter((l) => l.coverage >= FULL_LINE)

  const needYears = requiredYears(jobText)
  const needLevel = detectEducationLevel(jobText)
  const cvLevel = detectEducationLevel(cvText)

  const parts = [
    { key: 'skills', label: 'Required skills', value: required.length ? (matchingSkills.length / required.length) * 100 : null, note: required.length ? `${matchingSkills.length} of ${required.length} required skills found` : 'No known skills found in the job description' },
    { key: 'keywords', label: 'Job keywords', value: keywords.length ? (matchedKeywords.length / keywords.length) * 100 : null, note: `${matchedKeywords.length} of ${keywords.length} job keywords found` },
    { key: 'requirements', label: 'Responsibilities and requirements', value: lines.length ? (lines.reduce((s, l) => s + l.coverage, 0) / lines.length) * 100 : null, note: `${metRequirements.length} met, ${partialRequirements.length} partial, ${unmetRequirements.length} not met` },
    { key: 'experience', label: 'Years of experience', value: needYears ? Math.min(1, cvYears / needYears) * 100 : null, note: needYears ? `Job asks for ${needYears}+ years, CV shows about ${cvYears}` : 'No years requirement found' },
    { key: 'qualification', label: 'Qualification level', value: needLevel ? Math.min(1, cvLevel / needLevel) * 100 : null, note: needLevel ? `Job asks for ${LEVEL_NAMES[needLevel]}, CV shows ${LEVEL_NAMES[cvLevel]}` : 'No degree requirement found' },
  ].map((p) => ({ ...p, weight: WEIGHTS[p.key], value: p.value === null ? null : Math.round(p.value) }))

  const active = parts.filter((p) => p.value !== null)
  const totalWeight = active.reduce((s, p) => s + p.weight, 0)
  const score = totalWeight ? Math.round(active.reduce((s, p) => s + p.value * p.weight, 0) / totalWeight) : 0

  const suggestions = [
    ...missingSkills.slice(0, 5).map((s) => `The job asks for ${s.name}. Add it with a real example only if you have used it.`),
    ...partialRequirements.slice(0, 3).map((l) => `Address this requirement more directly: "${l.text.slice(0, 90)}"`),
    ...(missingKeywords.length ? [`Use the job's wording where it is accurate: ${missingKeywords.slice(0, 6).map((k) => k.term).join(', ')}.`] : []),
    ...(needYears && cvYears < needYears ? [`The job asks for ${needYears}+ years. Show the dates of each role clearly so your experience is counted.`] : []),
    ...(needLevel > cvLevel ? [`The job asks for a ${LEVEL_NAMES[needLevel]} level qualification. Make sure your highest qualification is easy to find.`] : []),
  ]

  return {
    score,
    breakdown: parts,
    requiredSkills: required,
    matchingSkills,
    missingSkills,
    partialRequirements,
    unmetRequirements,
    metRequirementCount: metRequirements.length,
    matchedKeywords,
    missingKeywords,
    similarity: Math.round(cosineSimilarity(cvText, jobText) * 100),
    experience: { required: needYears, cv: cvYears, value: parts[3].value },
    qualification: { required: LEVEL_NAMES[needLevel], cv: LEVEL_NAMES[cvLevel], value: parts[4].value },
    suggestions,
  }
}

