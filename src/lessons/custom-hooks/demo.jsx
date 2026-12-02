import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const heroes = [
  'Thor Odinson', 'Tony Stark', 'Steve Rogers', 'Natasha Romanoff', 'Bruce Banner',
  'Wanda Maximoff', 'Peter Parker', 'Carol Danvers', 'Stephen Strange', 'Sam Wilson',
]

// Custom hook 1: a value that only updates after `delay` ms without changes.
function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)   // each change cancels the previous timer
  }, [value, delay])

  return debounced
}

// Custom hook 2: pretends to call a search API whenever `query` changes.
function useHeroSearch(query) {
  const [requests, setRequests] = useState([])

  useEffect(() => {
    if (query.trim() === '') return
    // A real app would fetch('/api/heroes?q=' + query) here.
    setRequests(current => [...current, query])
  }, [query])

  const results = query.trim() === ''
    ? []
    : heroes.filter(hero => hero.toLowerCase().includes(query.trim().toLowerCase()))

  return { requests, results }
}

function SearchPanel({ title, code, query }) {
  const { requests, results } = useHeroSearch(query)

  return (
    <fieldset className="min-w-0 space-y-2 rounded-lg border p-3">
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      <p className="font-mono text-xs text-muted-foreground">{code}</p>
      <p className="text-sm">
        Requests sent: <strong className="text-2xl tabular-nums">{requests.length}</strong>
      </p>
      <ul aria-label="Requests sent" className="flex flex-wrap gap-1">
        {requests.slice(-8).map((request, index) => (
          <li key={index} className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">?q={request}</li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">
        Results: {results.length > 0 ? results.join(', ') : 'none'}
      </p>
    </fieldset>
  )
}

function InstantPanel({ query }) {
  return <SearchPanel title="Every keystroke" code="useHeroSearch(query)" query={query} />
}

function DebouncedPanel({ query }) {
  const debouncedQuery = useDebouncedValue(query, 500)
  return <SearchPanel title="Debounced" code="useHeroSearch(useDebouncedValue(query, 500))" query={debouncedQuery} />
}

export function CustomHooks() {
  const [query, setQuery] = useState('')
  const [round, setRound] = useState(0)

  function clear() {
    setQuery('')
    setRound(current => current + 1)   // new keys remount the panels with fresh hook state
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Input
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search heroes, e.g. thor"
          className="max-w-xs"
        />
        <Button variant="ghost" onClick={clear}>Clear</Button>
      </div>
      <div role="status" className="grid gap-4 sm:grid-cols-2">
        <InstantPanel key={'instant-' + round} query={query} />
        <DebouncedPanel key={'debounced-' + round} query={query} />
      </div>
    </div>
  )
}
