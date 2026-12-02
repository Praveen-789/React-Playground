import { ListKeys } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'list-keys',
  title: 'List keys and identity',
  category: 'Rendering',
  description: 'Watch React keep or lose each row’s state as the list changes order.',

  tldr: "Keys tell React which list item is which between renders. React matches children by key, so a component keeps its state and DOM as long as its key stays the same. Use a stable, unique ID from your data. Index keys break when items are reordered, inserted, or removed, because state then follows the position instead of the item.",

  predict: {
    question: 'Which key keeps Tony’s mission with Tony after you reverse the list?',
    options: ['The array index', 'The hero’s ID'],
    answer: 'The hero’s ID',
    instruction: 'Assign Tony a mission in each list (try “Build a new suit”), then reverse both lists.',
    explanation: [
      "React uses keys to match siblings across renders. An index identifies a position, so the input’s state stays in that position even when a different hero moves there. Natasha ends up with Tony’s mission.",
      'A stable ID identifies the hero, so React moves the row, with its state, to Tony’s new position.',
    ],
  },
  Demo: ListKeys,

  marvel: {
    emoji: '🪑',
    title: 'Seats at the Avengers table',
    body: [
      "Imagine Fury identifies the Avengers by seat number instead of by name. Seat 1 gets the Iron Man suit. Then everyone sits back down in reverse order, and Fury hands seat 1 the suit again, but Natasha is in seat 1 now. That’s an **index key**: the state (the suit) follows the seat, not the hero.",
      "With **ID keys**, Fury knows each hero by name, so the suit goes to Tony wherever he sits.",
      "Changing a key on purpose is like a new recruit taking over a seat: React treats them as a brand-new hero and gives them fresh state, even though the seat is the same.",
    ],
  },

  mentalModel: [
    "**Reconciliation:** when a parent re-renders, React compares the new children with the previous ones. For each child it asks: is this the same component as before? If yes, it keeps its state and DOM and passes the new props. If no, it unmounts the old one and mounts a new one.",
    "**In a list, the key answers that question.** With `key={index}`, “the same component” means “the same slot”. With `key={hero.id}`, it means “the same hero”.",
    "**State belongs to the component instance React keeps, not to the props.** After reversing with index keys, slot 0 still has key `0`, so React reuses that instance and gives it new props. Tony’s mission stays in slot 0, now next to Natasha.",
    "**Changing a key on purpose resets state.** React sees a different component and starts fresh. This app does it with `<LessonPage key={route} />`, so your prediction clears when you switch lessons.",
  ],
  mentalModelDiagram: `
INDEX KEYS: state follows the seat
  before                           after reverse
  key=0        Tony     [suit]     key=0        Natasha  [suit]  <- wrong hero
  key=1        Steve               key=1        Steve
  key=2        Natasha             key=2        Tony

ID KEYS: state follows the hero
  key=tony     Tony     [suit]     key=natasha  Natasha
  key=steve    Steve               key=steve    Steve
  key=natasha  Natasha             key=tony     Tony     [suit]  <- moved with Tony`,

  realWorld: [
    {
      title: 'Removing an item from a shopping cart',
      scenario: "Each cart row has its own local state, such as a quantity being edited or a “gift wrap” checkbox. With index keys, removing the first product shifts every product up one slot, but the local state stays in its slot. The second product now shows the first product’s quantity and gift-wrap choice, and the customer may check out with the wrong options.",
      code: `
// ❌ Remove items[0] and row state slides onto the next product
{items.map((item, index) => <CartRow key={index} item={item} />)}

// ✅ State stays with each product
{items.map(item => <CartRow key={item.sku} item={item} />)}`,
      takeaway: 'Any list that can change and has stateful rows needs real IDs as keys.',
    },
    {
      title: 'New posts at the top of a feed',
      scenario: "A social feed or chat adds new items at the top. With index keys, every existing item gets a new key, so React updates every row, and per-row state (expanded comments, a playing video, an open menu) shifts down onto the wrong post. With post IDs, React inserts one new DOM node and leaves the rest alone.",
      takeaway: 'Correct keys protect both correctness and performance.',
    },
    {
      title: 'Resetting an edit form when the selected record changes',
      scenario: "A contacts screen has a list on the left and an edit form on the right. The form keeps draft text in state. Select a different contact and the previous contact’s unsaved draft is still showing, because it’s the same `<EditContact>` in the same position. A key makes each contact a separate form.",
      code: `
<EditContact key={contact.id} contact={contact} />`,
      takeaway: 'To reset state when an ID changes, use a key instead of a `useEffect` that clears each field.',
    },
  ],

  keyCode: `
function HeroRow({ hero }) {
  const [mission, setMission] = useState('')   // lives in this component instance
  // ...
}

// State follows the seat (position)
rows.map((hero, index) => (
  <HeroRow key={index} hero={hero} />
))

// State follows the hero
rows.map(hero => (
  <HeroRow key={hero.id} hero={hero} />
))`,
  source,

  pitfalls: [
    {
      mistake: 'Generating keys during render: `key={Math.random()}` or `key={crypto.randomUUID()}`.',
      fix: 'Every render produces new keys, so React unmounts and remounts every row each time. Inputs lose focus and text, and it’s slow. Use an ID from your data. If the data has none, create IDs once when the data is loaded or created, not while rendering.',
    },
    {
      mistake: 'Putting the key inside the child component instead of on the element returned from `map`.',
      fix: 'The key goes on the outermost element in the `map` callback. If you need a wrapper with no DOM node, use a keyed `Fragment`.',
      code: `
// ❌ key inside the child does nothing for the list
function Row({ item }) { return <li key={item.id}>{item.name}</li> }

// ✅ key on the element returned from map
items.map(item => <Row key={item.id} item={item} />)

// ✅ multiple elements per item: keyed Fragment
items.map(item => (
  <Fragment key={item.id}>
    <dt>{item.term}</dt>
    <dd>{item.definition}</dd>
  </Fragment>
))`,
    },
    {
      mistake: 'Reading `props.key` in the child.',
      fix: 'It’s `undefined`, because React uses `key` itself and doesn’t pass it on. Pass the ID as a separate prop, such as `id={item.id}`, if the child needs it.',
    },
    {
      mistake: 'Defining a component inside another component: `function Parent() { function Row() {…} … }`.',
      fix: 'Each render creates a new `Row` function, which React treats as a different component type, so it remounts and loses state on every render, for example after every keystroke. Define components at the top level of the module.',
    },
  ],

  questions: [
    {
      q: 'Why does React need keys in lists?',
      a: [
        "So it can match each child in the new render with the same child from the previous render. Keys give items a stable identity, so React can move DOM nodes and keep each component’s state with the right item instead of patching every row by position.",
      ],
      followUps: [
        {
          q: 'What happens if you leave keys out?',
          a: 'React warns in development and uses the index, which has the same problems as index keys.',
        },
        {
          q: 'Do keys need to be globally unique?',
          a: 'No. They only need to be unique among siblings in the same list. Two different lists can use the same IDs.',
        },
      ],
    },
    {
      q: 'Why is the array index a bad key, and when is it acceptable?',
      a: [
        "An index describes a position, not an item. When items are inserted, removed, sorted, or filtered, the same index refers to a different item. State, focus, and uncontrolled input values end up on the wrong row, and React does extra DOM work.",
        "It’s acceptable when the list is static (never reordered, filtered, or inserted into) and the rows have no state, like a fixed list of footer links.",
      ],
    },
    {
      q: 'How can a parent reset a child component’s state?',
      a: [
        "Give the child a different `key`. React treats it as a new component: the old one unmounts (its state is discarded and its effects are cleaned up) and a fresh one mounts.",
      ],
      followUps: [
        {
          q: 'Why not reset the state in a `useEffect` when a prop changes?',
          a: "The component first renders with the stale state, then renders again after the effect, which can cause a flicker. It’s also easy to forget a field. A key is simpler. If only part of the state should reset, you can lift that state up, or compare with the previous prop during render.",
        },
      ],
    },
    {
      q: 'Explain reconciliation in simple terms.',
      a: [
        "After a render, React compares the new element tree with the previous one and applies the smallest set of DOM changes. A generic tree diff would be O(n³), so React uses two rules to make it O(n):",
        "1. Elements of a different type (`<div>` to `<section>`, or `ProfileA` to `ProfileB`) produce a different tree. React tears down the old subtree, including its state, and builds a new one.",
        '2. In a list of children, `key` tells React which items are the same across renders.',
      ],
      followUps: [
        {
          q: 'Why does a component defined inside another component lose its state?',
          a: 'Each render creates a new function, so the type is different every time. By rule 1, React remounts it and the state is lost.',
        },
      ],
    },
  ],

  related: ['state-snapshots', 'derived-state', 'effect-cleanup'],
}
