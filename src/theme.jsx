import { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

const ThemeContext = createContext(null)
const themeKey = 'react-playground.theme'

function readTheme() {
  try {
    return window.localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readTheme)

  function toggleTheme() {
    setTheme(current => current === 'dark' ? 'light' : 'dark')
  }

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    try {
      window.localStorage.setItem(themeKey, theme)
    } catch {
      // The toggle still works for this visit when storage is unavailable.
    }
  }, [theme])

  return (
    // React 19 lets you render the context itself as the provider.
    // Older code writes <ThemeContext.Provider value={...}>, which still works.
    <ThemeContext value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext>
  )
}

export function useTheme() {
  const value = useContext(ThemeContext)
  if (value === null) throw new Error('useTheme must be used within a ThemeProvider')
  return value
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={theme === 'dark'}
      onClick={toggleTheme}
      className="aria-pressed:border-ring aria-pressed:text-primary"
    >
      Dark mode
    </Button>
  )
}
