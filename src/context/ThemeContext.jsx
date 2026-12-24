import { createContext, useCallback, useMemo } from 'react'
import { useStoredState } from '../hooks/useStoredState.js'
import { keys } from '../model.js'

export const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme, saved] = useStoredState(keys.theme, 'light',
    value => value === 'light' || value === 'dark')
  const toggle = useCallback(() => {
    setTheme(current => current === 'light' ? 'dark' : 'light')
  }, [setTheme])
  const value = useMemo(() => ({ theme, toggle, saved }), [theme, toggle, saved])
  return (
    <ThemeContext.Provider value={value}>
      <div className="shell" data-theme={theme}>{children}</div>
    </ThemeContext.Provider>
  )
}
