import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const avengers = [
  { id: 'tony', name: 'Tony' },
  { id: 'steve', name: 'Steve' },
  { id: 'natasha', name: 'Natasha' },
]

function HeroRow({ hero }) {
  // Each row owns its mission. Keys decide which hero it stays with.
  const [mission, setMission] = useState('')

  return (
    <label className="grid grid-cols-[4.5rem_1fr] items-center gap-2 text-sm">
      <span>{hero.name}</span>
      <Input value={mission} onChange={event => setMission(event.target.value)} placeholder="Assign a mission" />
    </label>
  )
}

export function ListKeys() {
  const [rows, setRows] = useState(avengers)

  return (
    <div className="space-y-4">
      <Button onClick={() => setRows(current => [...current].reverse())}>Reverse both lists</Button>
      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="min-w-0 space-y-2 rounded-lg border p-3">
          <legend className="px-1 text-sm font-semibold">Seat number (index) as key</legend>
          {rows.map((hero, index) => <HeroRow key={index} hero={hero} />)}
        </fieldset>
        <fieldset className="min-w-0 space-y-2 rounded-lg border p-3">
          <legend className="px-1 text-sm font-semibold">Hero ID as key</legend>
          {rows.map(hero => <HeroRow key={hero.id} hero={hero} />)}
        </fieldset>
      </div>
    </div>
  )
}
