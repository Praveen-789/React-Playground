import { useState } from 'react'
import { Button } from '@/components/ui/button'

export function StateSnapshots() {
  const [count, setCount] = useState(0)

  function addFromSnapshot() {
    setCount(count + 1)
    setCount(count + 1)
    setCount(count + 1)
  }

  function addWithUpdater() {
    setCount(current => current + 1)
    setCount(current => current + 1)
    setCount(current => current + 1)
  }

  return (
    <div className="space-y-4">
      <p role="status" className="flex items-center gap-3">
        <span className="text-muted-foreground">Count</span>
        <strong className="text-4xl font-semibold tabular-nums">{count}</strong>
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={addFromSnapshot}>Run three direct updates</Button>
        <Button variant="outline" onClick={addWithUpdater}>Run three updater functions</Button>
        <Button variant="ghost" onClick={() => setCount(0)} disabled={count === 0}>
          Reset
        </Button>
      </div>
    </div>
  )
}
