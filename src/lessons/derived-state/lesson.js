import { DerivedState } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'derived-state',
  title: 'Derived state',
  category: 'State',
  description: 'Don’t store what you can calculate. See a stored copy drift out of sync.',

  tldr: "If a value can be calculated from props or existing state, calculate it during render instead of storing it in state. Every stored copy is another thing that must be updated in every handler, and sooner or later one is forgotten. Keep a single source of truth, store IDs rather than copies of objects, and use `useMemo` only when the calculation is actually expensive.",

  predict: {
    question: 'After you deploy a few heroes and click “Everyone back to base”, which counter is right?',
    options: ['Both counters', 'Only the derived one'],
    answer: 'Only the derived one',
    instruction: 'Deploy two or three heroes and watch both counters. Then click “Everyone back to base”.',
    explanation: [
      "The derived counter is calculated from `heroes` on every render, so it can’t disagree with the list.",
      "The stored counter is a second copy that every handler must update. The `recallEveryone` handler was added later and doesn’t update it, which is a very realistic bug. Now the two sources of truth disagree.",
    ],
  },
  Demo: DerivedState,

  marvel: {
    emoji: '⚔️',
    title: 'Two rosters lead to a Civil War',
    body: [
      "Imagine Fury keeps the official roster of who’s on a mission, and Tony keeps his own separate count of available heroes. Every time someone leaves or returns, **both** must be updated. One day Tony misses an update, and now the two records disagree about who’s available. That’s a Civil War over data.",
      "J.A.R.V.I.S. does it the smart way: he doesn’t keep a separate count at all. When asked “how many are available?”, he counts the roster on the spot. The answer can never be out of date.",
      "One source of truth, with everything else calculated from it.",
    ],
  },

  mentalModel: [
    "**One owner per fact.** Each piece of information should live in exactly one place, which is the single source of truth. Anything you can calculate from it is **derived**, and belongs in a plain variable during render.",
    "**Rendering is cheap; keeping copies in sync is not.** A stored copy has to be updated by every current and future handler that changes the source. A derived value is recalculated automatically on every render.",
    "**Don’t sync with an effect either.** `useEffect(() => setFiltered(…), [items, query])` renders once with the stale value, then again with the right one. That’s a wasted render, and possibly a visible flicker.",
    "**Store IDs, not copies.** Keep `selectedId` and derive `selected = items.find(…)`. A stored copy of the object goes stale when the item changes, and keeps showing after the item is deleted.",
    "**Expensive? Memoize, but still derive.** `useMemo` caches a derived value between renders. It’s still calculated from the source of truth, only less often.",
  ],
  mentalModelDiagram: `
STORED COPY (two sources of truth)        DERIVED (one source of truth)

heroes ----------+                        heroes --> render --> available =
                 | every handler must                           heroes.filter(...).length
storedCount -----+ update both   <- drift
                                          nothing to keep in sync`,

  realWorld: [
    {
      title: 'Product search results (Amazon, Flipkart)',
      scenario: "A common first attempt stores the filtered list in state and keeps it updated with an effect. It’s extra code, an extra render on every keystroke, and a second source of truth.",
      code: `
// ❌ Extra state, plus an effect to keep it in sync
const [filtered, setFiltered] = useState([])
useEffect(() => {
  setFiltered(products.filter(p => matches(p, query)))
}, [products, query])

// ✅ Calculate during render
const filtered = products.filter(p => matches(p, query))

// ✅ Only if it's genuinely expensive (thousands of items, heavy logic)
const filtered = useMemo(
  () => products.filter(p => matches(p, query)),
  [products, query]
)`,
      takeaway: 'Start with a plain calculation. Add `useMemo` only when you measure that it’s slow.',
    },
    {
      title: 'Cart totals',
      scenario: "Subtotal, tax, item count, and “free delivery unlocked” are all calculated from the cart items. If you store `total` in state, every way of changing the cart (add, remove, change quantity, apply a coupon) must remember to update it.",
      code: `
const [items, setItems] = useState([])

// All derived, so they're always correct
const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
const freeDelivery = subtotal >= 499`,
    },
    {
      title: 'The selected email in an inbox (Gmail)',
      scenario: "Storing the whole selected email object creates a copy. When the email is marked as read or edited, the copy is stale. If it’s deleted, the reading pane keeps showing it.",
      code: `
// ❌ A copy that goes stale
const [selectedEmail, setSelectedEmail] = useState(null)

// ✅ Store the ID and derive the object
const [selectedId, setSelectedId] = useState(null)
const selectedEmail = emails.find(email => email.id === selectedId)`,
      takeaway: 'Store the minimal state (an ID) and derive the rest.',
    },
  ],

  keyCode: `
const [heroes, setHeroes] = useState(initialHeroes)

// ❌ A stored copy that every handler must update
const [storedAvailable, setStoredAvailable] = useState(5)

// ✅ Derived from the single source of truth
const derivedAvailable = heroes.filter(hero => !hero.onMission).length`,
  source,

  pitfalls: [
    {
      mistake: 'Copying a prop into state: `const [name, setName] = useState(props.name)`.',
      fix: 'The state is initialized once and ignores later prop changes. Use the prop directly. If you really only want the first value, name the prop `initialName` to make that clear, and use a `key` to reset it.',
    },
    {
      mistake: 'Using `useEffect` plus `setState` to calculate values from other state or props.',
      fix: 'Calculate them during render. Effects are for syncing with systems outside React.',
    },
    {
      mistake: 'Storing flags you can calculate: `isEmpty`, `isValid`, `fullName`, `hasErrors`.',
      fix: 'Derive them: `const isEmpty = items.length === 0`.',
    },
    {
      mistake: 'Wrapping every small calculation in `useMemo`.',
      fix: 'Memoization has its own cost and adds noise. Use it when a calculation is measurably slow (roughly 1 ms or more), or when you need a stable reference for a memoized child. React Compiler can add memoization for you.',
    },
  ],

  questions: [
    {
      q: 'What is derived state, and why shouldn’t you store it?',
      a: [
        "Derived state is any value you can calculate from props or other state, such as a filtered list, a total, or a count. Storing it creates a second source of truth that must be kept in sync by hand. When one update path forgets, the UI shows contradictory data. Calculating it during render makes it correct by construction.",
      ],
    },
    {
      q: 'How would you build a filtered list with a search box?',
      a: [
        "Keep `query` in state, and compute the filtered list during render: `const visible = items.filter(item => matches(item, query))`. No extra state and no effect. If the list is large and filtering is measurably slow, wrap the calculation in `useMemo` with `[items, query]` as dependencies.",
      ],
      followUps: [
        {
          q: 'When is `useMemo` worth it?',
          a: "When the calculation is expensive (measure it with `console.time` or the React Profiler), or when a memoized child needs the same reference across renders. For cheap calculations it adds complexity for no benefit. React Compiler can add this memoization automatically.",
        },
        {
          q: 'What if filtering makes typing feel slow?',
          a: '`useDeferredValue(query)` lets React render the input immediately and update the list slightly later, keeping typing responsive.',
        },
      ],
    },
    {
      q: 'What’s wrong with `useState(props.value)`?',
      a: [
        "The argument to `useState` is only used on the first render. When the parent later passes a new `value`, the state ignores it and the component shows stale data. Usually you should just use the prop directly.",
      ],
      followUps: [
        {
          q: 'What if the child really needs editable local state that resets when the prop changes?',
          a: 'Render the child with a `key` based on the prop or ID (`<Editor key={doc.id} initialText={doc.text} />`), so React mounts a fresh instance with fresh state.',
        },
      ],
    },
    {
      q: 'What does “single source of truth” mean in React?',
      a: [
        "Each piece of state is owned by exactly one component. Others receive it through props or context, or derive values from it. They never keep their own copy. If two components need the same state, you lift it to their closest common parent.",
      ],
    },
  ],

  related: ['immutable-updates', 'lifting-state-up', 'list-keys'],
}
