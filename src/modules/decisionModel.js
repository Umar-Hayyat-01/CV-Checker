const WEIGHTS_WITH_JOB = { ats: 25, job: 35, skills: 20, experience: 10, qualification: 10 }
const WEIGHTS_GENERAL = { ats: 60, skills: 40 }

const HIGHLY_SCORE = 80
const RECOMMENDED_SCORE = 65
const REVIEW_SCORE = 40
const HIGHLY_MAX_MISSING = 0.2
const RECOMMENDED_MAX_MISSING = 0.4
const MIN_ATS_FOR_HIGHLY = 70

// Combines the analysis results with fixed weights and rules
export function decide({ ats, job, skills }) {
  const parts = job
    ? { ats: ats.score, job: job.score, skills: skills.coverage, experience: job.experience.value, qualification: job.qualification.value }
    : { ats: ats.score, skills: skills.coverage }
  const weights = job ? WEIGHTS_WITH_JOB : WEIGHTS_GENERAL
  const active = Object.keys(parts).filter((key) => parts[key] !== null && parts[key] !== undefined)
  const totalWeight = active.reduce((sum, key) => sum + weights[key], 0)
  const overall = Math.round(active.reduce((sum, key) => sum + parts[key] * weights[key], 0) / totalWeight)

  const required = job ? job.requiredSkills.length : 0
  const missingRatio = required ? job.missingSkills.length / required : 0

  let decision = 'Needs Improvement'
  if (overall < REVIEW_SCORE || missingRatio > 0.6) decision = 'Not Suitable for This Job'
  else if (overall >= HIGHLY_SCORE && missingRatio <= HIGHLY_MAX_MISSING && ats.score >= MIN_ATS_FOR_HIGHLY) decision = 'Highly Recommended'
  else if (overall >= RECOMMENDED_SCORE && missingRatio <= RECOMMENDED_MAX_MISSING) decision = 'Recommended'

  const reasons = [
    { positive: ats.status === 'Pass', title: `ATS compatibility: ${ats.status}`, evidence: `ATS score ${ats.score}/100. ${ats.missingSections.length ? `Missing sections: ${ats.missingSections.join(', ')}.` : 'All main sections were found.'}` },
    { positive: skills.coverage >= 60, title: `Skill coverage: ${skills.coverage}%`, evidence: job ? `${skills.matching.length} of ${required} skills required by the job were found in the CV.` : `${skills.detected.length} skills were found in the CV (target ${skills.target}).` },
  ]
  if (job) {
    reasons.push({ positive: job.score >= 60, title: `Job match: ${job.score}%`, evidence: job.breakdown.filter((p) => p.value !== null).map((p) => `${p.label}: ${p.value}%`).join('. ') })
    if (job.missingSkills.length) reasons.push({ positive: missingRatio <= RECOMMENDED_MAX_MISSING, title: `${job.missingSkills.length} required skills missing`, evidence: `Missing: ${job.missingSkills.map((s) => s.name).join(', ')}.` })
    if (job.experience.required) reasons.push({ positive: job.experience.value >= 100, title: 'Relevant experience', evidence: `Job asks for ${job.experience.required}+ years. The CV shows about ${job.experience.cv} years.` })
    if (job.qualification.value !== null) reasons.push({ positive: job.qualification.value >= 100, title: 'Qualifications', evidence: `Job asks for ${job.qualification.required}. The CV shows ${job.qualification.cv}.` })
  } else {
    reasons.push({ positive: false, title: 'No job description added', evidence: 'The decision only reflects general CV quality. Add a job description for a job-specific decision.' })
  }

  return { decision, overall, parts, weights, jobSpecific: Boolean(job), missingRatio: Math.round(missingRatio * 100), reasons }
}
