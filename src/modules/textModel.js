export const STOPWORDS = new Set('a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not now of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up us very was we were what when where which while who whom why will with would you your yours etc per via within including include includes using use used able'.split(' '))

export const GENERIC_WORDS = new Set('work working team teams ability strong looking candidate candidates role position job required requirement requirements responsibilities responsibility experience years year skills skill knowledge good excellent must preferred plus equivalent related relevant opportunity company join seeking ideal duties qualifications qualification description degree bachelor master successful minimum highly need needed new best well high make ensure provide providing support help'.split(' '))

export const SECTION_ALIASES = {
  summary: ['summary', 'professional summary', 'profile', 'professional profile', 'objective', 'career objective', 'about me', 'personal statement', 'career summary'],
  education: ['education', 'academic background', 'academic qualifications', 'qualifications', 'educational background', 'education and training'],
  experience: ['experience', 'work experience', 'professional experience', 'employment history', 'work history', 'teaching experience', 'employment', 'internships', 'internship experience'],
  skills: ['skills', 'technical skills', 'key skills', 'core competencies', 'skills and tools', 'core skills', 'professional skills', 'soft skills'],
  projects: ['projects', 'academic projects', 'personal projects', 'key projects', 'project experience'],
  certifications: ['certifications', 'certificates', 'licenses', 'licenses and certifications', 'courses', 'training', 'courses and certifications'],
}

const ACTION_VERBS = 'developed built designed led managed created implemented taught improved increased reduced analyzed coordinated delivered organized trained launched mentored collaborated achieved supported conducted prepared planned presented researched optimized maintained established evaluated instructed tutored assisted produced wrote resolved supervised introduced automated tested deployed'.split(' ')

