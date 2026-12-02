import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const maxLength = 12

export function ControlledInputs() {
  // Controlled: React state is the source of truth.
  const [codename, setCodename] = useState('')

  // Uncontrolled: the DOM keeps the value; React reads it when asked.
  const realNameRef = useRef(null)
  const [readName, setReadName] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setReadName(realNameRef.current.value)
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <fieldset className="min-w-0 space-y-3 rounded-lg border p-3">
        <legend className="px-1 text-sm font-semibold">Controlled: value + onChange</legend>
        <label className="grid gap-1 text-sm">
          Codename
          <Input
            value={codename}
            onChange={event => setCodename(event.target.value.toUpperCase().slice(0, maxLength))}
            placeholder="Try typing iron man"
          />
        </label>
        <p role="status" className="text-sm text-muted-foreground">
          Updates on every keystroke: <strong className="text-foreground">{codename || '…'}</strong>{' '}
          <span className="tabular-nums">({codename.length}/{maxLength})</span>
        </p>
      </fieldset>

      <fieldset className="min-w-0 space-y-3 rounded-lg border p-3">
        <legend className="px-1 text-sm font-semibold">Uncontrolled: defaultValue + ref</legend>
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="grid gap-1 text-sm">
            Real name
            {/* React 19: ref is a normal prop, so Input passes it to the <input> */}
            <Input ref={realNameRef} defaultValue="" placeholder="Try typing tony stark" />
          </label>
          <Button type="submit" size="sm">Read the value</Button>
        </form>
        <p role="status" className="text-sm text-muted-foreground">
          React only knows it when you ask: <strong className="text-foreground">{readName || '…'}</strong>
        </p>
      </fieldset>
    </div>
  )
}
