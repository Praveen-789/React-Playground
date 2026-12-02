import { useState } from 'react'
import { Button } from '@/components/ui/button'

const heroes = [
  { id: 'steve', name: 'Steve' },
  { id: 'tony', name: 'Tony' },
  { id: 'natasha', name: 'Natasha' },
]

// Controlled card: shows what it's told (props) and reports clicks up (callback).
function HeroCard({ hero, isLeader, onSelect }) {
  return (
    <li className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
      <span>
        {hero.name}
        {isLeader && <strong className="ml-2 text-primary">Leader</strong>}
      </span>
      <Button size="sm" variant="outline" onClick={onSelect} disabled={isLeader}>Make leader</Button>
    </li>
  )
}

// ❌ Each card owns its own state, so the cards can't coordinate.
function SelfManagedCard({ hero }) {
  const [isLeader, setIsLeader] = useState(false)
  return <HeroCard hero={hero} isLeader={isLeader} onSelect={() => setIsLeader(true)} />
}

export function LiftingStateUp() {
  // ✅ The closest common parent owns the decision.
  const [leaderId, setLeaderId] = useState(null)
  const [round, setRound] = useState(0)
  const leader = heroes.find(hero => hero.id === leaderId)

  function reset() {
    setLeaderId(null)
    setRound(current => current + 1)   // a new key remounts the self-managed cards
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="min-w-0 space-y-2 rounded-lg border p-3">
          <legend className="px-1 text-sm font-semibold">State in each card</legend>
          <ul key={round} className="space-y-2">
            {heroes.map(hero => <SelfManagedCard key={hero.id} hero={hero} />)}
          </ul>
          <p className="text-sm text-muted-foreground">The parent can’t tell who leads: the state is hidden inside each card.</p>
        </fieldset>
        <fieldset className="min-w-0 space-y-2 rounded-lg border p-3">
          <legend className="px-1 text-sm font-semibold">State lifted to the parent</legend>
          <ul className="space-y-2">
            {heroes.map(hero => (
              <HeroCard
                key={hero.id}
                hero={hero}
                isLeader={hero.id === leaderId}
                onSelect={() => setLeaderId(hero.id)}
              />
            ))}
          </ul>
          <p role="status" className="text-sm">
            Mission leader: <strong>{leader ? leader.name : 'none yet'}</strong>
          </p>
        </fieldset>
      </div>
      <Button variant="ghost" onClick={reset}>Reset</Button>
    </div>
  )
}
