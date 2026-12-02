import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Input } from '@/components/ui/input'

// Demo helper: counts how many times React commits a panel for your latest
// keystroke. It writes straight to the DOM, so counting never causes a render.
function useRenderCounter() {
  const outputRef = useRef(null)
  const countRef = useRef(null)   // null until the first keystroke

  useLayoutEffect(() => {         // no dependency array: runs after every commit
    if (countRef.current === null) return
    countRef.current += 1
    outputRef.current.textContent = String(countRef.current)
  })

  return { outputRef, startCounting: () => { countRef.current = 0 } }
}

function Panel({ title, code, first, last, fullName, onFirst, onLast, outputRef }) {
  return (
    <fieldset className="min-w-0 space-y-3 rounded-lg border p-3">
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      <p className="font-mono text-xs text-muted-foreground">{code}</p>
      <div className="grid grid-cols-2 gap-2">
        <label className="grid gap-1 text-sm">First<Input value={first} onChange={onFirst} /></label>
        <label className="grid gap-1 text-sm">Last<Input value={last} onChange={onLast} /></label>
      </div>
      <p className="text-sm">Full name: <strong>{fullName}</strong></p>
      <p className="text-sm text-muted-foreground">
        Renders for your last keystroke:{' '}
        <strong ref={outputRef} className="text-2xl text-foreground tabular-nums">–</strong>
      </p>
    </fieldset>
  )
}

function EffectVersion() {
  const [first, setFirst] = useState('Peter')
  const [last, setLast] = useState('Parker')
  // ❌ Redundant state, plus an effect to keep it in sync
  const [fullName, setFullName] = useState('')
  useEffect(() => {
    setFullName(first + ' ' + last)
  }, [first, last])

  const { outputRef, startCounting } = useRenderCounter()

  return (
    <Panel
      title="Synced with an effect"
      code="useEffect(() => setFullName(…), [first, last])"
      first={first}
      last={last}
      fullName={fullName}
      onFirst={event => { startCounting(); setFirst(event.target.value) }}
      onLast={event => { startCounting(); setLast(event.target.value) }}
      outputRef={outputRef}
    />
  )
}

function DerivedVersion() {
  const [first, setFirst] = useState('Peter')
  const [last, setLast] = useState('Parker')
  // ✅ Calculated during render
  const fullName = first + ' ' + last

  const { outputRef, startCounting } = useRenderCounter()

  return (
    <Panel
      title="Calculated during render"
      code="const fullName = first + ' ' + last"
      first={first}
      last={last}
      fullName={fullName}
      onFirst={event => { startCounting(); setFirst(event.target.value) }}
      onLast={event => { startCounting(); setLast(event.target.value) }}
      outputRef={outputRef}
    />
  )
}

export function AvoidEffects() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <EffectVersion />
      <DerivedVersion />
    </div>
  )
}
