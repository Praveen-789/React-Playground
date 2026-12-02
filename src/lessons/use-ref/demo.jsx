import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

function Column({ title, value, onAdd, note }) {
  return (
    <div className="space-y-2 rounded-lg border p-3">
      <p className="font-mono text-sm font-semibold">{title}</p>
      <p className="text-4xl font-semibold tabular-nums">{value}</p>
      <Button size="sm" variant="outline" onClick={onAdd}>+1</Button>
      <p className="text-xs text-muted-foreground">{note}</p>
    </div>
  )
}

export function UseRefDemo() {
  const [stateCount, setStateCount] = useState(0)
  const refCount = useRef(0)
  let variableCount = 0                    // ❌ recreated as 0 on every render
  const [, setRenders] = useState(0)       // only used to force a re-render
  const searchRef = useRef(null)           // will point at the <input> DOM node

  return (
    <div className="space-y-5">
      <div role="status" className="grid gap-3 sm:grid-cols-3">
        <Column
          title="useState"
          value={stateCount}
          onAdd={() => setStateCount(current => current + 1)}
          note="Persists and re-renders."
        />
        <Column
          title="useRef"
          // Reading ref.current during render is only for this demo. Avoid it in real code.
          value={refCount.current}
          onAdd={() => { refCount.current += 1 }}
          note="Persists, but changing it doesn’t re-render."
        />
        <Column
          title="let variable"
          value={variableCount}
          onAdd={() => { variableCount += 1 }}
          note="Changes inside the handler, then resets on the next render."
        />
      </div>
      <Button variant="secondary" onClick={() => setRenders(current => current + 1)}>Re-render</Button>

      <div className="space-y-2 border-t pt-4">
        <p className="text-sm font-semibold">DOM ref: a direct line to an element</p>
        <div className="flex flex-wrap gap-2">
          <Input ref={searchRef} placeholder="Search the Avengers database" className="max-w-xs" />
          <Button variant="outline" onClick={() => searchRef.current.focus()}>Focus the search</Button>
        </div>
      </div>
    </div>
  )
}
