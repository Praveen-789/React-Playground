import { ThemeContextDemo } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'theme-context',
  title: 'Shared theme with Context',
  category: 'Sharing state',
  description: 'Use the playground’s dark mode to see how Context shares a value across components.',

  tldr: "Context passes a value deep down the tree without passing props through every level. A provider supplies a value, and any component below it reads the value with `useContext` (or `use` in React 19). The state still lives in an ordinary component; Context only delivers it. When the provider’s value changes, every component that reads that context re-renders.",

  predict: {
    question: 'If you toggle dark mode here, will the header button update too?',
    options: ['Yes, both use the same provider', 'No, each button has its own theme'],
    answer: 'Yes, both use the same provider',
    instruction: 'Click either Dark mode button. Watch the readout, both buttons, and the page theme change together.',
    explanation: [
      "`ThemeProvider` owns the theme in `useState`. Context makes that state and its toggle function available to every component below it.",
      'Both buttons and the readout read the context, so none of the components in between need a `theme` prop.',
    ],
  },
  Demo: ThemeContextDemo,

  marvel: {
    emoji: '🎧',
    title: 'Nick Fury’s comms channel',
    body: [
      "Without Context, Fury’s orders are passed by hand: Fury tells Hill, Hill tells Coulson, and Coulson finally tells the agent who needs them. Every agent in the chain carries a message they don’t care about. That’s **prop drilling**.",
      "With Context, Fury speaks on the comms channel (the **provider**), and any agent wearing an earpiece (`useContext`) hears it directly. Agents without an earpiece aren’t interrupted. If a team runs its own local channel (a nested provider), its agents hear the nearest channel.",
      "The catch: every time Fury says something new, everyone on the channel stops to listen (re-renders). That’s why rapid chatter, like live cart updates, doesn’t belong on the main channel.",
    ],
  },

  mentalModel: [
    "**Props are like a note passed hand to hand down a line; Context is a radio broadcast.** The provider broadcasts on a channel, and any component can tune in. Components in between don’t need to know about it.",
    "**Lookup goes upward.** `useContext(ThemeContext)` finds the nearest `ThemeContext` provider above the component. If there’s no provider, it gets the default value passed to `createContext`. This app uses `null` as the default and throws an error in `useTheme`, so a missing provider fails loudly.",
    "**Re-rendering:** when the provider’s value changes (compared with `Object.is`), React re-renders every component that reads that context, even if a parent in between is wrapped in `memo`. Components that don’t read the context aren’t re-rendered by it.",
    "**React 19 syntax:** you can render `<ThemeContext value={…}>` directly; `<ThemeContext.Provider>` still works. You can also read context with `use(ThemeContext)`, which, unlike other hooks, can be called inside an `if`.",
  ],
  mentalModelDiagram: `
<ThemeProvider>                 owns  const [theme, setTheme] = useState(...)
  <ThemeContext value={{ theme, toggleTheme }}>
    <App>
      <header>
        <ThemeToggle />         useTheme()  reads context, re-renders on change
      <LessonPage>              doesn't read context, isn't re-rendered by it
        <ThemeContextDemo>
          <ThemeToggle />       useTheme()  same provider, same value
          <PreviewPanel>        no theme prop needed
            <ThemeReadout />    useTheme()  reads context`,

  realWorld: [
    {
      title: 'Logged-in user (auth)',
      scenario: "Nearly every app has an `AuthProvider`. The navbar avatar, protected routes, the comment form, and the settings page all need the current user, at very different depths in the tree. Passing `user` as a prop through every layout component would be painful.",
      code: `
const AuthContext = createContext(null)

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  async function login(credentials) {
    setUser(await api.login(credentials))
  }

  function logout() {
    setUser(null)
  }

  return <AuthContext value={{ user, login, logout }}>{children}</AuthContext>
}

function Navbar() {
  const { user, logout } = useContext(AuthContext)
  return user
    ? <button onClick={logout}>Sign out {user.name}</button>
    : <a href="/login">Sign in</a>
}`,
      takeaway: 'Context is a good fit for app-wide values that change rarely: user, theme, language, feature flags.',
    },
    {
      title: 'Compound components (Tabs, Menus, Dialogs)',
      scenario: "Component libraries such as Radix UI (which this project’s Button uses for `asChild`) build Tabs, Menus, and Dialogs this way. The parent holds the state and the children read it from context, so users can arrange the pieces freely without wiring props.",
      code: `
const TabsContext = createContext(null)

function Tabs({ defaultValue, children }) {
  const [active, setActive] = useState(defaultValue)
  return <TabsContext value={{ active, setActive }}>{children}</TabsContext>
}

function Tab({ value, children }) {
  const { active, setActive } = useContext(TabsContext)
  return (
    <button aria-selected={active === value} onClick={() => setActive(value)}>
      {children}
    </button>
  )
}

function TabPanel({ value, children }) {
  const { active } = useContext(TabsContext)
  return active === value ? <div>{children}</div> : null
}

<Tabs defaultValue="profile">
  <Tab value="profile">Profile</Tab>
  <Tab value="billing">Billing</Tab>
  <TabPanel value="profile">...</TabPanel>
  <TabPanel value="billing">...</TabPanel>
</Tabs>`,
      takeaway: 'Context is scoped: each `<Tabs>` has its own provider, so two tab groups on one page don’t interfere.',
    },
    {
      title: 'When Context is the wrong tool: a busy shopping cart',
      scenario: "A cart context holds `items`. Each of 200 product cards reads it to show “In cart ✓”. Adding one item gives the context a new value, so all 200 cards re-render. Context has no selectors, so a component can’t subscribe to just part of the value.",
      code: `
// Zustand: this card re-renders only when ITS in-cart flag changes
const inCart = useCartStore(state => state.ids.includes(productId))`,
      takeaway: 'For frequently changing shared state read by many components, split the context or use a store with selectors (Zustand, Redux Toolkit).',
    },
  ],

  keyCode: `
const ThemeContext = createContext(null)

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readTheme)

  function toggleTheme() {
    setTheme(current => current === 'dark' ? 'light' : 'dark')
  }

  // React 19. Older code: <ThemeContext.Provider value={...}>
  return (
    <ThemeContext value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext>
  )
}

// A custom hook with a guard turns a missing provider into a clear error
function useTheme() {
  const value = useContext(ThemeContext)
  if (value === null) throw new Error('useTheme must be used within a ThemeProvider')
  return value
}

function ThemeReadout() {
  const { theme } = useTheme()
  return <p>{theme}</p>
}`,
  source,

  pitfalls: [
    {
      mistake: 'Passing a new object as the value on every render: `value={{ theme, toggleTheme }}`.',
      fix: "Every time the provider re-renders, consumers see a “new” value and re-render. In this app it’s harmless: `ThemeProvider` only re-renders when `theme` changes, and its `children` are created by its parent, so they don’t re-render with it. If a provider re-renders for unrelated reasons, memoize the value. (React Compiler does this automatically.)",
      code: `
const toggleTheme = useCallback(() => {
  setTheme(current => current === 'dark' ? 'light' : 'dark')
}, [])

const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme])

return <ThemeContext value={value}>{children}</ThemeContext>`,
    },
    {
      mistake: 'One giant `AppContext` holding the user, theme, cart, notifications, and more.',
      fix: 'Any change re-renders every consumer. Split contexts by concern and by how often they change. A common pattern is one context for state and another for the stable update functions.',
    },
    {
      mistake: 'Forgetting to wrap the tree in the provider.',
      fix: 'Without a provider, `useContext` quietly returns the default value, which leads to confusing bugs. Use `null` as the default and a custom hook that throws, like `useTheme` in this app.',
    },
    {
      mistake: 'Using Context to avoid passing a prop through one or two levels.',
      fix: 'Plain props are clearer and easier to trace. Also try composition: pass the ready-made element as `children` or as a prop, so the components in between never handle the data.',
    },
  ],

  questions: [
    {
      q: 'Where does the state live when you use Context, and what happens when the provider value changes?',
      a: [
        "The state lives in an ordinary component, here `ThemeProvider` with `useState`. Context only delivers it. `useContext` reads the nearest matching provider above the component. When the provider’s value changes, React re-renders every component that reads that context.",
      ],
      followUps: [
        {
          q: 'If a parent wrapped in `React.memo` sits between the provider and the consumer, does the consumer still update?',
          a: '`memo` only stops re-renders caused by the parent. Context updates go straight to the components that read the context, so the consumer still re-renders.',
        },
      ],
    },
    {
      q: 'When would you choose Context, and when Redux or Zustand?',
      a: [
        "Context suits values that change rarely and are needed widely, such as the theme, the logged-in user, the language, or dependency injection for compound components.",
        "A store suits shared state that changes often and is read by many components. Stores let components subscribe to a slice with selectors, so only the affected components re-render. They also offer devtools, middleware, and a clear update flow.",
      ],
      followUps: [
        {
          q: 'How can you reduce re-renders caused by Context?',
          a: 'Split contexts by concern, memoize the value object, keep fast-changing state lower in the tree, and pass components as `children` so they aren’t re-rendered by the provider. Context has no built-in selectors.',
        },
      ],
    },
    {
      q: 'What is prop drilling, and is Context always the fix?',
      a: [
        "Prop drilling is passing a prop through several components that don’t use it, only so a deeper component can. Context is one fix, but composition is often better: pass the finished element as `children` or a prop, such as `<Layout sidebar={<Avatar user={user} />}>`, so the components in between never touch the data.",
      ],
    },
    {
      q: 'What happens if a component reads a context with no provider above it?',
      a: [
        "It gets the default value passed to `createContext`. That’s why many codebases use `null` as the default and read the context through a custom hook that throws a helpful error.",
      ],
      followUps: [
        {
          q: 'What’s the difference between `useContext` and `use` in React 19?',
          a: '`use(ThemeContext)` reads context the same way, but it can be called conditionally, inside `if` statements or loops. `useContext` follows the normal rules of hooks.',
        },
      ],
    },
  ],

  related: ['lifting-state-up', 'use-reducer', 'effect-cleanup'],
}
