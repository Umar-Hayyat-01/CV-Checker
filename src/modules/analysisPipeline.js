import { analyzeAts } from './atsAnalyzer.js'
import { analyzeJob } from './jobMatcher.js'
import { analyzeSkills } from './skillAnalyzer.js'
import { decide } from './decisionModel.js'
import { estimateYears, extractKeywords } from './textModel.js'

const KEYWORD_LIMIT = 15

function unique(list) {
  return [...new Set(list)]
}

// Runs every model on the CV text and returns one result object
export function runAnalysis(cvText, jobText = '') {
  const ats = analyzeAts(cvText)
  const cvYears = estimateYears(ats.experienceText || cvText)
  const job = analyzeJob(cvText, jobText, cvYears)
  const skills = analyzeSkills(cvText, job ? job.requiredSkills : [])
  const decision = decide({ ats, job, skills })
  const { experienceText, ...atsResult } = ats

  const strengths = unique([
    ...ats.strengths,
    ...(skills.detected.length ? [`${skills.detected.length} skills found with evidence in the CV`] : []),
    ...(job && job.matchingSkills.length ? [`Matches ${job.matchingSkills.length} required skills: ${job.matchingSkills.map((s) => s.name).join(', ')}`] : []),
  ])
  const weaknesses = unique([
    ...ats.problems,
    ...(job ? job.missingSkills.map((s) => `Required skill not found: ${s.name}`) : []),
    ...(job ? job.unmetRequirements.slice(0, 3).map((l) => `Requirement not covered: ${l.text.slice(0, 90)}`) : []),
  ])
  const suggestions = unique([...ats.recommendations, ...(job ? job.suggestions : [])])

  return {
    createdAt: new Date().toISOString(),
    scores: { overall: decision.overall, ats: ats.score, job: job ? job.score : null, skills: skills.coverage },
    ats: atsResult,
    job,
    skills,
    decision,
    keywords: extractKeywords(cvText, KEYWORD_LIMIT),
    cvYears,
    strengths,
    weaknesses,
    suggestions,
  }
}