export function tokenize(text) {
  return text.toLowerCase().match(/[a-z0-9][a-z0-9+#.]*[a-z0-9+#]|[a-z0-9]/g) || []
}

// Light stemmer: removes common endings so "managed" and "managing" match
export function stem(word) {
  let w = word
  if (w.length > 4) {
    if (w.endsWith('ies')) w = `${w.slice(0, -3)}y`
    else if (w.endsWith('ing')) w = w.slice(0, -3)
    else if (w.endsWith('ed')) w = w.slice(0, -2)
    else if (w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1)
  }
  return w.length > 3 ? w.replace(/e$/, '') : w
}

const ACTION_STEMS = new Set(ACTION_VERBS.map(stem))

function isContentWord(token) {
  return token.length > 2 && !/^\d/.test(token) && !STOPWORDS.has(token) && !GENERIC_WORDS.has(token)
}

export function contentStems(text) {
  return [...new Set(tokenize(text).filter(isContentWord).map(stem))]
}

export function buildStemText(text) {
  return ` ${tokenize(text).map(stem).join(' ')} `
}

export function hasTerm(stemText, key) {
  return stemText.includes(` ${key} `)
}

function countInto(map, key, term) {
  const entry = map.get(key) || { term, key, count: 0 }
  entry.count += 1
  map.set(key, entry)
}

// Frequency-based keywords: single words plus repeated two-word phrases
export function extractKeywords(text, limit = 20) {
  const tokens = tokenize(text)
  const words = new Map()
  const phrases = new Map()
  tokens.forEach((token, i) => {
    if (!isContentWord(token)) return
    countInto(words, stem(token), token)
    const next = tokens[i + 1]
    if (next && isContentWord(next)) countInto(phrases, `${stem(token)} ${stem(next)}`, `${token} ${next}`)
  })
  const repeated = [...phrases.values()].filter((p) => p.count >= 2)
  const covered = new Set(repeated.flatMap((p) => p.key.split(' ').map((k) => `${k}|${p.count}`)))
  const singles = [...words.values()].filter((w) => !covered.has(`${w.key}|${w.count}`))
  return [...repeated, ...singles].sort((a, b) => b.count - a.count || a.term.localeCompare(b.term)).slice(0, limit)
}

// Cosine similarity of word-frequency vectors, from 0 to 1
export function cosineSimilarity(textA, textB) {
  const vector = (text) => {
    const map = new Map()
    tokenize(text).filter(isContentWord).forEach((t) => map.set(stem(t), (map.get(stem(t)) || 0) + 1))
    return map
  }
  const a = vector(textA)
  const b = vector(textB)
  let dot = 0
  a.forEach((value, key) => { dot += value * (b.get(key) || 0) })
  const norm = (m) => Math.sqrt([...m.values()].reduce((sum, v) => sum + v * v, 0))
  const denominator = norm(a) * norm(b)
  return denominator ? dot / denominator : 0
}

function headingKey(line) {
  const clean = line.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim()
  if (!clean || clean.length > 40) return null
  return Object.keys(SECTION_ALIASES).find((key) => SECTION_ALIASES[key].includes(clean)) || null
}

// Finds standard section headings and the text under each one
export function detectSections(text) {
  const lines = text.split('\n')
  const headings = lines.map((line, index) => ({ index, key: headingKey(line), heading: line.trim() })).filter((h) => h.key)
  const result = {}
  Object.keys(SECTION_ALIASES).forEach((key) => {
    const first = headings.find((h) => h.key === key)
    if (!first) return void (result[key] = { found: false, heading: '', body: '' })
    const next = headings.find((h) => h.index > first.index)
    const body = lines.slice(first.index + 1, next ? next.index : lines.length).join('\n').trim()
    result[key] = { found: true, heading: first.heading, body }
  })
  return result
}

export function extractContacts(text) {
  const email = (text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [''])[0]
  const phone = (text.match(/\+?\d[\d\s().-]{7,}\d/g) || []).find((p) => {
    const digits = p.replace(/\D/g, '').length
    return digits >= 9 && digits <= 15
  }) || ''
  const profile = (text.match(/(?:linkedin\.com|github\.com|behance\.net|portfolio|https?:\/\/)\S*/i) || [''])[0]
  return { email, phone, profile }
}

export function countActionVerbs(text) {
  const found = new Set(tokenize(text).map(stem).filter((s) => ACTION_STEMS.has(s)))
  return found.size
}

export function countQuantified(text) {
  const pattern = /\d+(?:\.\d+)?\s?(?:%|percent|\+)|[$]\s?\d+|\b\d{2,}\s+(?:students|users|clients|projects|customers|members|employees|people|learners)/gi
  return (text.match(pattern) || []).length
}

// Years of experience from date ranges, months and "N years" statements
export function estimateYears(text) {
  const now = new Date().getFullYear()
  let ranges = 0
  for (const m of text.matchAll(/\b((?:19|20)\d{2})\s*(?:-|–|—|to)\s*(?:[a-z]{3,9}\.?\s+)?((?:19|20)\d{2}|present|current|now)\b/gi)) {
    const end = /\d/.test(m[2]) ? Number(m[2]) : now
    if (end >= Number(m[1]) && end - Number(m[1]) <= 40) ranges += end - Number(m[1])
  }
  for (const m of text.matchAll(/(\d+(?:\.\d+)?)\s*\+?\s*months?\b/gi)) ranges += Number(m[1]) / 12
  const stated = [...text.matchAll(/(\d+(?:\.\d+)?)\s*\+?\s*years?\b/gi)].map((m) => Number(m[1]))
  return Math.round(Math.max(ranges, ...stated, 0) * 10) / 10
}

// 0 none, 1 diploma/intermediate, 2 bachelor, 3 master, 4 doctorate
export function detectEducationLevel(text) {
  const t = text.toLowerCase()
  if (/\b(ph\.?d|doctorate|doctoral)\b/.test(t)) return 4
  if (/\b(master['’]?s?|msc|m\.sc|mba|m\.?phil|ms\s+(?:in|degree|computer|software|cs|it))\b/.test(t)) return 3
  if (/\b(bachelor['’]?s?|bsc|b\.sc|bs|ba|b\.a|b\.?tech|bba|undergraduate|bscs|bsit)\b/.test(t)) return 2
  if (/\b(diploma|associate degree|intermediate|fsc|hssc|a-levels?)\b/.test(t)) return 1
  return 0
}
