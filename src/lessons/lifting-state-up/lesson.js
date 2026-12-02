import { LiftingStateUp } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'lifting-state-up',
  title: 'Lifting state up',
  category: 'State',
  description: 'Share state between sibling components by moving it to their closest common parent.',

  tldr: "When two components need the same state, or must stay in sync, move that state to their closest common parent. The parent passes the value down as props, and passes functions down so the children can ask for changes. Data flows down and events flow up. This is React’s one-way data flow.",

  predict: {
    question: 'In the “State in each card” list, can two heroes be the leader at the same time?',
    options: ['Yes', 'No, React prevents it'],
    answer: 'Yes',
    instruction: 'Click “Make leader” on two heroes in each list and compare.',
    explanation: [
      "Each self-managed card has its own `isLeader` state, and cards can’t see each other’s state, so nothing stops two leaders. The parent can’t even tell who the leader is.",
      "In the lifted version, the parent stores a single `leaderId`. Each card receives `isLeader` as a prop and calls `onSelect` to ask for a change. A single value can only point to one hero.",
    ],
  },
  Demo: LiftingStateUp,

  marvel: {
    emoji: '🛡️',
    title: 'Cap calls the plays',
    body: [
      "In the Battle of New York, the Avengers don’t each decide the plan on their own. Captain America holds the plan (**the state**) and tells each hero their role (**props**): “Hawkeye, rooftops. Thor, the portal.” When something changes, the heroes radio it back up (**callback props**), and Cap updates the plan for everyone.",
      "If every hero kept their own version of the plan, you’d get three people leading and nobody guarding the rooftops. That’s the left list in the demo.",
    ],
  },

  mentalModel: [
    "**Find the closest common parent.** List every component that reads or changes the state. Move the state to the closest component above all of them. If none fits naturally, create one.",
    "**Children become controlled.** Instead of owning the value, a child receives it as a prop (`isLeader`) along with a function to request changes (`onSelect`). It renders what it’s told.",
    "**Data flows down, events flow up.** Props go from parent to child. A child never changes a parent’s state directly; it calls a function the parent gave it. This one-way flow makes it easy to trace where any value comes from.",
    "**Lift only as high as needed.** State lifted too high re-renders more of the app on each change, and has to be passed through many layers. Keep state close to where it’s used (colocation). Lift it only when sharing requires it.",
  ],
  mentalModelDiagram: `
BEFORE: each card owns its state         AFTER: the parent owns it
<Team>                                   <Team>  leaderId = 'steve'
  <Card>  isLeader (own)                   <Card isLeader={true}  onSelect={...} />
  <Card>  isLeader (own)                   <Card isLeader={false} onSelect={...} />
  <Card>  isLeader (own)                   <Card isLeader={false} onSelect={...} />
cards can't see each other                 data flows down (props)
                                           events flow up (onSelect)`,

  realWorld: [
    {
      title: 'An FAQ accordion where only one answer is open',
      scenario: "On a pricing page FAQ, opening one question should close the one that was open. If each panel owns its own `isOpen` state, it can’t close the others. Lift `openId` to the FAQ list.",
      code: `
function Faq({ items }) {
  const [openId, setOpenId] = useState(null)

  return items.map(item => (
    <FaqPanel
      key={item.id}
      item={item}
      isOpen={item.id === openId}
      onToggle={() => setOpenId(current => current === item.id ? null : item.id)}
    />
  ))
}`,
    },
    {
      title: 'Search bar and results in separate components',
      scenario: "On a store page, `<SearchBar>` sits in the header and `<ProductGrid>` in the main area. Both need `query`, so it lives in `<ProductPage>`, which passes it down to both. Many apps lift it even further, into the URL (`?q=shoes`), so searches can be shared and survive a refresh.",
      code: `
function ProductPage() {
  const [query, setQuery] = useState('')

  return (
    <>
      <SearchBar query={query} onQueryChange={setQuery} />
      <ProductGrid query={query} />
    </>
  )
}`,
      takeaway: 'Siblings never talk directly. They share through their parent.',
    },
    {
      title: 'A currency converter (INR and USD)',
      scenario: "Two inputs must always agree. Storing both values means syncing them by hand. Instead, lift one value to the parent and derive the other.",
      code: `
function CurrencyConverter({ rupeesPerDollar }) {
  const [rupees, setRupees] = useState(0)

  return (
    <>
      <AmountInput label="INR" value={rupees} onChange={setRupees} />
      <AmountInput
        label="USD"
        value={rupees / rupeesPerDollar}
        onChange={dollars => setRupees(dollars * rupeesPerDollar)}
      />
    </>
  )
}`,
      takeaway: 'Lifting state up and derived state work together: one stored value, everything else calculated.',
    },
  ],

  keyCode: `
// Parent owns the state
function Team() {
  const [leaderId, setLeaderId] = useState(null)

  return heroes.map(hero => (
    <HeroCard
      key={hero.id}
      hero={hero}
      isLeader={hero.id === leaderId}          // data flows down
      onSelect={() => setLeaderId(hero.id)}    // events flow up
    />
  ))
}

// Child is controlled: no state of its own
function HeroCard({ hero, isLeader, onSelect }) {
  return <button onClick={onSelect} disabled={isLeader}>{hero.name}</button>
}`,
  source,

  pitfalls: [
    {
      mistake: 'Calling the callback during render: `onClick={onSelect(hero.id)}`.',
      fix: 'That calls `onSelect` while rendering, which sets state, causes another render, and loops (“Too many re-renders”). Pass a function: `onClick={() => onSelect(hero.id)}`.',
    },
    {
      mistake: 'Keeping a copy of the shared value in each child and syncing them with effects.',
      fix: 'Remove the copies. One owner holds the state, and the children read it from props.',
    },
    {
      mistake: 'Lifting everything to the top-level `App` “just in case”.',
      fix: 'Every change then re-renders a large part of the tree, and props have to be passed through many layers. Keep state as close as possible to the components that use it.',
    },
    {
      mistake: 'Copying a prop into a child’s own state (`useState(props.isLeader)`).',
      fix: 'The child stops following the parent after the first render. A controlled child should read the prop directly.',
    },
  ],

  questions: [
    {
      q: 'What does “lifting state up” mean, and when do you do it?',
      a: [
        "Moving state from child components to their closest common parent, so several components can share it and stay in sync. The parent passes the value down as props, and passes callbacks so the children can request changes. You do it as soon as two components need the same state, or one component needs to react to another’s state.",
      ],
    },
    {
      q: 'What is one-way data flow?',
      a: [
        "Data moves from parent to child through props. A child can’t change its props or its parent’s state directly. Instead, it calls a function the parent passed down, and the parent updates its state and re-renders. Every value has one owner, which makes it easy to trace where data comes from and why it changed.",
      ],
      followUps: [
        {
          q: 'How does a child update the parent’s state, then?',
          a: 'The parent passes a callback such as `onSelect` or `onChange`. The child calls it with the new information, and the parent decides how to update its own state.',
        },
      ],
    },
    {
      q: 'How do you decide where a piece of state should live?',
      a: [
        "Find every component that reads or changes it, then put it in their closest common parent. If it’s only used in one component, keep it there (colocation). If the common parent is far above, and lots of components in between would only pass the value along, consider composition (passing `children`), Context, or a state library.",
      ],
    },
    {
      q: 'What’s a controlled component, in the general sense?',
      a: [
        "A component whose important value comes from props, not its own state. The parent controls it completely. An uncontrolled component keeps that value in its own state, which is simpler to use but harder to coordinate. Form inputs are the most common example, covered in the next lesson.",
      ],
    },
  ],

  related: ['derived-state', 'controlled-inputs', 'theme-context'],
}
