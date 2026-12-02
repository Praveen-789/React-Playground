import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

const steps = [1, 5, 10]

function Reading({ title, code, value }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-sm font-semibold">{title}</p>
      <p className="font-mono text-xs text-muted-foreground">{code}</p>
      <p className="mt-2 text-4xl font-semibold tabular-nums">{value}</p>
    </div>
  )
}

// ❌ The dependency array is lying: the effect reads `count` and `step` but lists neither.
function StaleCounter({ step }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setCount(count + step)   // always the values from the first render
    }, 1000)
    return () => clearInterval(id)
  }, [])

  return <Reading title="Stale closure" code="setCount(count + step), deps []" value={count} />
}

// ✅ The updater removes the need for `count`, and `step` is listed.
function FixedCounter({ step }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setCount(current => current + step)
    }, 1000)
    return () => clearInterval(id)
  }, [step])

  return <Reading title="Fixed" code="setCount(c => c + step), deps [step]" value={count} />
}

export function EffectDependencies() {
  const [running, setRunning] = useState(false)
  const [step, setStep] = useState(1)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => setRunning(current => !current)}>
          {running ? 'Stop the arc reactors' : 'Start the arc reactors'}
        </Button>
        <span className="ml-2 text-sm text-muted-foreground">Power per second:</span>
        {steps.map(value => (
          <Button
            key={value}
            size="sm"
            variant={value === step ? 'default' : 'outline'}
            aria-pressed={value === step}
            onClick={() => setStep(value)}
          >
            +{value}
          </Button>
        ))}
      </div>
      {running ? (
        <div role="status" className="grid gap-3 sm:grid-cols-2">
          <StaleCounter step={step} />
          <FixedCounter step={step} />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Reactors offline. Stopping unmounts both counters and resets them.</p>
      )}
    </div>
  )
}
