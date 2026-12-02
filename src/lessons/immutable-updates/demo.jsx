import { useState } from 'react'
import { Button } from '@/components/ui/button'

const recruits = ['Thor', 'Bruce', 'Clint', 'Wanda']

function createTeam() {
  return { name: 'Avengers', members: ['Tony', 'Steve'] }
}

export function ImmutableUpdates() {
  // Lazy initializer: each mount gets a fresh object, so mutations never leak between visits.
  const [team, setTeam] = useState(createTeam)

  function addByMutating() {
    const recruit = recruits[team.members.length - 2]
    if (!recruit) return
    team.members.push(recruit)   // ❌ changes the existing array
    setTeam(team)                // same object, so React sees no change
  }

  function addByCopying() {
    setTeam(current => {
      const recruit = recruits[current.members.length - 2]
      if (!recruit) return current
      return { ...current, members: [...current.members, recruit] }   // ✅ new object, new array
    })
  }

  return (
    <div className="space-y-4">
      <div role="status" className="rounded-lg border p-3">
        <p className="text-sm text-muted-foreground">
          {team.name} on screen: <strong className="text-foreground tabular-nums">{team.members.length}</strong>
        </p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {team.members.map(member => (
            <li key={member} className="rounded-full bg-accent px-3 py-1 text-sm font-medium text-primary">{member}</li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={addByMutating}>Add by mutating (push)</Button>
        <Button onClick={addByCopying}>Add by copying (spread)</Button>
        <Button variant="ghost" onClick={() => setTeam(createTeam())}>Reset</Button>
      </div>
    </div>
  )
}
