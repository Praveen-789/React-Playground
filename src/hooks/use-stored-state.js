import { useEffect, useState } from 'react'

// Like useState, but the value is saved to localStorage as JSON.
// `parse` receives the saved value (or undefined when nothing is saved)
// and returns a valid initial state, so stale or broken data is ignored.
export function useStoredState(key, parse) {
  // Lazy initializer: storage is read once, on the first render only.
  const [value, setValue] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key)
      return parse(saved === null ? undefined : JSON.parse(saved))
    } catch {
      return parse(undefined)
    }
  })

  // Sync with an external system (browser storage) after each change.
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // The app still works for this visit when storage is unavailable.
    }
  }, [key, value])

  return [value, setValue]
}
