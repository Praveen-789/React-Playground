import { useState } from 'react'
import { Button } from '@/components/ui/button'

const initialHeroes = [
  { id: 'tony', name: 'Tony', onMission: false },
  { id: 'steve', name: 'Steve', onMission: false },
  { id: 'natasha', name: 'Natasha', onMission: false },
  { id: 'thor', name: 'Thor', onMission: false },
  { id: 'bruce', name: 'Bruce', onMission: false },
]

function Stat({ label, value, warning }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-3xl font-semibold tabular-nums">{value}</p>
      {warning && <p className="text-sm font-semibold text-red-700 dark:text-red-300">{warning}</p>}
    </div>
  )
}

export function DerivedState() {
  const [heroes, setHeroes] = useState(initialHeroes)
  // ❌ A second copy of information that already lives in `heroes`
  const [storedAvailable, setStoredAvailable] = useState(initialHeroes.length)
  // ✅ Calculated from the single source of truth on every render
  const derivedAvailable = heroes.filter(hero => !hero.onMission).length
  const outOfSync = storedAvailable !== derivedAvailable

  function toggleMission(hero) {
    setHeroes(current => current.map(item => item.id === hero.id ? { ...item, onMission: !item.onMission } : item))
    setStoredAvailable(count => hero.onMission ? count + 1 : count - 1)   // must remember to update the copy
  }

  function recallEveryone() {
    setHeroes(current => current.map(hero => ({ ...hero, onMission: false })))
    // Added later by another developer, who forgot to update storedAvailable
  }

  function reset() {
    setHeroes(initialHeroes)
    setStoredAvailable(initialHeroes.length)
  }

  return (
    <div className="space-y-4">
      <div role="status" className="grid gap-3 sm:grid-cols-2">
        <Stat label="Available (stored in state)" value={storedAvailable} warning={outOfSync && 'Out of sync!'} />
        <Stat label="Available (derived during render)" value={derivedAvailable} />
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {heroes.map(hero => (
          <li key={hero.id} className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
            <span>
              {hero.name}{' '}
              <span className={hero.onMission ? 'font-semibold text-primary' : 'text-muted-foreground'}>
                {hero.onMission ? 'On a mission' : 'At base'}
              </span>
            </span>
            <Button size="sm" variant="outline" onClick={() => toggleMission(hero)}>
              {hero.onMission ? 'Recall' : 'Deploy'}
            </Button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button onClick={recallEveryone}>Everyone back to base</Button>
        <Button variant="ghost" onClick={reset}>Reset</Button>
      </div>
    </div>
  )
}
