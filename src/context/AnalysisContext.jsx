import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { loadItem, saveItem } from '@/modules/storage'
import { runAnalysis } from '@/modules/analysisPipeline'
import { useCv } from './CvContext'

export const AnalysisContext = createContext(null)

const HISTORY_KEY = 'cv-history'
const JOB_KEY = 'cv-job-text'
const MAX_HISTORY = 20

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

export function AnalysisProvider({ children }) {
  const { text, fileName, status, restoreText } = useCv()
  const [jobText, setJobText] = useState(() => loadItem(JOB_KEY, ''))
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [history, setHistory] = useState(() => loadItem(HISTORY_KEY, []))
  const currentId = useRef('')
  const analyzedText = useRef('')

  useEffect(() => saveItem(HISTORY_KEY, history), [history])
  useEffect(() => saveItem(JOB_KEY, jobText), [jobText])

  const run = useCallback((cvText, job, name) => {
    try {
      const next = runAnalysis(cvText, job)
      const id = currentId.current
      setError('')
      setResult(next)
      setHistory((list) => [{ id, createdAt: next.createdAt, fileName: name, cvText, jobText: job, result: next }, ...list.filter((i) => i.id !== id)].slice(0, MAX_HISTORY))
    } catch {
      setError('The analysis could not be completed for this file.')
    }
  }, [])

  useEffect(() => {
    if (!text) {
      analyzedText.current = ''
      currentId.current = ''
      setResult(null)
      return
    }
    if (status === 'done' && text !== analyzedText.current) {
      analyzedText.current = text
      currentId.current = newId()
      run(text, jobText, fileName)
    }
  }, [text, status]) // eslint-disable-line react-hooks/exhaustive-deps

  const analyzeJob = useCallback((job) => {
    setJobText(job)
    run(text, job, fileName)
  }, [text, fileName, run])

  const reanalyze = useCallback(() => run(text, jobText, fileName), [text, jobText, fileName, run])

  const openHistory = useCallback((entry) => {
    analyzedText.current = entry.cvText
    currentId.current = entry.id
    setJobText(entry.jobText)
    setResult(entry.result)
    restoreText(entry.fileName, entry.cvText)
  }, [restoreText])

  const deleteEntry = useCallback((id) => setHistory((list) => list.filter((i) => i.id !== id)), [])
  const clearHistory = useCallback(() => setHistory([]), [])

  const value = { result, error, jobText, history, cvText: text, fileName, analyzeJob, reanalyze, openHistory, deleteEntry, clearHistory }
  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>
}

export const useAnalysis = () => useContext(AnalysisContext)
