import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useStoredState } from '@/hooks/use-stored-state'
import { lessons } from '@/lessons/catalog'
import { AnswerBody } from './AnswerBody'
import { renderInline } from './RichText'

const statusKey = 'react-playground.flashcards'

// Every interview question from every lesson becomes a card.
const allCards = lessons.flatMap(lesson =>
  lesson.questions.map((question, index) => ({ id: lesson.id + ':' + index, lesson, question })),
)
const cardsById = new Map(allCards.map(card => [card.id, card]))

const filters = [
  { id: 'all', label: 'All', matches: () => true },
  { id: 'new', label: 'Not seen', matches: status => status === undefined },
  { id: 'review', label: 'Needs training', matches: status => status === 'review' },
]

const statusLabels = { known: 'Last time: mission ready', review: 'Last time: needs more training' }

function parseStatuses(saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {}
  return Object.fromEntries(
    Object.entries(saved).filter(([id, status]) => cardsById.has(id) && (status === 'known' || status === 'review')),
  )
}

function shuffle(items) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function Flashcard({ card, status, position, total, onMark }) {
  // The parent renders this with key={card.id}, so `revealed` resets
  // for each new card (see the List keys lesson).
  const [revealed, setRevealed] = useState(false)

  return (
    <Card>
      <CardContent className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <a href={'#' + card.lesson.id} className="font-medium text-primary underline-offset-4 hover:underline">
            {card.lesson.title}
          </a>
          <span className="text-muted-foreground tabular-nums">
            {status && <span className="mr-3">{statusLabels[status]}</span>}
            {position} / {total}
          </span>
        </div>
        <h3 className="text-xl font-semibold leading-snug">{renderInline(card.question.q)}</h3>
        {revealed ? (
          <>
            <AnswerBody question={card.question} />
            <div className="flex flex-wrap gap-2 border-t pt-4">
              <Button onClick={() => onMark('known')}>Mission ready</Button>
              <Button variant="outline" onClick={() => onMark('review')}>Needs more training</Button>
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Say your answer out loud first, then check it.</p>
            <Button onClick={() => setRevealed(true)}>Show answer</Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function TrainingRoom() {
  const [statuses, setStatuses] = useStoredState(statusKey, parseStatuses)
  const [filterId, setFilterId] = useState('all')
  const [order, setOrder] = useState(() => allCards.map(card => card.id))
  const [index, setIndex] = useState(0)

  // Derived during render, not stored in state.
  const filter = filters.find(item => item.id === filterId)
  const visible = order.filter(id => filter.matches(statuses[id]))
  const card = cardsById.get(visible[index])
  const known = allCards.filter(item => statuses[item.id] === 'known').length
  const review = allCards.filter(item => statuses[item.id] === 'review').length

  function chooseFilter(id) {
    setFilterId(id)
    setIndex(0)
  }

  function mark(status) {
    setStatuses(current => ({ ...current, [card.id]: status }))
    // If the card still belongs in this filter, move on. Otherwise it drops
    // out of the list and the next card takes its place at the same index.
    if (filter.matches(status)) setIndex(current => current + 1)
  }

  function restart(shuffled) {
    if (shuffled) setOrder(current => shuffle(current))
    setIndex(0)
  }

  function resetProgress() {
    if (window.confirm('Reset all Training Room progress?')) {
      setStatuses({})
      setIndex(0)
    }
  }

  return (
    <section className="min-w-0 space-y-5" aria-labelledby="training-heading">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Avengers training</p>
        <h2 id="training-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Training Room</h2>
        <p className="text-muted-foreground">
          Every interview question from every lesson, as flashcards. Answer out loud, reveal the answer, then be honest: mission ready, or more training?
        </p>
      </header>

      <p role="status" className="flex flex-wrap gap-x-5 gap-y-1 text-sm tabular-nums">
        <span><strong className="text-lg">{known}</strong> mission ready</span>
        <span><strong className="text-lg">{review}</strong> need training</span>
        <span><strong className="text-lg">{allCards.length - known - review}</strong> not seen</span>
      </p>

      {/* Filters and actions are separate groups, so they wrap cleanly on narrow screens */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Show cards" className="flex flex-wrap gap-2">
          {filters.map(item => (
            <Button
              key={item.id}
              size="sm"
              variant={item.id === filterId ? 'default' : 'outline'}
              aria-pressed={item.id === filterId}
              onClick={() => chooseFilter(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => restart(true)}>Shuffle</Button>
          <Button size="sm" variant="ghost" onClick={resetProgress}>Reset progress</Button>
        </div>
      </div>

      {card ? (
        <>
          <Flashcard
            key={card.id}
            card={card}
            status={statuses[card.id]}
            position={index + 1}
            total={visible.length}
            onMark={mark}
          />
          <div className="flex gap-2">
            <Button variant="outline" disabled={index === 0} onClick={() => setIndex(current => current - 1)}>
              Previous
            </Button>
            <Button variant="outline" onClick={() => setIndex(current => current + 1)}>Skip</Button>
          </div>
        </>
      ) : (
        <Card>
          <CardContent className="space-y-4">
            {visible.length === 0 ? (
              <p>No cards in “{filter.label}” right now.</p>
            ) : (
              <>
                <p className="text-lg font-semibold">Training complete: you’ve been through all {visible.length} cards in this set.</p>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => restart(false)}>Start again</Button>
                  <Button variant="outline" onClick={() => restart(true)}>Shuffle and start again</Button>
                  {review > 0 && filterId !== 'review' && (
                    <Button variant="outline" onClick={() => chooseFilter('review')}>Train the {review} that need work</Button>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </section>
  )
}
