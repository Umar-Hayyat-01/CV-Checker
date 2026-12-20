import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { extractText, validateFile } from '@/modules/cvExtractor'

const CvContext = createContext(null)

const EMPTY = { file: null, fileName: '', previewUrl: '', text: '', method: '', status: 'idle', progress: 0, progressLabel: '' }

export function CvProvider({ children }) {
  const [cv, setCv] = useState(EMPTY)
  const [error, setError] = useState('')
  const runId = useRef(0)

  useEffect(() => () => {
    if (cv.previewUrl) URL.revokeObjectURL(cv.previewUrl)
  }, [cv.previewUrl])

  const loadFile = useCallback(async (file) => {
    const problem = validateFile(file)
    if (problem) return setError(problem)
    const id = (runId.current += 1)
    setError('')
    setCv({ ...EMPTY, file, fileName: file.name, previewUrl: URL.createObjectURL(file), status: 'reading' })
    const onProgress = (progress, progressLabel) => {
      if (id === runId.current) setCv((current) => ({ ...current, progress, progressLabel }))
    }
    try {
      const { text, method } = await extractText(file, onProgress)
      if (id !== runId.current) return
      if (!text) throw new Error('No readable text was found in this file.')
      setCv((current) => ({ ...current, text, method, status: 'done' }))
    } catch (err) {
      if (id !== runId.current) return
      setError(err.message || 'This file could not be read. It may be corrupted.')
      setCv((current) => ({ ...current, status: 'failed' }))
    }
  }, [])

  const restoreText = useCallback((fileName, text) => {
    runId.current += 1
    setError('')
    setCv({ ...EMPTY, fileName, text, method: 'Saved analysis', status: 'done' })
  }, [])

  const removeFile = useCallback(() => {
    runId.current += 1
    setError('')
    setCv(EMPTY)
  }, [])

  return <CvContext.Provider value={{ ...cv, error, loadFile, restoreText, removeFile }}>{children}</CvContext.Provider>
}

export const useCv = () => useContext(CvContext)
