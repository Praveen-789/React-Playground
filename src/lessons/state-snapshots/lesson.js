import { StateSnapshots } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'state-snapshots',
  title: 'State snapshots',
  category: 'State',
  description: 'See how an event handler reads state, and how React queues and batches updates.',

  tldr: "State is a snapshot. During a render, `count` is a constant. Calling `setCount` doesn’t change it; it asks React for a new render. Passing a value queues “replace with this value”. Passing a function like `c => c + 1` queues “compute from the latest pending value”. React batches all the updates from one event into a single re-render.",

  predict: {
    question: 'How much will three `setCount(count + 1)` calls in one click increase the count?',
    options: ['By 1', 'By 3'],
    answer: 'By 1',
    instruction: 'Try the three direct updates first. Then try the three updater functions.',
    explanation: [
      "Each call in the first handler reads the same `count` from the current render, so it queues the same replacement value three times: “set to 1”, “set to 1”, “set to 1”.",
      "Each updater function in the second handler receives the result of the previous queued update, so the values chain: 0 → 1 → 2 → 3.",
    ],
  },
  Demo: StateSnapshots,

  marvel: {
    emoji: '🕰️',
    title: 'The time heist',
    body: [
      "When the Avengers go back to 2012, nothing they do there changes 2023. That past is fixed. A render works the same way: inside your click handler, `count` is locked to the value it had when that render happened. `setCount` doesn’t rewrite it; it schedules a new timeline, the next render.",
      "So three `setCount(count + 1)` calls are three Avengers each reporting from the same moment: “the score was 0, make it 1”. The result is 1.",
      "The updater form is different. Each Avenger says “whatever the score is when my turn comes, add 1”, so the updates stack: 1, 2, 3.",
    ],
  },

  mentalModel: [
    "**Each render is a photo.** React calls your component function, and everything inside it (props, state, event handlers) is fixed for that render. An event handler created during that render sees the values in that photo, and `count` is a constant inside it.",
    "**A setter doesn’t edit the photo; it asks for a new one.** `setCount` adds an entry to a queue for that state and schedules a re-render. The variable in your current code never changes.",
    "**The queue is processed in order on the next render.** A plain value means “replace with this”. A function means “take whatever is pending and compute from it”.",
    "**Batching:** React waits until your event handler finishes, then processes all the queued updates in a single re-render. Three setter calls produce one render, not three.",
  ],
  mentalModelDiagram: `
Click "Run three direct updates"   (this render has count = 0)

  setCount(count + 1)    queue: [set 1]
  setCount(count + 1)    queue: [set 1, set 1]
  setCount(count + 1)    queue: [set 1, set 1, set 1]
  handler ends           one re-render: 0 -> 1 -> 1 -> 1   = 1

Click "Run three updater functions"   (count = 0)

  setCount(c => c + 1)   queue: [c => c + 1]
  setCount(c => c + 1)   queue: [c => c + 1, c => c + 1]
  setCount(c => c + 1)   queue: [c => c + 1, c => c + 1, c => c + 1]
  handler ends           one re-render: 0 -> 1 -> 2 -> 3   = 3`,

  realWorld: [
    {
      title: 'Optimistic “like” button with rollback',
      scenario: "Instagram-style likes: you bump the count immediately so the UI feels instant, then call the API. If the request fails, you undo it. The rollback is wrong if it uses the snapshot: after the `await`, `likes` is still the value from before the click, so `likes - 1` goes one below where you started.",
      code: `
async function handleLike() {
  setLikes(likes + 1)              // 10 -> 11 (optimistic)
  try {
    await api.likePost(postId)
  } catch {
    setLikes(likes - 1)            // ❌ likes is still 10 here, so it shows 9
    // ✅ setLikes(current => current - 1)   back to 10
  }
}`,
      takeaway: "An `await` doesn’t refresh your snapshot. Use an updater whenever the new value depends on the old one.",
    },
    {
      title: 'Live unread counter from a WebSocket',
      scenario: "A chat header shows an unread badge. You subscribe to the socket once, on mount. The message callback was created during the first render, so it holds `unread = 0` forever. Every message sets the count to 0 + 1, and the badge is stuck at 1. This is called a **stale closure**.",
      code: `
useEffect(() => {
  const socket = openChatSocket()

  socket.on('message', () => {
    setUnread(unread + 1)                 // ❌ always 0 + 1
    // ✅ setUnread(current => current + 1)
  })

  return () => socket.close()
}, [])`,
      takeaway: "Callbacks that outlive a render (subscriptions, intervals, timeouts) see old state. An updater always receives the latest value.",
    },
    {
      title: 'Analytics logs the wrong checkout step',
      scenario: "In a checkout wizard, you move to the next step and send an analytics event. The event reports the step the user is leaving, because `step` hasn’t changed in this render.",
      code: `
// ❌ Logs the step you are leaving
function goNext() {
  setStep(step + 1)
  analytics.track('checkout_step', { step })
}

// ✅ Compute the next value once and use it everywhere
function goNext() {
  const nextStep = step + 1
  setStep(nextStep)
  analytics.track('checkout_step', { step: nextStep })
}`,
      takeaway: 'If you need the new value in the same handler, store it in a variable first.',
    },
  ],

  keyCode: `
function addFromSnapshot() {
  // count is the same constant in all three lines
  setCount(count + 1)
  setCount(count + 1)
  setCount(count + 1)
}

function addWithUpdater() {
  // each function receives the result of the one before
  setCount(current => current + 1)
  setCount(current => current + 1)
  setCount(current => current + 1)
}`,
  source,

  pitfalls: [
    {
      mistake: 'Expecting state to change right after calling the setter: `setCount(count + 1); console.log(count)` logs the old value.',
      fix: 'The setter schedules a render; it never changes the current variable. Put the next value in a local variable if you need it now.',
    },
    {
      mistake: 'Mutating an object or array and passing the same reference back: `cart.items.push(item); setCart(cart)`.',
      fix: 'React compares old and new state with `Object.is`. It’s the same object, so React may skip the render. Create a new object or array instead.',
      code: `
setCart(current => ({ ...current, items: [...current.items, item] }))`,
    },
    {
      mistake: 'Putting side effects inside an updater: `setCount(c => { api.save(c + 1); return c + 1 })`.',
      fix: 'Updaters must be pure: only compute and return. In development, Strict Mode calls them twice to catch this, so the API call would run twice. Do side effects in the event handler.',
    },
    {
      mistake: 'Thinking the updater form makes the update synchronous.',
      fix: 'It is still queued and batched. It only changes what value the update is computed from.',
    },
  ],

  questions: [
    {
      q: 'Why doesn’t `console.log(count)` show the new value right after `setCount(count + 1)`?',
      a: [
        "Because state is a snapshot for each render. `count` is a constant captured by this render’s handler. `setCount` doesn’t mutate it; it queues an update and schedules a re-render. The new value exists only in the next render, when React calls the component function again with a new `count`.",
      ],
      followUps: [
        {
          q: 'So how do you use the new value immediately?',
          a: "Compute it into a variable (`const next = count + 1`), pass that to the setter, and use the variable. If you need to react to the change after it renders, for example to sync something outside React, that’s a job for an effect.",
        },
      ],
    },
    {
      q: 'When should you pass a function to a state setter?',
      a: [
        "When the next state depends on the previous state. This matters most when you update the same state several times in one event, or from a callback that outlives the render: timeouts, intervals, subscriptions, or code after an `await`. The updater receives the latest pending state, so it can’t be stale.",
        'Updaters must be pure. They only return the next value, with no side effects.',
      ],
      followUps: [
        {
          q: 'Is it wrong to always use the updater form?',
          a: "Not wrong, just noisier. A common convention: use the updater when the new value is calculated from the old one, and the plain form when you set an unrelated value, like `setName(event.target.value)`.",
        },
      ],
    },
    {
      q: 'What is batching, and what changed in React 18?',
      a: [
        "Batching means React groups several state updates into one re-render. Before React 18, React only batched inside its own event handlers. Updates in `setTimeout`, promises, or native event listeners each caused a separate render. With `createRoot`, React 18 added **automatic batching**, so updates are batched everywhere.",
      ],
      followUps: [
        {
          q: 'How do you opt out of batching?',
          a: "`flushSync` from `react-dom` makes React apply an update and update the DOM immediately. It’s rarely needed. One example is adding an item to a list and scrolling it into view on the next line. It hurts performance, so use it sparingly.",
        },
      ],
    },
    {
      q: 'If `count` is already 5 and you call `setCount(5)`, does the component re-render?',
      a: [
        "Normally no. React compares the old and new value with `Object.is`. If they’re equal, it skips re-rendering the component and its children. (React may occasionally call the component once before bailing out, but it won’t commit any changes.)",
        'This is also why mutating an object and setting the same reference can be ignored: the same reference means “nothing changed”.',
      ],
      followUps: [
        {
          q: 'What about `setUser({ ...user })` when nothing actually changed?',
          a: 'That’s a new object, so `Object.is` returns false and React re-renders, even though the data is the same.',
        },
      ],
    },
  ],

  related: ['immutable-updates', 'effect-cleanup', 'list-keys'],
}
