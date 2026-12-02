import { EffectDependencies } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'effect-dependencies',
  title: 'Dependencies and stale closures',
  category: 'Effects and refs',
  description: 'See an interval freeze on old values, and fix it without lying to React.',

  tldr: "An effect is a closure: it sees the props and state from the render that created it. The dependency array tells React when to recreate it. List every reactive value the effect reads (props, state, and anything calculated from them), or it keeps using stale values. To make an effect re-run less often, change the code, not the list: use updater functions, move objects and functions inside the effect, or use `useEffectEvent`.",

  predict: {
    question: 'With power set to +1, what does the stale counter show after 5 seconds?',
    options: ['5', '1', '0'],
    answer: '1',
    instruction: 'Start the reactors and watch for a few seconds. Then switch to +5 while they run.',
    explanation: [
      "The effect with `[]` was created during the first render, when `count` was 0 and `step` was 1. Every tick calls `setCount(0 + 1)`, so the count sticks at 1. Switching to +5 changes nothing, because that closure never sees the new `step`.",
      "The fixed version uses an updater, so it doesn’t need `count`, and lists `step`, so React restarts the interval with the new step whenever it changes.",
    ],
  },
  Demo: EffectDependencies,

  marvel: {
    emoji: '🧊',
    title: 'Captain America in the ice',
    body: [
      "Steve Rogers went into the ice in 1945 and woke up decades later, still acting on what he knew in 1945. His knowledge was a snapshot from the moment he was frozen. That’s a **stale closure**: an effect created in an old render keeps acting on the values from that render.",
      "The dependency array is the list of things that should trigger a fresh briefing. When any of them change, React thaws out a new effect with up-to-date values (cleaning up the old one first). With `[]`, nobody ever briefs Cap again.",
    ],
  },

  mentalModel: [
    "**Every render has its own effect.** The effect function is created during render, so it captures that render’s props and state, just like an event handler does. That’s the snapshot behaviour from the State snapshots lesson.",
    "**Dependencies decide which effect React keeps.** After each render, React compares each dependency with its previous value using `Object.is`. If any changed, it cleans up the old effect and runs the new one. If none changed, the old effect, with its old values, stays.",
    "**You don’t choose dependencies; your code does.** Every reactive value the effect reads must be listed: props, state, and variables or functions declared in the component. The `react-hooks/exhaustive-deps` lint rule checks this for you.",
    "**To depend on less, need less.** Replace `setCount(count + 1)` with `setCount(c => c + 1)`, create objects and functions inside the effect, move constants outside the component, and use `useEffectEvent` for logic that should read the latest values without re-running the effect.",
  ],
  mentalModelDiagram: `
render 1: count = 0  ->  effect A created, sees count = 0
render 2: count = 1  ->  deps []: unchanged, React keeps effect A
                         A's interval still calls setCount(0 + 1)   <- stale

deps [count]:   a new effect for every new count (works, but restarts the timer)
updater form:   setCount(c => c + 1) doesn't read count at all   <- best fix`,

  realWorld: [
    {
      title: 'A chat room that reconnects on every keystroke',
      scenario: "The `options` object is created during render, so it’s a new object every render. Typing in the message box re-renders the component, the dependency “changes”, and the chat disconnects and reconnects on every keystroke.",
      code: `
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('')

  // ❌ A new object on every render
  const options = { serverUrl, roomId }
  useEffect(() => {
    const connection = createConnection(options)
    connection.connect()
    return () => connection.disconnect()
  }, [options])

  // ✅ Create it inside the effect and depend on the primitive value
  useEffect(() => {
    const connection = createConnection({ serverUrl, roomId })
    connection.connect()
    return () => connection.disconnect()
  }, [roomId])   // serverUrl is a constant declared outside the component
}`,
      takeaway: 'Objects and functions created during render make bad dependencies. Depend on primitives such as IDs and strings.',
    },
    {
      title: 'Auto-saving a draft (Google Docs, Notion)',
      scenario: "Save a draft one second after the user stops typing. The dependencies and the cleanup do all the work: each change cancels the pending save and schedules a new one.",
      code: `
useEffect(() => {
  const id = setTimeout(() => saveDraft(docId, text), 1000)
  return () => clearTimeout(id)
}, [docId, text])`,
      takeaway: 'Correct dependencies plus a cleanup gives you debouncing for free.',
    },
    {
      title: 'Analytics that reads the latest cart without re-running',
      scenario: "Log a page visit with the current number of cart items, but only when the URL changes, not every time the cart changes. `items` is needed inside, but shouldn’t trigger the effect. That’s what `useEffectEvent` (stable since React 19.2) is for.",
      code: `
function Page({ url }) {
  const { items } = useCart()

  const onVisit = useEffectEvent(visitedUrl => {
    logVisit(visitedUrl, items.length)   // always reads the latest items
  })

  useEffect(() => {
    onVisit(url)
  }, [url])   // re-runs only when the URL changes
}`,
      takeaway: 'Reactive values that should trigger the effect go in the dependencies. Values the effect only reads go in an effect event.',
    },
  ],

  keyCode: `
// ❌ Lies about dependencies: reads count and step, lists neither
useEffect(() => {
  const id = setInterval(() => setCount(count + step), 1000)
  return () => clearInterval(id)
}, [])

// ✅ The updater removes count, and step is listed
useEffect(() => {
  const id = setInterval(() => setCount(current => current + step), 1000)
  return () => clearInterval(id)
}, [step])`,
  source,

  pitfalls: [
    {
      mistake: 'Silencing the linter with `// eslint-disable-next-line react-hooks/exhaustive-deps`.',
      fix: 'That hides a stale-closure bug instead of fixing it. Change the code so the effect doesn’t need the value: updater functions, moving code inside the effect, or `useEffectEvent`.',
    },
    {
      mistake: 'Listing a function declared in the component, such as `[fetchResults]`.',
      fix: 'The function is recreated on every render, so the effect re-runs every render. Move the function inside the effect, move it outside the component if it doesn’t use props or state, or wrap it in `useCallback`.',
    },
    {
      mistake: 'Depending on a whole object when you only use one field: `[user]` instead of `[user.id]`.',
      fix: 'The effect re-runs whenever the object is recreated, even if the field it uses didn’t change. Depend on the primitive value.',
    },
    {
      mistake: 'Setting state that the effect itself depends on: `useEffect(() => setCount(count + 1), [count])`.',
      fix: 'Each update triggers the effect again, which is an infinite loop. Usually the value should be derived during render, or the update belongs in an event handler.',
    },
  ],

  questions: [
    {
      q: 'What is a stale closure in React?',
      a: [
        "A function, such as an effect, interval callback, or event handler, that captured props or state from an earlier render and keeps using those old values. A classic example is an interval created in an effect with `[]` that calls `setCount(count + 1)`: it always sees the initial `count`, so the counter gets stuck.",
      ],
      followUps: [
        {
          q: 'How do you fix it?',
          a: "Depending on the case: list the value in the dependencies, use an updater function (`setCount(c => c + 1)`) so you don’t need the value at all, use `useEffectEvent` for logic that should read the latest values without re-running the effect, or, as a last resort, keep the latest value in a ref.",
        },
      ],
    },
    {
      q: 'How do you decide what goes in the dependency array?',
      a: [
        "You don’t really decide: list every reactive value the effect reads. That means props, state, and anything declared in the component body that’s calculated from them, including functions. Values declared outside the component, state setters, `dispatch`, and refs are stable and can be left out. The lint rule enforces this.",
      ],
      followUps: [
        {
          q: 'What if that makes the effect run too often?',
          a: "Remove the dependency by changing the code: use updater functions, move objects and functions inside the effect, depend on primitive fields instead of whole objects, and move non-reactive logic into `useEffectEvent`. Never just delete items from the array.",
        },
      ],
    },
    {
      q: 'Why does my effect run on every render even though I passed a dependency array?',
      a: [
        "One of the dependencies is probably an object, array, or function created during render. It’s a new value every time, so `Object.is` says it changed. Move it inside the effect, depend on its primitive fields, or memoize it with `useMemo` or `useCallback`.",
      ],
    },
    {
      q: 'What is `useEffectEvent`?',
      a: [
        "A hook, stable since React 19.2, that wraps logic called from an effect. The function always sees the latest props and state, but it isn’t reactive, so it doesn’t belong in the dependency array and doesn’t cause the effect to re-run. Use it to separate “what should trigger the effect” from “what the effect needs to read”.",
      ],
      followUps: [
        {
          q: 'Can you call an effect event from a click handler or pass it to a child?',
          a: 'No. Only call it from inside effects in the same component. For event handlers, use a normal function.',
        },
      ],
    },
    {
      q: 'What’s the difference between no dependency array, `[]`, and `[a, b]`?',
      a: [
        "No array: the effect runs after every render. `[]`: only after the first render (plus the Strict Mode re-run in development), with cleanup on unmount. `[a, b]`: after the first render and whenever `a` or `b` changes. The longer an effect lives, the more likely its values are stale, which is why `[]` combined with reading state is the most common bug.",
      ],
    },
  ],

  related: ['effect-cleanup', 'state-snapshots', 'avoid-effects'],
}
