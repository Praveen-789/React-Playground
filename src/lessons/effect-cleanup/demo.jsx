import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

function Ticker({ onTick }) {
  useEffect(() => {
    const id = setInterval(() => {
      onTick(current => current + 1)
    }, 1000)

    return () => clearInterval(id)
  }, [onTick])

  return <p className="text-sm text-primary">Ticker mounted</p>
}

export function EffectCleanup() {
  const [isMounted, setIsMounted] = useState(false)
  const [ticks, setTicks] = useState(0)

  return (
    <div className="space-y-4">
      <p className="flex items-center gap-3">
        <span className="text-muted-foreground">Total ticks</span>
        <strong className="text-4xl font-semibold tabular-nums">{ticks}</strong>
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => setIsMounted(current => !current)}>
          {isMounted ? 'Unmount ticker' : 'Mount ticker'}
        </Button>
        <div role="status">
          {isMounted
            ? <Ticker onTick={setTicks} />
            : <p className="text-sm text-muted-foreground">Ticker unmounted</p>}
        </div>
      </div>
    </div>
  )
}
