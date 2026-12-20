import { useEffect, useState } from 'react'
import { loadItem, saveItem } from '@/modules/storage'

export function useStoredState(key, fallback) {
  const [value, setValue] = useState(() => loadItem(key, fallback))
  useEffect(() => saveItem(key, value), [key, value])
  return [value, setValue]
}
