import { ImmutableUpdates } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'immutable-updates',
  title: 'Updating objects and arrays',
  category: 'State',
  description: 'See why mutating state hides your changes, and how copying fixes it.',

  tldr: "React decides whether state changed with `Object.is`, a reference check, not by inspecting every field. If you mutate an object or array and set the same reference, React sees “no change” and may skip the render. Treat state as read-only: create a new object or array with the change, using spread, `map`, or `filter`, and copy every level of nesting you change.",

  predict: {
    question: 'You click “Add by mutating” twice. What happens on screen?',
    options: ['Two new heroes appear', 'Nothing changes'],
    answer: 'Nothing changes',
    instruction: 'Click “Add by mutating” twice and watch the team. Then click “Add by copying” once.',
    explanation: [
      "`push` changes the existing array, and `setTeam(team)` passes the same object back. `Object.is(oldTeam, newTeam)` is true, so React skips the render.",
      "The data really did change, though. When “Add by copying” finally creates a new object, React renders, and all the hidden heroes appear at once. Mutation bugs often look like this: changes that show up late, or in the wrong place.",
    ],
  },
  Demo: ImmutableUpdates,

  marvel: {
    emoji: '⏳',
    title: 'The TVA and the Sacred Timeline',
    body: [
      "The TVA doesn’t inspect every moment of the Sacred Timeline for changes. It watches for **branches**: a new timeline is easy to spot. React works the same way. It checks whether it received a new object, not whether something inside the old one changed.",
      "Mutating state is like secretly editing the Sacred Timeline from inside. The TVA compares old and new, sees the same timeline, and does nothing, until something else makes it look, and every hidden edit appears at once.",
      "Copying is branching: `{ ...team, members: [...team.members, 'Thor'] }` creates a new timeline React notices immediately, and the old one stays untouched, which makes undo and time travel possible.",
    ],
  },

  mentalModel: [
    "**React compares references, not contents.** After `setTeam(next)`, React checks `Object.is(previous, next)`. That’s instant, no matter how large the object is. The trade-off: a change only counts if it comes in a new object.",
    "**Treat state as read-only.** To change it, build a new value: spread for objects (`{ ...user, name }`), and `map`, `filter`, or spread for arrays. Never call `push`, `splice`, `sort`, or assign to a field on state.",
    "**Copies are shallow.** `{ ...user }` creates a new outer object, but `user.address` is still the same inner object. Copy every level along the path you change.",
    "**Unchanged parts keep their references.** This is called structural sharing. Because untouched objects keep their identity, `memo`, `useMemo`, and effect dependencies can skip work for them.",
  ],
  mentalModelDiagram: `
ARRAYS            avoid (mutates)          use (returns a new array)
add               push, unshift            [...arr, item]   [item, ...arr]
remove            splice, pop, shift       arr.filter(x => x.id !== id)
replace           arr[i] = x               arr.map(x => x.id === id ? newX : x)
sort / reverse    sort(), reverse()        arr.toSorted()   arr.toReversed()

OBJECTS
change a field    user.name = 'x'          { ...user, name: 'x' }
nested field      user.address.city = 'x'  { ...user, address: { ...user.address, city: 'x' } }`,

  realWorld: [
    {
      title: 'Toggling a task on a Jira-style board',
      scenario: "Copying the array isn’t enough if you mutate an item inside it. The new array makes the board re-render, but the changed task is still the same object. A `TaskRow` wrapped in `memo` compares its `task` prop, sees the same reference, and keeps showing the old checkbox state.",
      code: `
// ❌ New array, but the SAME task object inside
function toggleTask(id) {
  const task = tasks.find(t => t.id === id)
  task.done = !task.done
  setTasks([...tasks])
}

// ✅ New array AND a new object for the task that changed
function toggleTask(id) {
  setTasks(current => current.map(t =>
    t.id === id ? { ...t, done: !t.done } : t
  ))
}`,
      takeaway: 'Every object along the path to the change must be new. Everything else can be reused.',
    },
    {
      title: 'Editing a nested profile (city inside address)',
      scenario: "A settings page stores `{ name, address: { city, pin } }`. Spreading only the outer object and then assigning to `address.city` mutates the original address, so the previous state changes too. That breaks “discard changes” buttons and undo.",
      code: `
// ❌ Shallow copy, then a mutation of the shared inner object
const next = { ...profile }
next.address.city = 'Pune'
setProfile(next)

// ✅ Copy each level you change
setProfile(current => ({
  ...current,
  address: { ...current.address, city: 'Pune' },
}))`,
      takeaway: 'For deep nesting, flatten the state or use Immer (`useImmer`). Redux Toolkit uses Immer internally.',
    },
    {
      title: 'Sorting a table during render',
      scenario: "A table sorts its `rows` prop with `rows.sort(byName)`. `sort` works in place, so it reorders the array the parent owns, and possibly a data cache shared with other screens. The parent’s “original order” is gone.",
      code: `
// ❌ Mutates the parent's array (and maybe a shared cache)
const sorted = rows.sort(byName)

// ✅ Returns a new array (ES2023), or copy first
const sorted = rows.toSorted(byName)
const sortedToo = [...rows].sort(byName)`,
      takeaway: 'Props are read-only too. Methods ending in `-ed` (`toSorted`, `toReversed`, `toSpliced`) return copies.',
    },
  ],

  keyCode: `
// ❌ Mutation: same object, React sees no change
team.members.push(recruit)
setTeam(team)

// ✅ Copy: new object and new array, React re-renders
setTeam(current => ({
  ...current,
  members: [...current.members, recruit],
}))`,
  source,

  pitfalls: [
    {
      mistake: 'Spreading the outer object, then mutating something nested: `const copy = { ...user }; copy.address.city = "Pune"`.',
      fix: 'The spread is shallow, so `copy.address` is the original object. Spread each level you change.',
    },
    {
      mistake: 'Calling `sort()` or `reverse()` on state or props.',
      fix: 'Both change the array in place. Use `toSorted()` and `toReversed()`, or copy with `[...arr]` first.',
    },
    {
      mistake: 'Deep-cloning the whole state on every update with `structuredClone` or `JSON.parse(JSON.stringify(state))`.',
      fix: 'It’s slow, and every object gets a new reference, so memoized children re-render even when their data didn’t change. Copy only the path you change.',
    },
    {
      mistake: 'Thinking `const` makes state immutable.',
      fix: '`const` only stops reassigning the variable. `team.members.push(x)` still works on a `const team`. Immutability is a convention you follow.',
    },
  ],

  questions: [
    {
      q: 'Why shouldn’t you mutate state directly in React?',
      a: [
        "React detects changes by comparing references with `Object.is`. If you mutate an object and set the same reference, React may skip the render, so the UI shows stale data until something else triggers a render.",
        "Mutation also breaks everything else that relies on references: `memo`, `useMemo`, and effect dependencies. And because the old value is changed in place, you lose the previous state, which undo, time travel, and “discard changes” depend on.",
      ],
      followUps: [
        {
          q: 'Why doesn’t React just deep-compare the old and new state?',
          a: 'A deep comparison is expensive and grows with the size of the data. A reference check costs the same every time. Immutability is what makes the cheap check correct.',
        },
      ],
    },
    {
      q: 'How do you update a nested object in state?',
      a: [
        "Copy every level on the path to the change, and keep the rest as it is: `setUser(u => ({ ...u, address: { ...u.address, city } }))`.",
      ],
      followUps: [
        {
          q: 'What if the nesting is very deep?',
          a: "First, consider flattening (normalizing) the state, for example storing items by ID. Otherwise, use Immer: you write mutating code on a draft, and Immer produces a new immutable object. `useImmer` and Redux Toolkit’s `createSlice` both use it.",
        },
      ],
    },
    {
      q: 'Which array methods mutate, and what do you use instead?',
      a: [
        "Mutating: `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, and index assignment (`arr[i] = x`).",
        "Non-mutating: spread (`[...arr, item]`), `filter`, `map`, `slice`, `concat`, and the ES2023 methods `toSorted`, `toReversed`, `toSpliced`, and `with`.",
      ],
      followUps: [
        {
          q: 'Is `[...arr]` a deep copy?',
          a: 'No, it’s shallow. The new array holds the same item objects. That’s fine as long as you also copy any item you change.',
        },
      ],
    },
    {
      q: 'How does immutability help performance?',
      a: [
        "It makes change detection a cheap reference check. When you update immutably, unchanged parts of the state keep their references (structural sharing), so `memo` components, `useMemo`, and effects can see that they didn’t change and skip work.",
      ],
    },
  ],

  related: ['state-snapshots', 'derived-state', 'use-reducer'],
}
