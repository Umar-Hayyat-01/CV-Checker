const BASE_URL = 'https://openrouter.ai/api/v1'
export const TEXT_MODEL = '~recursive/flint-latest:free'
export const DECISION_MODEL = 'langchain/raven-1:free'
const MAX_CHARS = 6000

async function post(path, apiKey, body) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`The AI request failed (status ${response.status}). Check your API key and try again.`)
  return response.json()
}

function buildState(cvText, jobText) {
  const job = jobText ? `\n\nJob description:\n${jobText.slice(0, MAX_CHARS)}` : ''
  return `CV:\n${cvText.slice(0, MAX_CHARS)}${job}`
}

// Text model: written advice on the CV
export async function getAiSuggestions(apiKey, cvText, jobText) {
  const prompt = `${buildState(cvText, jobText)}\n\nGive five short, specific suggestions to improve this CV${jobText ? ' for this job' : ''}. Do not invent skills the candidate does not have.`
  const data = await post('/chat/completions', apiKey, {
    model: TEXT_MODEL,
    messages: [{ role: 'user', content: prompt }],
    reasoning: { enabled: true },
  })
  return data.choices[0].message.content
}

// Decision model: typed answers (probability, choice and score) about the CV
export async function getAiDecision(apiKey, cvText, jobText) {
  const data = await post('/decisions', apiKey, {
    model: DECISION_MODEL,
    state: [{ role: 'user', content: buildState(cvText, jobText) }],
    questions: {
      suitable: { type: 'noul', instructions: jobText ? 'Is this CV suitable for the job?' : 'Is this a strong, complete CV?', criteria: { true: 'Clearly suitable', false: 'Not suitable' } },
      fit: { type: 'choice', instructions: 'How well does the CV fit?', criteria: { strong: 'Most requirements are covered', partial: 'Some requirements are covered', weak: 'Few requirements are covered' } },
      clarity: { type: 'score', instructions: 'How clear and well organised is the CV?', criteria: ['Poor', 'Average', 'Excellent'] },
    },
  })
  return data.answers
}
