import { UseRefDemo } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'use-ref',
  title: 'useRef',
  category: 'Effects and refs',
  description: 'Compare state, refs, and plain variables, and get a direct line to a DOM element.',

  tldr: "`useRef` returns an object, `{ current }`, that persists across renders, and changing `ref.current` doesn’t trigger a re-render. It has two jobs. One is accessing DOM nodes (focus, scroll, measure, play media, or hand them to non-React libraries). The other is remembering values that don’t affect the screen, such as timer IDs or the previous value. If something is shown on screen, it belongs in state.",

  predict: {
    question: 'You click the `useRef` +1 button three times. What does its display show?',
    options: ['3', 'Still 0'],
    answer: 'Still 0',
    instruction: 'Click +1 on each column a few times. Then click “Re-render”. Finally, try the focus button.',
    explanation: [
      "The ref’s value really is 3, but changing `ref.current` doesn’t tell React to render, so the screen keeps showing the old value. Click “Re-render” (or the `useState` +1) and the ref’s current value appears.",
      "The `let` variable does increase inside the click handler, but every render runs the component function again, which recreates it as 0. Only state and refs survive between renders.",
    ],
  },
  Demo: UseRefDemo,

  marvel: {
    emoji: '📕',
    title: 'Natasha’s ledger and Hawkeye’s aim',
    body: [
      "**State** is the Daily Bugle front page: change it and a new edition goes out to everyone (a re-render). **A ref** is Natasha’s private ledger: she can write in it at any time and it’s never lost, but writing in it doesn’t announce anything. **A plain variable** is a sticky note that gets thrown away after every briefing (render).",
      "A **DOM ref** is Hawkeye locking onto a target: a direct line to one specific element, so you can `focus()` it, scroll to it, or measure it.",
    ],
  },

  mentalModel: [
    "**A ref is a box that React keeps for you.** `useRef(initial)` returns the same `{ current }` object on every render. You can read and change `current` freely, and React doesn’t react to it.",
    "**Job 1: DOM access.** Pass the ref to an element, as in `<input ref={inputRef} />`. After React adds the element to the page, it sets `inputRef.current` to the DOM node, and sets it back to `null` when the element is removed. Use it for focus, scrolling, measuring, media playback, and third-party libraries.",
    "**Job 2: values that don’t affect rendering.** Interval and timeout IDs, an `AbortController`, the previous value of a prop, or whether something already happened. If changing the value should update the screen, use state instead.",
    "**Don’t read or write `ref.current` during render.** Rendering must be pure. Use refs in event handlers and effects. The one exception is lazy initialization: `if (ref.current === null) ref.current = new Thing()`.",
    "**React 19:** `ref` is a normal prop for function components, so `forwardRef` is no longer needed. Ref callbacks can also return a cleanup function.",
  ],
  mentalModelDiagram: `
                 survives a re-render?   changing it re-renders?   use it for
useState         yes                     yes                       what's on screen
useRef           yes                     no                        timer IDs, DOM nodes, previous values
let variable     no (recreated)          no                        temporary values within one render`,

  realWorld: [
    {
      title: 'Focus the first invalid field on checkout',
      scenario: "When a payment form fails validation, move the cursor to the problem field and scroll it into view. That’s an imperative DOM action, and it’s exactly what refs are for.",
      code: `
const cardRef = useRef(null)

function handleSubmit(event) {
  event.preventDefault()
  if (!isValidCard(cardNumber)) {
    cardRef.current.focus()
    cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }
  placeOrder()
}

<input ref={cardRef} value={cardNumber} onChange={event => setCardNumber(event.target.value)} />`,
    },
    {
      title: 'A stopwatch or “Resend OTP” timer',
      scenario: "The elapsed time is shown on screen, so it’s state. The interval ID is only needed to stop the timer later, so it’s a ref. Storing the ID in state would cause a pointless render, and storing it in a plain variable would lose it on the next render.",
      code: `
const [startTime, setStartTime] = useState(null)
const [now, setNow] = useState(null)
const intervalRef = useRef(null)

function handleStart() {
  setStartTime(Date.now())
  setNow(Date.now())
  clearInterval(intervalRef.current)
  intervalRef.current = setInterval(() => setNow(Date.now()), 10)
}

function handleStop() {
  clearInterval(intervalRef.current)
}

const seconds = startTime && now ? (now - startTime) / 1000 : 0`,
      takeaway: 'Ask whether it’s shown on screen. If yes, use state. If no, use a ref.',
    },
    {
      title: 'Wrapping a third-party map or chart',
      scenario: "Libraries like Mapbox, Leaflet, or Chart.js need a real DOM node to draw into, and return an instance you call methods on. A ref holds the container, another holds the instance, and effects create it, update it, and destroy it.",
      code: `
function MapView({ center }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)

  useEffect(() => {
    mapRef.current = new MapLibrary(containerRef.current)
    return () => mapRef.current.destroy()
  }, [])

  useEffect(() => {
    mapRef.current.setCenter(center)
  }, [center])

  return <div ref={containerRef} className="h-80" />
}`,
    },
  ],

  keyCode: `
const [stateCount, setStateCount] = useState(0)   // persists, re-renders
const refCount = useRef(0)                        // persists, no re-render
let variableCount = 0                             // reset on every render

refCount.current += 1        // the value changes, but the screen doesn't update

// DOM ref
const searchRef = useRef(null)
<input ref={searchRef} />
<button onClick={() => searchRef.current.focus()}>Focus</button>`,
  source,

  pitfalls: [
    {
      mistake: 'Using a ref for something displayed on screen.',
      fix: 'Changing it won’t update the UI until something else happens to render. Anything the user sees belongs in state.',
    },
    {
      mistake: 'Reading or writing `ref.current` during rendering.',
      fix: 'It makes the output depend on hidden mutable data, so renders become unpredictable, especially with concurrent rendering. Use refs in handlers and effects.',
    },
    {
      mistake: 'Using a DOM ref before the element exists, such as during the first render or when it’s conditionally hidden.',
      fix: 'React sets `ref.current` after it commits the element, and resets it to `null` when the element is removed. Access it in effects or handlers, and check for `null` if the element is conditional.',
    },
    {
      mistake: 'Passing `ref` to your own component and expecting it to reach a DOM node automatically.',
      fix: 'In React 19, the component receives `ref` as a prop and must pass it on to a DOM element, as this project’s `Input` does. In React 18 and earlier, you needed `forwardRef`.',
    },
  ],

  questions: [
    {
      q: 'What’s the difference between `useRef` and `useState`?',
      a: [
        "Both keep a value between renders. Updating state schedules a re-render and the new value appears on screen. Updating a ref changes `ref.current` immediately and silently, with no re-render. Use state for what the user sees, and refs for things like DOM nodes, timer IDs, and other values that don’t affect rendering.",
      ],
      followUps: [
        {
          q: 'Why not just use a variable declared outside the component?',
          a: 'A module-level variable is shared by every instance of the component, and it persists even after they unmount. A ref belongs to one component instance.',
        },
      ],
    },
    {
      q: 'When would you use a ref?',
      a: [
        "For DOM access, such as focusing an input, scrolling to an element, measuring a size, controlling a video, or giving a node to a library like a map or chart. And for values that need to survive renders without triggering them: interval IDs, `AbortController`s, the previous value of a prop, or a flag like “has this run already”.",
      ],
    },
    {
      q: 'Why shouldn’t you read or write `ref.current` during rendering?',
      a: [
        "React expects rendering to be pure: the same props and state should produce the same output. A ref is mutable data React doesn’t track, so reading it during render can show outdated values, and writing to it is a side effect. React may also render a component several times before committing, so writes during render can happen more often than you expect.",
      ],
      followUps: [
        {
          q: 'Is there an exception?',
          a: 'Lazy initialization: `if (ref.current === null) { ref.current = new VideoPlayer() }`. It runs only once and gives the same result every time.',
        },
      ],
    },
    {
      q: 'How do you give a parent access to a DOM node inside a child component?',
      a: [
        "In React 19, the parent passes `ref` as a prop, and the child passes it on to the DOM element. In React 18 and earlier, the child had to be wrapped in `forwardRef`.",
      ],
      followUps: [
        {
          q: 'What is `useImperativeHandle`?',
          a: 'It lets a component choose what the parent’s ref receives. Instead of the raw DOM node, you expose a small API, such as `{ focus, scrollToBottom }`, which limits what the parent can do.',
        },
      ],
    },
    {
      q: 'What is a callback ref?',
      a: [
        "Instead of a ref object, you pass a function: `ref={node => { … }}`. React calls it with the DOM node when the element is attached. In React 19, the function can return a cleanup that runs when it’s detached. It’s useful for lists of elements, or for running code right when a node appears, like measuring it.",
      ],
    },
  ],

  related: ['effect-cleanup', 'controlled-inputs', 'custom-hooks'],
}
