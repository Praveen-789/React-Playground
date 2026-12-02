import { AvoidEffects } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'avoid-effects',
  title: 'You might not need an effect',
  category: 'Effects and refs',
  description: 'See the extra render an unnecessary effect causes, and learn where the code belongs instead.',

  tldr: "Effects are an escape hatch for syncing with systems outside React: the network, timers, browser APIs, and third-party widgets. If you’re calculating a value from props or state, do it during render. If code runs because the user did something, put it in the event handler. Reach for an effect only when code must run because the component is on screen. Unnecessary effects cause extra renders, stale values, and hard-to-follow chains of updates.",

  predict: {
    question: 'How many renders does one keystroke cause in the effect version?',
    options: ['1', '2'],
    answer: '2',
    instruction: 'Type one letter in each panel and compare the render counts.',
    explanation: [
      "In the effect version, the keystroke renders the panel with the **old** full name, the effect runs and calls `setFullName`, and React renders again. That’s two renders, and the first one shows stale data.",
      "In the derived version, the full name is calculated during the same render that handles the keystroke. One render, always correct, and less code.",
    ],
  },
  Demo: AvoidEffects,

  marvel: {
    emoji: '🫙',
    title: 'Don’t call the Hulk to open a pickle jar',
    body: [
      "Effects are the Hulk: powerful, but they arrive late (after the render), smash through extra re-renders, and are hard to control. Save them for real external threats: a server connection, a timer, a third-party map.",
      "For everyday jobs, ask: **who called this in?** If it can be worked out from what you already know (props and state), Banner can do the maths on the spot, during render. If Cap gave a specific order (the user clicked), the hero handles it right then, in the event handler. Only when something must stay in sync for as long as you’re on the scene do you call the Hulk.",
    ],
  },

  mentalModel: [
    "**Effects synchronize with things outside React.** If no external system is involved, you probably don’t need one.",
    "**Calculated from props or state? Compute it during render.** That includes filtered lists, totals, and formatted strings. Use `useMemo` if it’s slow. Storing it and syncing it with an effect costs an extra render and shows stale values in between.",
    "**Caused by a specific user action? Use the event handler.** Sending a form, showing a “purchased” toast, or notifying a parent are all caused by the interaction, so they belong in the handler. In an effect, they also fire at the wrong times, such as on remount.",
    "**Caused by the component being displayed? That’s an effect.** Connecting to a chat room, subscribing to browser events, logging a page view, or fetching data for what’s on screen.",
    "**Watch out for effect chains.** One effect sets state, which triggers another effect, which sets more state. Each step is a render, and the logic is hard to follow. Calculate everything in the event handler instead.",
  ],
  mentalModelDiagram: `
Why does this code need to run?

  It can be calculated from props or state   ->  compute during render (useMemo if slow)
  The user did something specific            ->  event handler
  A prop changed and all state should reset  ->  key on the component
  The component is on screen and must stay
  in sync with something outside React       ->  useEffect`,

  realWorld: [
    {
      title: 'An “Added to cart” toast that shows up again',
      scenario: "On a product page, the toast is triggered by an effect that watches `product.isInCart`. When the user reloads the page or navigates back, the product is still in the cart, so the toast appears again, even though they didn’t click anything.",
      code: `
// ❌ Fires whenever the component sees isInCart === true, including on remount
useEffect(() => {
  if (product.isInCart) showToast('Added ' + product.name + ' to cart')
}, [product])

// ✅ It happened because the user clicked, so do it in the click handler
function handleBuyClick() {
  addToCart(product)
  showToast('Added ' + product.name + ' to cart')
}`,
      takeaway: 'Ask why the code runs. “Because the user clicked” means an event handler.',
    },
    {
      title: 'A sign-up form: one effect, one handler',
      scenario: "Logging that the form was shown is caused by the form appearing on screen, so it’s an effect. Sending the registration is caused by the submit, so it’s an event handler.",
      code: `
function SignupForm() {
  // ✅ Runs because the form was displayed
  useEffect(() => {
    post('/analytics/event', { eventName: 'visit_signup_form' })
  }, [])

  // ✅ Runs because the user submitted
  function handleSubmit(event) {
    event.preventDefault()
    post('/api/register', { firstName, lastName })
  }
}`,
    },
    {
      title: 'Telling the parent about a change',
      scenario: "A toggle switch calls its parent’s `onChange` from an effect after its own state updates. That’s two render passes, and the parent reacts one step late. Update both in the same event instead, or lift the state to the parent.",
      code: `
// ❌ The child renders, then the effect notifies the parent
useEffect(() => {
  onChange(isOn)
}, [isOn, onChange])

// ✅ One event, both updates, one render
function handleClick() {
  const next = !isOn
  setIsOn(next)
  onChange(next)
}`,
    },
  ],

  keyCode: `
// ❌ Redundant state plus an effect: 2 renders, and the first one is stale
const [fullName, setFullName] = useState('')
useEffect(() => {
  setFullName(first + ' ' + last)
}, [first, last])

// ✅ Calculated during render: 1 render, always correct
const fullName = first + ' ' + last`,
  source,

  pitfalls: [
    {
      mistake: 'Resetting all state when a prop changes with `useEffect(() => { setComment(\'\') }, [userId])`.',
      fix: 'The component first renders with the old comment, then again after the reset. Pass a `key` instead (`<Profile key={userId} />`), so React gives it fresh state.',
    },
    {
      mistake: 'Running app-wide setup in an effect: `useEffect(() => { checkAuthToken() }, [])`.',
      fix: 'It runs twice in development and again if the component remounts. Use a module-level flag, or run it before rendering, for example in `main.jsx`.',
      code: `
let didInit = false

function App() {
  useEffect(() => {
    if (didInit) return
    didInit = true
    checkAuthToken()
  }, [])
}`,
    },
    {
      mistake: 'Subscribing to an external store, such as `navigator.onLine` or a store library, with `useEffect` and `useState`.',
      fix: 'Use `useSyncExternalStore`, which is built for this and works correctly with concurrent rendering.',
    },
    {
      mistake: 'Chains of effects, each setting state that triggers the next.',
      fix: 'Every link in the chain is an extra render, and the order is hard to follow. Calculate the next state in the event handler, or derive it during render.',
    },
  ],

  questions: [
    {
      q: 'When should you use `useEffect`, and when shouldn’t you?',
      a: [
        "Use it to synchronize with external systems while a component is on screen: network connections, subscriptions, timers, browser APIs, and non-React widgets.",
        "Don’t use it to calculate values from props or state (do it during render), to respond to user actions (use event handlers), or to reset state when a prop changes (use a `key`). Those cases only add extra renders and bugs.",
      ],
    },
    {
      q: 'Where should code that runs in response to a button click go?',
      a: [
        "In the click handler. It runs because of that specific interaction, and the handler knows exactly what happened. Putting it in an effect that watches state makes it run at the wrong times, for example when the component remounts with the same state.",
      ],
      followUps: [
        {
          q: 'And logging an analytics event when a page is shown?',
          a: 'That’s an effect, because it’s caused by the page being displayed, not by a specific interaction. In development it fires twice because of Strict Mode, which is fine for analytics.',
        },
      ],
    },
    {
      q: 'Is fetching data in `useEffect` bad?',
      a: [
        "It’s not wrong: fetching data for what’s on screen is synchronization with the network. But you must handle race conditions with a cleanup, and you get no caching, no deduplication, no server rendering, and often request waterfalls.",
        "In production, prefer your framework’s data loading or a library such as TanStack Query or SWR.",
      ],
    },
    {
      q: 'What is `useSyncExternalStore`?',
      a: [
        "A hook for reading data from a store outside React. You give it a `subscribe` function and a `getSnapshot` function. React re-renders when the store changes and keeps the UI consistent during concurrent rendering. Libraries like Redux and Zustand use it internally.",
      ],
      followUps: [
        {
          q: 'Give an example.',
          a: '`useSyncExternalStore(subscribe, () => navigator.onLine)`, where `subscribe` adds `online` and `offline` listeners to `window` and returns a function that removes them. The Custom hooks lesson builds this into a `useOnlineStatus` hook.',
        },
      ],
    },
  ],

  related: ['derived-state', 'effect-dependencies', 'list-keys'],
}
