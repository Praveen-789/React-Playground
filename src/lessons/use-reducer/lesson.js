import { UseReducerDemo } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'use-reducer',
  title: 'useReducer',
  category: 'State',
  description: 'Move update logic into one pure function, and see every action that changes state.',

  tldr: "`useReducer` moves state update logic out of event handlers into a single pure function: `(state, action) => newState`. Handlers just describe what happened with `dispatch({ type: 'deployed', heroId })`, and the reducer decides how the state changes. Use it when several pieces of state change together or many handlers update the same state. The logic is then in one place, easy to test, and easy to extend with features like undo.",

  predict: {
    question: 'You deploy Tony and Thor, then click “Recall everyone”. What does one Undo do?',
    options: ['Brings back only Thor’s mission', 'Brings back both missions'],
    answer: 'Brings back both missions',
    instruction: 'Deploy Tony, then Thor, then click “Recall everyone”, and then Undo once. Watch the action log.',
    explanation: [
      "“Recall everyone” is one action, so the reducer saves one snapshot of `heroes` before applying it. Undo restores that whole snapshot.",
      "Undo was easy to add because every change goes through the reducer, and state is never mutated, so old versions are still intact.",
    ],
  },
  Demo: UseReducerDemo,

  marvel: {
    emoji: '💚',
    title: 'Mission control and the Time Stone',
    body: [
      "At S.H.I.E.L.D. mission control, heroes don’t edit the mission board themselves. They file a report (an **action**): “Thor deployed.” Mission control (the **reducer**) follows the protocol to produce the updated board. One rulebook, one place where changes happen.",
      "Because every change is a filed report, and old boards are never scribbled over, you can replay or rewind history, like Doctor Strange with the Time Stone. That’s why Redux DevTools can “time travel”.",
    ],
  },

  mentalModel: [
    "**Handlers say what happened; the reducer decides what changes.** Instead of update logic spread across many handlers, each handler calls `dispatch({ type: 'deployed', heroId })`. The reducer receives the current state and that action, and returns the next state.",
    "**The reducer must be pure.** The same state and action always produce the same result: no mutation, no API calls, no `Math.random()` or `Date.now()`. Strict Mode calls reducers twice in development to catch impurity. Generate IDs or timestamps in the handler and put them in the action.",
    "**Name actions as events.** Use `'deployed'` or `'item_added'`, not `'set_status'`. Event names describe what the user did, and one action can update several fields at once.",
    "**Same snapshot rules.** `dispatch` queues an update like `setState` does, so the `state` variable doesn’t change until the next render. `dispatch` itself never changes identity, so it’s safe to pass down or use in effect dependencies.",
    "**When to use it:** several values that change together, complex next-state logic, or many handlers updating the same state. For a single boolean or string, `useState` is simpler.",
  ],
  mentalModelDiagram: `
click "Deploy" on Thor
  -> dispatch({ type: 'deployed', heroId: 'thor' })    what happened
  -> missionReducer(currentState, action)               how state changes
  -> returns a new state object                         pure: no mutation
  -> React re-renders with the new state

useState:    handlers contain the update logic   setHeroes(h => h.map(...))
useReducer:  the reducer contains it              dispatch({ type: 'deployed' })`,

  realWorld: [
    {
      title: 'A shopping cart',
      scenario: "Adding items, removing items, changing quantities, applying a coupon, and clearing the cart all update the same state. A reducer keeps all those rules in one function that you can unit test without rendering anything.",
      code: `
function cartReducer(cart, action) {
  switch (action.type) {
    case 'item_added':
      return { ...cart, items: [...cart.items, { ...action.product, quantity: 1 }] }
    case 'item_removed':
      return { ...cart, items: cart.items.filter(item => item.id !== action.id) }
    case 'coupon_applied':
      return { ...cart, coupon: action.code }
    case 'cleared':
      return { items: [], coupon: null }
    default:
      throw new Error('Unknown action: ' + action.type)
  }
}

// A plain function, so it's easy to test
expect(cartReducer(emptyCart, { type: 'item_added', product })).toEqual(...)`,
    },
    {
      title: 'Loading status without impossible states',
      scenario: "Three separate booleans (`isLoading`, `isError`, `isSuccess`) allow impossible combinations, such as loading and failed at the same time. A reducer with a single `status` field moves between valid states only.",
      code: `
function requestReducer(state, action) {
  switch (action.type) {
    case 'started':
      return { status: 'loading', data: null, error: null }
    case 'succeeded':
      return { status: 'success', data: action.data, error: null }
    case 'failed':
      return { status: 'error', data: null, error: action.error }
    default:
      throw new Error('Unknown action: ' + action.type)
  }
}`,
      takeaway: 'Model state as a set of valid states with transitions between them, which is a simple state machine.',
    },
    {
      title: 'Redux Toolkit uses the same idea, app-wide',
      scenario: "Redux is a reducer for the whole app, with a global store, selectors, middleware, and DevTools. Redux Toolkit’s `createSlice` lets you write “mutating” code, and Immer turns it into immutable updates.",
      code: `
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    itemAdded(state, action) {
      state.items.push(action.payload)   // safe here: Immer makes a copy
    },
  },
})`,
      takeaway: 'If you understand `useReducer`, you already understand the core of Redux.',
    },
  ],

  keyCode: `
function missionReducer(state, action) {
  switch (action.type) {
    case 'deployed':
      return {
        ...state,
        heroes: state.heroes.map(hero =>
          hero.id === action.heroId ? { ...hero, onMission: true } : hero
        ),
      }
    case 'all_recalled':
      return { ...state, heroes: state.heroes.map(hero => ({ ...hero, onMission: false })) }
    default:
      throw new Error('Unknown action: ' + action.type)
  }
}

const [state, dispatch] = useReducer(missionReducer, initialState)

<button onClick={() => dispatch({ type: 'deployed', heroId: 'thor' })}>Deploy Thor</button>`,
  source,

  pitfalls: [
    {
      mistake: 'Mutating state in the reducer: `state.heroes.push(hero); return state`.',
      fix: 'It’s the same object, so React may skip the render. Return a new object, as in the Updating objects and arrays lesson.',
    },
    {
      mistake: 'Forgetting `...state` when returning a new object.',
      fix: 'Any fields you don’t list are dropped. Spread the existing state, then override what changed.',
    },
    {
      mistake: 'Side effects in the reducer, such as fetching, writing to `localStorage`, or calling `Math.random()` or `Date.now()`.',
      fix: 'Reducers run during rendering and can run twice in development. Do side effects in event handlers or effects, and pass generated values in the action: `dispatch({ type: \'added\', id: crypto.randomUUID() })`.',
    },
    {
      mistake: 'Using `useReducer` for one simple value.',
      fix: 'A reducer for a single toggle is ceremony with no benefit. Switch when the update logic grows.',
    },
  ],

  questions: [
    {
      q: 'When would you use `useReducer` instead of `useState`?',
      a: [
        "When the state is complex or the update logic is: several values that change together, next states that depend on rules, or many handlers updating the same state. The reducer puts all the update logic in one pure function that’s easy to read, test, and debug. For simple, independent values, `useState` is clearer.",
      ],
      followUps: [
        {
          q: 'Is `useReducer` faster than `useState`?',
          a: "Not by itself. They work the same way internally. One practical benefit is that `dispatch` is stable, so you can pass it to memoized children or through context without breaking memoization.",
        },
      ],
    },
    {
      q: 'What makes a reducer pure, and why does it matter?',
      a: [
        "It calculates the next state only from its arguments, never mutates them, and has no side effects. React may call it more than once (Strict Mode does in development), and features like undo, replay, and time-travel debugging depend on running the same inputs to get the same outputs.",
      ],
      followUps: [
        {
          q: 'So where do side effects go?',
          a: 'In event handlers (before or after dispatching) or in effects. Values like generated IDs and timestamps are created in the handler and passed in the action.',
        },
      ],
    },
    {
      q: 'How do `useReducer` and Context work together?',
      a: [
        "Put `state` in one context and `dispatch` in another, provided from a top-level component. Any component in the tree can read the state or dispatch actions without prop drilling. Because `dispatch` never changes, components that only dispatch don’t re-render when the state changes.",
      ],
      followUps: [
        {
          q: 'Then why use Redux or Zustand at all?',
          a: 'Context has no selectors, so every component reading the state re-renders on every change. Stores let components subscribe to just the slice they need, and add DevTools, middleware, and conventions that help large teams.',
        },
      ],
    },
    {
      q: 'What’s the difference between `useReducer` and Redux?',
      a: [
        "Both use the same idea: pure reducers and dispatched actions. `useReducer` is local to one component (and whatever you pass it to). Redux is a single global store that lives outside React, with selectors for fine-grained subscriptions, middleware for async logic, and DevTools with time travel.",
      ],
    },
  ],

  related: ['immutable-updates', 'controlled-inputs', 'theme-context'],
}
