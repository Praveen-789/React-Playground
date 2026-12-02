// The order here is the order in the sidebar and in the Training Room.
// To add a lesson, create src/lessons/<id>/demo.jsx and lesson.js (see README).
import stateSnapshots from './state-snapshots/lesson'
import immutableUpdates from './immutable-updates/lesson'
import derivedState from './derived-state/lesson'
import liftingStateUp from './lifting-state-up/lesson'
import controlledInputs from './controlled-inputs/lesson'
import useReducerLesson from './use-reducer/lesson'
import listKeys from './list-keys/lesson'
import effectCleanup from './effect-cleanup/lesson'
import effectDependencies from './effect-dependencies/lesson'
import avoidEffects from './avoid-effects/lesson'
import useRefLesson from './use-ref/lesson'
import customHooks from './custom-hooks/lesson'
import themeContext from './theme-context/lesson'

export const lessons = [
  // State
  stateSnapshots,
  immutableUpdates,
  derivedState,
  liftingStateUp,
  controlledInputs,
  useReducerLesson,
  // Rendering
  listKeys,
  // Effects and refs
  effectCleanup,
  effectDependencies,
  avoidEffects,
  useRefLesson,
  customHooks,
  // Sharing state
  themeContext,
]
