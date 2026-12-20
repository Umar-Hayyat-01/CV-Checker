import { createContext, useContext, useEffect, useState } from 'react'
import { loadItem, saveItem } from '@/modules/storage'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => loadItem('cv-theme', 'light'))

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveItem('cv-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)
