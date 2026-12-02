import { useReducer } from 'react'
import { Button } from '@/components/ui/button'

const initialState = {
  heroes: [
    { id: 'tony', name: 'Tony', onMission: false },
    { id: 'thor', name: 'Thor', onMission: false },
    { id: 'wanda', name: 'Wanda', onMission: false },
  ],
  history: [],   // earlier versions of `heroes`, for undo
  log: [],       // every action dispatched, newest last
}

// Pure: (current state, what happened) => next state. No mutation, no side effects.
function missionReducer(state, action) {
  switch (action.type) {
    case 'deployed':
      return record(state, action, state.heroes.map(hero =>
        hero.id === action.heroId ? { ...hero, onMission: true } : hero))
    case 'recalled':
      return record(state, action, state.heroes.map(hero =>
        hero.id === action.heroId ? { ...hero, onMission: false } : hero))
    case 'all_recalled':
      return record(state, action, state.heroes.map(hero => ({ ...hero, onMission: false })))
    case 'undone':
      if (state.history.length === 0) return state
      return {
        heroes: state.history.at(-1),
        history: state.history.slice(0, -1),
        log: [...state.log, action],
      }
    case 'reset':
      return initialState
    default:
      throw new Error('Unknown action: ' + action.type)
  }
}

// Saves the current heroes so the action can be undone.
function record(state, action, heroes) {
  return { heroes, history: [...state.history, state.heroes], log: [...state.log, action] }
}

export function UseReducerDemo() {
  const [state, dispatch] = useReducer(missionReducer, initialState)

  return (
    <div className="space-y-4">
      <ul className="grid gap-2 sm:grid-cols-3">
        {state.heroes.map(hero => (
          <li key={hero.id} className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
            <span>
              {hero.name}{' '}
              <span className={hero.onMission ? 'font-semibold text-primary' : 'text-muted-foreground'}>
                {hero.onMission ? 'On a mission' : 'At base'}
              </span>
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => dispatch({ type: hero.onMission ? 'recalled' : 'deployed', heroId: hero.id })}
            >
              {hero.onMission ? 'Recall' : 'Deploy'}
            </Button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => dispatch({ type: 'all_recalled' })}>Recall everyone</Button>
        <Button variant="outline" disabled={state.history.length === 0} onClick={() => dispatch({ type: 'undone' })}>
          Undo with the Time Stone
        </Button>
        <Button variant="ghost" onClick={() => dispatch({ type: 'reset' })}>Reset</Button>
      </div>
      <div className="rounded-lg bg-slate-950 p-3 font-mono text-xs leading-6 text-slate-100">
        <p className="text-slate-400">// dispatched actions (newest first)</p>
        <ol role="log" aria-label="Dispatched actions">
          {state.log.length === 0 && <li className="text-slate-400">Nothing yet. Deploy a hero.</li>}
          {state.log.slice(-5).reverse().map((action, index) => (
            <li key={state.log.length - index}>dispatch({JSON.stringify(action)})</li>
          ))}
        </ol>
      </div>
    </div>
  )
}
