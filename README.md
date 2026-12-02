# React Playground

A browser-only React project for interview practice. Each lesson takes you from a hands-on demo to an answer you can give out loud in an interview.

## Run locally

Use Node.js 20.19+ or 22.12+.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the URL Vite prints. Build the static app with `npm.cmd run build`.

## Install as an app

Run `npm.cmd run build` followed by `npm.cmd run preview`. Open the preview URL in Chrome or Edge and use the browser's install option. For a hosted copy, serve the built `dist` folder over HTTPS. After the first online load finishes, lessons and the Training Room also work offline.

## What each lesson contains

| Section | Purpose |
| --- | --- |
| 30-second answer | The short answer to say first in an interview |
| Try it | Predict the outcome, run the demo, then check the explanation |
| Marvel moment | A Marvel analogy that makes the idea easy to remember |
| Mental model | How to think about the concept so you can work out new questions |
| In real apps | Production scenarios, the bug you get when it's wrong, and the fix |
| Code | The key snippet, plus the full demo source, which can't go stale |
| Common pitfalls | Mistakes interviewers test for, and what to do instead |
| Interview questions | Sample answers with likely follow-up questions |

**Training Room** (`#training`) collects every question from every lesson as flashcards. Mark each card "Mission ready" or "Needs more training", then practise only the cards that need training. Lesson completion, flashcard progress, and the theme are saved in the browser with `localStorage`.

## Lessons

| Category | Lesson |
| --- | --- |
| State | State snapshots, batching, and updater functions |
| State | Updating objects and arrays (immutability) |
| State | Derived state and a single source of truth |
| State | Lifting state up and one-way data flow |
| State | Controlled vs uncontrolled inputs, React 19 form actions |
| State | `useReducer`, pure reducers, and undo |
| Rendering | List keys, identity, and reconciliation |
| Effects and refs | Effect cleanup, Strict Mode, races, and `useLayoutEffect` |
| Effects and refs | Dependencies, stale closures, and `useEffectEvent` |
| Effects and refs | You might not need an effect, and `useSyncExternalStore` |
| Effects and refs | `useRef` for DOM access and values that don't render |
| Effects and refs | Custom hooks, the Rules of Hooks, and `useDebouncedValue` |
| Sharing state | Context, React 19 provider syntax, and when to use a store instead |

## Project structure

```
src/
  App.jsx                 Shell: hash routing, sidebar, lesson progress
  theme.jsx               ThemeProvider, used by the Context lesson
  hooks/use-stored-state.js
  components/
    LessonPage.jsx        Renders any lesson object
    TrainingRoom.jsx      Flashcards from every lesson's questions
    ui/                   shadcn/ui components
  lessons/
    catalog.js            Lesson order
    <lesson-id>/
      demo.jsx            The runnable demo
      lesson.js           The lesson content
```

## Adding a lesson

1. Create `src/lessons/<id>/demo.jsx` and export the demo component.
2. Create `src/lessons/<id>/lesson.js`, using the template below.
3. Import the lesson in `src/lessons/catalog.js`.

In lesson text, `` `code` `` renders as inline code and `**text**` renders as bold. Any text field can be a string or an array of paragraphs.

```js
import { MyDemo } from './demo'
import source from './demo.jsx?raw'   // the demo's real source, shown on the page

export default {
  id: 'my-lesson',                    // must match the folder name
  title: 'My lesson',
  category: 'State',                  // sidebar group
  description: 'One sentence.',
  tldr: 'The 30-second interview answer.',
  predict: { question, options: [...], answer, instruction, explanation },
  Demo: MyDemo,
  marvel: { emoji, title, body },     // optional analogy; keep interview answers plain
  mentalModel: ['paragraph', ...],
  mentalModelDiagram: `optional ASCII diagram`,
  realWorld: [{ title, scenario, code?, takeaway? }],
  keyCode: `focused snippet`,
  source,
  pitfalls: [{ mistake, fix, code? }],
  questions: [{ q, a, followUps?: [{ q, a }] }],
  related: ['other-lesson-id'],
}
```

## Planned lessons

- **Fundamentals:** JSX and rendering, props and composition, conditional rendering, events
- **Sharing state:** Context performance, Zustand, Redux Toolkit
- **Performance:** what causes re-renders, `memo`/`useMemo`/`useCallback`, React Compiler, `lazy` and Suspense
- **React 18/19:** `useTransition`, `useDeferredValue`, `use`, Actions, `useOptimistic`, error boundaries, portals
- **Theory:** virtual DOM, Fiber, SSR and Server Components
