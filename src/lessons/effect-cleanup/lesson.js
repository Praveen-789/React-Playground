import { EffectCleanup } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'effect-cleanup',
  title: 'Effect cleanup',
  category: 'Effects and refs',
  description: 'Start and stop a browser interval as a component mounts and unmounts.',

  tldr: "An effect keeps your component in sync with something outside React, such as a timer, socket, subscription, or browser event. The function you return is the cleanup. React runs it before re-running the effect when a dependency changes, and when the component unmounts. Anything an effect starts, its cleanup should stop.",

  predict: {
    question: 'What happens to the tick count after you unmount the ticker?',
    options: ['It keeps increasing', 'It stops increasing'],
    answer: 'It stops increasing',
    instruction: 'Mount the ticker, wait for a couple of ticks, then unmount it. The parent keeps the count visible.',
    explanation: [
      'The effect starts the interval, and its cleanup clears that interval when the ticker unmounts. Mounting again starts a fresh interval.',
      "The count survives because it’s state in the parent, which stays mounted. The ticker only calls the parent’s setter.",
    ],
  },
  Demo: EffectCleanup,

  marvel: {
    emoji: '🌀',
    title: 'Doctor Strange’s portals',
    body: [
      "Every portal Strange opens (setup) has to be closed again (cleanup). When he moves to a new destination (a dependency changes), he closes the old portal before opening the next one. When he leaves (unmount), he closes the last one.",
      "“No Way Home” shows what happens when a spell isn’t cleaned up properly: visitors from other universes leak in and keep causing trouble. In React, the leaks are timers that keep ticking, sockets that stay connected, and listeners that keep firing after the component is gone.",
      "Strict Mode is Strange testing a spell in development: cast it, undo it, cast it again. If undoing it leaves a mess, your effect is missing its cleanup.",
    ],
  },

  mentalModel: [
    "**Think “start syncing / stop syncing”, not “mount / unmount”.** For each set of dependency values, React runs your setup. When those values change, it stops the old sync (cleanup, using the old values) and starts a new one (setup, using the new values).",
    "**Each cleanup belongs to the render that created it.** The cleanup closes over that render’s values, so it disconnects from the old room, not the new one.",
    "**Strict Mode stress test:** in development, React mounts each component, immediately unmounts it, and mounts it again, so you see setup → cleanup → setup. If that breaks your app, the effect is missing a cleanup. In production, setup runs once.",
    "**Effects are for external systems.** If no external system is involved (you are computing a value from props or responding to a click), you probably don’t need an effect.",
  ],
  mentalModelDiagram: `
<ChatRoom roomId="general" /> mounts
  setup    connect('general')

roomId changes to "travel"
  cleanup  disconnect('general')    <- cleanup sees the OLD roomId
  setup    connect('travel')

component unmounts
  cleanup  disconnect('travel')

Development + Strict Mode, first mount only:
  setup -> cleanup -> setup         <- catches missing cleanups`,

  realWorld: [
    {
      title: 'Switching chat rooms (Slack, Discord)',
      scenario: "Without a cleanup, switching from #general to #travel leaves the #general connection open. Messages from both rooms show up in the wrong window, and every switch leaks another socket.",
      code: `
function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(roomId)
    connection.connect()
    return () => connection.disconnect()
  }, [roomId])

  // ...
}`,
      takeaway: 'Every dependency change is a disconnect from the old value followed by a connect to the new one.',
    },
    {
      title: 'Search-as-you-type race condition',
      scenario: "The user types “rea”, then “react”, and two requests are in flight. If the “rea” response arrives last, it overwrites the correct results. The cleanup cancels the outdated request, so only the latest query can set results.",
      code: `
useEffect(() => {
  const controller = new AbortController()

  fetch('/api/search?q=' + encodeURIComponent(query), { signal: controller.signal })
    .then(response => response.json())
    .then(data => setResults(data))
    .catch(error => {
      if (error.name !== 'AbortError') setError(error)
    })

  return () => controller.abort()   // cancel the request for the old query
}, [query])`,
      takeaway: 'Data fetching in an effect always needs a cleanup, either `AbortController` or an `ignore` flag.',
    },
    {
      title: 'Closing a modal with the Escape key',
      scenario: "Without a cleanup, each time the modal opens it adds another `keydown` listener. Listeners from modals that have already closed keep running, so one Escape press calls `onClose` several times.",
      code: `
useEffect(() => {
  function handleKeyDown(event) {
    if (event.key === 'Escape') onClose()
  }

  window.addEventListener('keydown', handleKeyDown)
  return () => window.removeEventListener('keydown', handleKeyDown)
}, [onClose])`,
      takeaway: 'Remove the exact function you added. That’s why the handler is defined inside the effect.',
    },
  ],

  keyCode: `
function Ticker({ onTick }) {
  useEffect(() => {
    const id = setInterval(() => {
      onTick(current => current + 1)    // updater: never stale
    }, 1000)

    return () => clearInterval(id)      // stop what the setup started
  }, [onTick])                          // a state setter is stable

  return <p>Ticker mounted</p>
}

// The parent owns the count, so it survives unmounting
{isMounted && <Ticker onTick={setTicks} />}`,
  source,

  pitfalls: [
    {
      mistake: 'Passing an `async` function directly to `useEffect`.',
      fix: 'An async function returns a Promise, not a cleanup function. Define the async function inside the effect, call it, and use an `ignore` flag in the cleanup.',
      code: `
// ❌
useEffect(async () => {
  setData(await load(id))
}, [id])

// ✅
useEffect(() => {
  let ignore = false

  async function run() {
    const data = await load(id)
    if (!ignore) setData(data)
  }

  run()
  return () => { ignore = true }
}, [id])`,
    },
    {
      mistake: "Removing a listener with a different function: `addEventListener('resize', () => …)` then `removeEventListener('resize', () => …)`.",
      fix: 'Two arrow functions are two different objects, so nothing is removed. Keep a reference to the function and remove that same reference.',
    },
    {
      mistake: 'Leaving out dependencies, or silencing the lint rule, to stop an effect from re-running.',
      fix: 'The effect then reads stale values. Keep the `react-hooks/exhaustive-deps` lint rule on and change the code instead: move functions inside the effect, use updater functions, or use `useEffectEvent` for values you need to read but not react to.',
    },
    {
      mistake: 'Using objects or functions created during render as dependencies, such as `const options = { roomId }` followed by `useEffect(…, [options])`.',
      fix: 'They’re new on every render, so the effect re-runs every render, which can cause a reconnect loop. Create them inside the effect, or depend on primitive values like `roomId`.',
    },
    {
      mistake: 'Using an effect for things that aren’t external, such as filtering a list or handling a button click.',
      fix: 'Calculate derived values during render (with `useMemo` if it’s expensive), and put event logic in event handlers. Effects are for syncing with systems outside React.',
    },
  ],

  questions: [
    {
      q: 'When does React run an effect’s cleanup?',
      a: [
        "Before re-running the effect after a dependency changes, and when the component unmounts. In development with Strict Mode, React also runs one extra setup → cleanup cycle on the first mount.",
      ],
      followUps: [
        {
          q: 'Which values does the cleanup see: old or new?',
          a: 'The old ones. The cleanup is a closure created in the same render as its setup, so it sees that render’s props and state. That’s what lets it disconnect from the previous room.',
        },
      ],
    },
    {
      q: 'Why does my effect run twice in development?',
      a: [
        "Strict Mode mounts, unmounts, and remounts every component once in development to show missing cleanups. If your effect is correct, setup → cleanup → setup behaves the same as a single setup. It doesn’t happen in production.",
      ],
      followUps: [
        {
          q: 'Should you use a ref to stop it from running twice?',
          a: "No. That hides the bug instead of fixing it, and the same problem appears in production when the user navigates away and back. Add the proper cleanup instead. For true one-time app initialization, use a module-level variable outside the component.",
        },
      ],
    },
    {
      q: 'How do you avoid race conditions when fetching data in `useEffect`?',
      a: [
        "Give each request a cleanup. Either abort it with `AbortController`, or set an `ignore` flag in the cleanup and skip `setState` when it’s set. Then only the response for the latest dependency values updates state.",
      ],
      followUps: [
        {
          q: 'What do production apps usually use instead?',
          a: 'A data-fetching library such as TanStack Query or SWR, or the framework’s own data loading (for example Next.js or React Router loaders). These handle caching, deduplication, retries, and race conditions for you.',
        },
      ],
    },
    {
      q: 'What’s the difference between no dependency array, `[]`, and `[a, b]`?',
      a: [
        "No array: the effect runs after every render. `[]`: it runs after the first render only, and cleans up on unmount. `[a, b]`: it runs after the first render and again whenever `a` or `b` changed since the last render, compared with `Object.is`.",
      ],
      followUps: [
        {
          q: 'What if the effect needs the latest value of a prop but shouldn’t re-run when it changes?',
          a: "Use `useEffectEvent` (stable since React 19.2). It creates a function that always reads the latest props and state but isn’t a dependency. For example, a chat connection effect depends on `roomId`, while the “connected” notification it shows reads the current `theme` without causing a reconnect.",
        },
        {
          q: 'Is `[]` the same as `componentDidMount`?',
          a: 'Similar, but think in terms of syncing, not lifecycle. It still runs twice in Strict Mode during development, and it only sees values from the first render, which is a common cause of stale closures.',
        },
      ],
    },
    {
      q: 'What’s the difference between `useEffect` and `useLayoutEffect`?',
      a: [
        "`useEffect` runs after the browser paints, so it doesn’t block the screen. Use it for almost everything.",
        "`useLayoutEffect` runs after React updates the DOM but before the browser paints, and the browser waits for it. Use it when you must measure layout or change the DOM before the user sees anything, such as positioning a tooltip. This app uses it to apply the dark-mode class without a flash of the wrong theme (see `src/theme.jsx`).",
      ],
      followUps: [
        {
          q: 'What’s the cost of `useLayoutEffect`?',
          a: 'It blocks painting, so slow code inside it makes the UI feel janky. Use it only when the visual result depends on it.',
        },
      ],
    },
  ],

  related: ['effect-dependencies', 'avoid-effects', 'use-ref'],
}
