import { CustomHooks } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'custom-hooks',
  title: 'Custom hooks',
  category: 'Effects and refs',
  description: 'Package stateful logic into a reusable hook. Build a debounced search.',

  tldr: "A custom hook is a function whose name starts with `use` and that calls other hooks. It lets you reuse stateful logic (state, effects, refs) across components without changing their structure. Hooks share logic, not state: every component that calls a hook gets its own independent state. All the Rules of Hooks apply: call hooks at the top level, in the same order on every render.",

  predict: {
    question: 'You type “thor” quickly. How many requests does the debounced version send?',
    options: ['4', '1'],
    answer: '1',
    instruction: 'Type “thor” quickly and compare the request logs. Then type slowly, pausing between letters.',
    explanation: [
      "The instant panel sends a request for every value: `t`, `th`, `tho`, `thor`. `useDebouncedValue` only updates after 500 ms without changes. Each keystroke’s cleanup cancels the previous timer, so only `thor` gets through.",
      "Both panels call the same `useHeroSearch` hook, yet each has its own separate request log. That’s the key idea: hooks share logic, not state.",
    ],
  },
  Demo: CustomHooks,

  marvel: {
    emoji: '🦾',
    title: 'Same blueprint, separate suits',
    body: [
      "A custom hook is Tony’s armour **blueprint**. When Rhodey gets War Machine built from Tony’s designs, he gets the same capabilities, but his own suit, with its own power level and damage. If War Machine gets hit, Tony’s suit is fine.",
      "Every component that calls `useHeroSearch` gets the same logic but its own state. If you want heroes to share one suit, the state has to live in one place: lift it up, or put it in Context or a store.",
    ],
  },

  mentalModel: [
    "**Extract, don’t duplicate.** When two components contain the same `useState` plus `useEffect` pattern, move it into a function named `useSomething` that returns what the components need.",
    "**Logic is shared; state is not.** Each call to a hook creates fresh state for that component. Two components calling `useHeroSearch` are as independent as two components calling `useState`.",
    "**Hooks run on every render.** A custom hook receives the latest arguments each time, so you can pass in props or state, and chain hooks together, as in `useHeroSearch(useDebouncedValue(query, 500))`.",
    "**The Rules of Hooks.** Only call hooks at the top level of a component or another hook, never inside conditions, loops, or nested functions. React matches each hook call to its stored state by **call order**, so the order must be the same on every render.",
    "**Name hooks for their purpose:** `useOnlineStatus`, `useDebouncedValue`, `useChatRoom`. A function that doesn’t call any hooks is a normal function and shouldn’t start with `use`.",
  ],
  mentalModelDiagram: `
function useDebouncedValue(value, delay)       <- the blueprint (logic)

<DebouncedPanel />  useDebouncedValue(query, 500)   -> its own state
<FilterBox />       useDebouncedValue(filter, 300)  -> separate state

How React tracks hooks: by call order, every render
  render 1:  useState (slot 1)   useEffect (slot 2)   useRef (slot 3)
  render 2:  useState (slot 1)   useEffect (slot 2)   useRef (slot 3)   <- must match`,

  realWorld: [
    {
      title: '`useOnlineStatus`: an offline banner (Slack, Google Docs)',
      scenario: "Several components need to know if the user is online: a banner, a disabled Send button, a sync indicator. Wrap the browser API in a hook once, and use it anywhere.",
      code: `
function subscribe(callback) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

export function useOnlineStatus() {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true)
}

// In any component
const isOnline = useOnlineStatus()
return <button disabled={!isOnline}>{isOnline ? 'Send' : 'Reconnecting…'}</button>`,
    },
    {
      title: 'Data-fetching hooks (and why libraries exist)',
      scenario: "A `useData(url)` hook hides the fetch, the race-condition cleanup, and the loading state behind one line. TanStack Query’s `useQuery` is the production version of the same idea, adding caching, retries, and deduplication.",
      code: `
function useData(url) {
  const [state, setState] = useState({ status: 'loading', data: null })

  useEffect(() => {
    let ignore = false
    fetch(url)
      .then(response => response.json())
      .then(data => {
        if (!ignore) setState({ status: 'success', data })
      })
    return () => { ignore = true }
  }, [url])

  return state
}

// Usage
const { status, data } = useData('/api/avengers')`,
    },
    {
      title: 'This project’s `useStoredState`',
      scenario: "The lesson progress and Training Room scores in this app are saved by a custom hook in `src/hooks/use-stored-state.js`. It combines a lazy `useState` initializer with an effect that writes to `localStorage`, and any component can use it with one line.",
      code: `
const [completed, setCompleted] = useStoredState('react-playground.completed', parseProgress)`,
      takeaway: 'Good custom hooks hide how something works and expose only what it means.',
    },
  ],

  keyCode: `
function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)   // each change cancels the previous timer
  }, [value, delay])

  return debounced
}

// Each component that calls it gets its own state
function DebouncedPanel({ query }) {
  const debouncedQuery = useDebouncedValue(query, 500)
  const { requests, results } = useHeroSearch(debouncedQuery)
  // ...
}`,
  source,

  pitfalls: [
    {
      mistake: 'Calling a hook conditionally: `if (isLoggedIn) { useEffect(…) }` or `const q = debounce ? useDebouncedValue(query) : query`.',
      fix: 'The number or order of hook calls would change between renders, and React would mix up their state. Always call the hook, and put the condition inside it, or split the code into two components.',
    },
    {
      mistake: 'Expecting two components that call the same hook to share state.',
      fix: 'Each call has its own state. To share it, lift the state to a common parent, or provide it through Context or a store.',
    },
    {
      mistake: 'Lifecycle-style hooks like `useMount(fn)` or `useEffectOnce(fn)`.',
      fix: 'They hide dependencies from the linter and encourage stale closures. Write hooks for a specific purpose, such as `useChatRoom(roomId)`, that use `useEffect` with correct dependencies inside.',
    },
    {
      mistake: 'Returning new functions from a hook on every render when callers use them as effect dependencies.',
      fix: 'Callers’ effects re-run every render. Wrap returned functions in `useCallback` (or rely on React Compiler), so their identity is stable.',
    },
  ],

  questions: [
    {
      q: 'What is a custom hook, and why would you write one?',
      a: [
        "A JavaScript function whose name starts with `use` and that calls other hooks. It extracts stateful logic, such as subscriptions, timers, fetching, or form handling, so several components can reuse it, and the components read as “what” rather than “how”.",
      ],
    },
    {
      q: 'If two components use the same custom hook, do they share state?',
      a: [
        "No. A hook shares logic, not state. Each component that calls it gets its own independent state and effects, just like calling `useState` directly.",
      ],
      followUps: [
        {
          q: 'So how would you share the state?',
          a: 'Lift it to a common parent and pass it down, or provide it with Context, or use a store like Zustand. The hook can then read from that shared source.',
        },
      ],
    },
    {
      q: 'What are the Rules of Hooks, and why do they exist?',
      a: [
        "Call hooks only at the top level (not in conditions, loops, or nested functions), and only from React components or other custom hooks. React doesn’t know hooks by name. It stores their state in a list for each component and matches each call to its slot by order. If the order changes between renders, the state gets mixed up.",
      ],
      followUps: [
        {
          q: 'How are the rules enforced?',
          a: 'The `eslint-plugin-react-hooks` rules check them, which is also why the `use` prefix matters: it’s how the linter recognizes a hook.',
        },
      ],
    },
    {
      q: 'How would you implement `useDebounce`?',
      a: [
        "Keep the debounced value in state. In an effect that depends on `value` and `delay`, start a `setTimeout` that copies `value` into that state, and clear the timeout in the cleanup. Each new value cancels the pending timer, so the state only updates once the value stops changing for `delay` milliseconds.",
      ],
      followUps: [
        {
          q: 'What’s the difference between debounce and throttle?',
          a: "Debounce waits until changes stop, then runs once, which suits search-as-you-type and auto-save. Throttle runs at most once per interval while changes keep happening, which suits scroll and resize handlers.",
        },
      ],
    },
    {
      q: 'Custom hooks vs higher-order components and render props: which do you use today?',
      a: [
        "Custom hooks, for almost all logic reuse. Higher-order components and render props were the older patterns. They work, but they wrap components in extra layers and make data flow harder to follow. You still see them in older codebases and some libraries.",
      ],
    },
  ],

  related: ['use-ref', 'effect-dependencies', 'avoid-effects'],
}
