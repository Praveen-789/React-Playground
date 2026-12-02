import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { TrainingRoom } from '@/components/TrainingRoom'
import { LessonPage } from '@/components/LessonPage'
import { useStoredState } from '@/hooks/use-stored-state'
import { lessons } from './lessons/catalog'
import { ThemeToggle } from './theme'

const progressKey = 'react-playground.completed'
const trainingRoute = 'training'
const questionCount = lessons.reduce((sum, lesson) => sum + lesson.questions.length, 0)

// Group lessons by category, keeping catalog order.
const lessonGroups = [...new Set(lessons.map(lesson => lesson.category))].map(category => ({
  category,
  items: lessons.filter(lesson => lesson.category === category),
}))

const navLinkClass =
  'flex items-center justify-between gap-2 rounded-lg border-s-2 border-transparent px-3 py-2 text-sm font-medium motion-safe:transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring aria-[current=page]:border-primary aria-[current=page]:bg-accent aria-[current=page]:text-primary'

function currentRoute() {
  const hash = window.location.hash.slice(1)
  if (hash === trainingRoute || hash === 'interview') return trainingRoute
  return lessons.find(lesson => lesson.id === hash)?.id ?? lessons[0].id
}

function parseProgress(saved) {
  return Array.isArray(saved) ? lessons.filter(lesson => saved.includes(lesson.id)).map(lesson => lesson.id) : []
}

// The lesson list. Rendered as a sidebar on wide screens and inside the menu on phones.
function PlaygroundNav({ route, completed }) {
  return (
    <nav aria-label="Playground" className="rounded-xl border bg-card p-2.5 shadow-sm">
      <a href={'#' + trainingRoute} aria-current={route === trainingRoute ? 'page' : undefined} className={navLinkClass}>
        Training Room
        <span className="text-xs text-muted-foreground tabular-nums">{questionCount} Qs</span>
      </a>

      <div className="mt-2 border-t pt-3">
        <div className="px-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <h2 className="text-sm font-semibold">Lessons</h2>
            <p className="text-xs text-muted-foreground tabular-nums">
              {completed.length}/{lessons.length} complete
            </p>
          </div>
          <div aria-hidden="true" className="mt-2 grid auto-cols-fr grid-flow-col gap-1">
            {lessons.map((item, index) => (
              <span key={item.id} className={`h-1 rounded-full ${index < completed.length ? 'bg-primary' : 'bg-muted'}`} />
            ))}
          </div>
        </div>
        {lessonGroups.map(group => (
          <div key={group.category} className="mt-3">
            <h3 className="mb-1 ml-3 w-fit rounded bg-primary/10 px-1.5 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-primary">{group.category}</h3>
            <ul className="grid gap-1">
              {group.items.map(item => (
                <li key={item.id}>
                  <a href={'#' + item.id} aria-current={item.id === route ? 'page' : undefined} className={navLinkClass}>
                    {item.title}
                    {completed.includes(item.id) && <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-xs font-semibold text-primary">Done</span>}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  )
}

function MenuIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  )
}

export default function App() {
  const [route, setRoute] = useState(currentRoute)
  const [completed, setCompleted] = useStoredState(progressKey, parseProgress)
  const menuRef = useRef(null)
  const lesson = lessons.find(item => item.id === route)
  const pageTitle = route === trainingRoute ? 'Training Room' : lesson.title

  useEffect(() => {
    function handleHashChange() {
      setRoute(currentRoute())
      window.scrollTo(0, 0)
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  function toggleCompleted(id) {
    setCompleted(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  }

  function openMenu() {
    const menu = menuRef.current
    menu.showModal()
    menu.querySelector('[aria-current=page]')?.scrollIntoView({ block: 'center' })
  }

  // Close when a link is chosen, or when the dimmed backdrop outside the panel is tapped.
  function handleMenuClick(event) {
    if (event.target === event.currentTarget || event.target.closest('a')) menuRef.current.close()
  }

  return (
    <>
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-4 sm:px-8">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent font-mono font-semibold text-primary">{'{ }'}</span>
          <div>
            <h1 className="text-lg font-semibold leading-tight">React Playground</h1>
            <p className="text-sm text-muted-foreground">React interview practice</p>
          </div>
          <div className="ml-auto"><ThemeToggle /></div>
        </div>
      </header>

      {/* Phones: a compact sticky bar instead of the full lesson list */}
      <div className="sticky top-0 z-20 border-b bg-card/95 backdrop-blur md:hidden">
        <div className="flex items-center gap-3 px-5 py-2.5 sm:px-8">
          <Button variant="outline" size="sm" aria-haspopup="dialog" onClick={openMenu}>
            <MenuIcon />
            Lessons
          </Button>
          <p className="min-w-0 flex-1 truncate text-sm font-medium" aria-live="polite">{pageTitle}</p>
          <p className="shrink-0 text-xs text-muted-foreground tabular-nums">
            <span className="sr-only">Completed </span>{completed.length}/{lessons.length}
          </p>
        </div>
      </div>

      <dialog
        ref={menuRef}
        aria-label="Lessons"
        onClick={handleMenuClick}
        className="m-0 h-dvh max-h-none w-[min(21rem,88vw)] max-w-none bg-background p-0 text-foreground backdrop:bg-black/50 md:hidden"
      >
        <div className="flex h-full flex-col gap-3 overflow-y-auto p-3">
          <div className="flex items-center justify-between px-1">
            <p className="font-semibold">React Playground</p>
            <Button variant="ghost" size="sm" onClick={() => menuRef.current.close()}>Close</Button>
          </div>
          <PlaygroundNav route={route} completed={completed} />
        </div>
      </dialog>

      <div className="mx-auto grid max-w-6xl gap-7 px-5 py-6 sm:px-8 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10 md:py-10">
        <aside className="hidden md:sticky md:top-8 md:block md:self-start">
          <PlaygroundNav route={route} completed={completed} />
        </aside>

        <main className="min-w-0">
          {route === trainingRoute ? (
            <TrainingRoom />
          ) : (
            // key={route} gives each lesson a fresh component, so its
            // prediction and revealed answers reset when you switch lessons.
            <LessonPage
              key={route}
              lesson={lesson}
              completed={completed.includes(route)}
              onToggleCompleted={() => toggleCompleted(route)}
            />
          )}
        </main>
      </div>
    </>
  )
}
