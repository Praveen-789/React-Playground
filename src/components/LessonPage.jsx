import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { lessons } from '@/lessons/catalog'
import { AnswerBody } from './AnswerBody'
import { CodeBlock } from './CodeBlock'
import { Paragraphs, Text, renderInline } from './RichText'

function Section({ title, description, children }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle><h3 className="text-lg">{title}</h3></CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  )
}

// A memorable analogy. The precise explanation follows it, and the
// interview answers stay in plain React terms.
function MarvelMoment({ emoji, title, body }) {
  return (
    <aside
      aria-label={'Marvel moment: ' + title}
      className="space-y-2 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/70 dark:bg-red-950/30"
    >
      <p className="font-semibold text-red-800 dark:text-red-200">
        <span aria-hidden="true" className="mr-2">{emoji}</span>
        Marvel moment: {title}
      </p>
      <div className="space-y-2 leading-7">
        <Paragraphs items={body} />
      </div>
    </aside>
  )
}

function TryIt({ lesson }) {
  const [prediction, setPrediction] = useState(null)
  const { predict, Demo } = lesson

  return (
    <Section title="Try it" description="Make a prediction first, then run the demo.">
      <fieldset className="space-y-3">
        <legend className="font-medium">{renderInline(predict.question)}</legend>
        <div className="flex flex-wrap gap-2">
          {predict.options.map(option => (
            <Button
              key={option}
              variant={prediction === option ? 'default' : 'outline'}
              aria-pressed={prediction === option}
              onClick={() => setPrediction(option)}
            >
              {option}
            </Button>
          ))}
        </div>
      </fieldset>
      <div className="space-y-3 border-t pt-4">
        <Text className="text-sm text-muted-foreground">{predict.instruction}</Text>
        <Demo />
      </div>
      <details className="border-t pt-4">
        <summary className="cursor-pointer font-medium text-primary">Why does it work this way?</summary>
        <div className="mt-3 space-y-2">
          <p className="font-medium">
            {prediction === null && 'Answer: '}
            {prediction !== null && (prediction === predict.answer ? 'You got it. ' : 'Correct answer: ')}
            {predict.answer}
          </p>
          <Paragraphs items={predict.explanation} className="leading-7 text-muted-foreground" />
        </div>
      </details>
    </Section>
  )
}

function InterviewQuestion({ question, number }) {
  const [revealed, setRevealed] = useState(false)

  return (
    <li className="space-y-3 rounded-lg border p-4">
      <p className="font-medium">
        <span className="mr-2 font-mono text-sm text-primary">Q{number}</span>
        {renderInline(question.q)}
      </p>
      <Button variant="outline" size="sm" aria-expanded={revealed} onClick={() => setRevealed(current => !current)}>
        {revealed ? 'Hide answer' : 'Show answer'}
      </Button>
      {revealed && <AnswerBody question={question} />}
    </li>
  )
}

const pagerLinkClass =
  'flex min-w-0 flex-col gap-0.5 rounded-xl border bg-card px-4 py-3 shadow-sm hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

function LessonPager({ lessonId }) {
  const index = lessons.findIndex(item => item.id === lessonId)
  const previous = lessons[index - 1]
  const next = lessons[index + 1]

  return (
    <nav aria-label="Previous and next lesson" className="grid gap-3 sm:grid-cols-2">
      {previous ? (
        <a href={'#' + previous.id} rel="prev" className={pagerLinkClass}>
          <span className="text-xs text-muted-foreground">← Previous</span>
          <span className="truncate font-medium">{previous.title}</span>
        </a>
      ) : <span className="hidden sm:block" />}
      <a href={next ? '#' + next.id : '#training'} rel="next" className={pagerLinkClass + ' sm:items-end sm:text-right'}>
        <span className="text-xs text-muted-foreground">Next →</span>
        <span className="truncate font-medium">{next ? next.title : 'Training Room'}</span>
      </a>
    </nav>
  )
}

export function LessonPage({ lesson, completed, onToggleCompleted }) {
  const related = lessons.filter(item => lesson.related?.includes(item.id))

  return (
    <article className="min-w-0 space-y-5">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">{lesson.category}</p>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{lesson.title}</h2>
        <Text className="text-muted-foreground">{lesson.description}</Text>
      </header>

      <section aria-labelledby="tldr-heading" className="rounded-xl border-l-4 border-primary bg-accent px-5 py-4">
        <h3 id="tldr-heading" className="text-sm font-semibold uppercase tracking-wide text-primary">
          Your 30-second interview answer
        </h3>
        <Text className="mt-2 leading-7">{lesson.tldr}</Text>
      </section>

      <TryIt lesson={lesson} />

      <Section title="Mental model" description="How to think about it, so you can work out the answers yourself.">
        {lesson.marvel && <MarvelMoment {...lesson.marvel} />}
        <div className="space-y-3 leading-7">
          <Paragraphs items={lesson.mentalModel} />
        </div>
        {lesson.mentalModelDiagram && <CodeBlock code={lesson.mentalModelDiagram} label="Mental model diagram" />}
      </Section>

      <Section title="In real apps" description="Where this shows up in production code, and the bug you get when it’s wrong.">
        <div className="divide-y">
          {lesson.realWorld.map(example => (
            <section key={example.title} className="space-y-3 py-6 first:pt-0 last:pb-0">
              <h4 className="font-semibold">{renderInline(example.title)}</h4>
              <Paragraphs items={example.scenario} className="leading-7 text-muted-foreground" />
              {example.code && <CodeBlock code={example.code} label={example.title} />}
              {example.takeaway && (
                <p className="leading-7">
                  <span className="font-semibold text-primary">Takeaway: </span>
                  {renderInline(example.takeaway)}
                </p>
              )}
            </section>
          ))}
        </div>
      </Section>

      <Section title="Code" description="The core idea from the demo above.">
        <CodeBlock code={lesson.keyCode} label="Key code" />
        <details>
          <summary className="cursor-pointer text-sm font-medium text-primary">
            Full demo source ({'src/lessons/' + lesson.id + '/demo.jsx'})
          </summary>
          <div className="mt-3">
            <CodeBlock code={lesson.source} label="Full demo source" />
          </div>
        </details>
      </Section>

      <Section title="Common pitfalls" description="Mistakes interviewers like to test, and what to do instead.">
        <ul className="space-y-3">
          {lesson.pitfalls.map(pitfall => (
            <li key={pitfall.mistake} className="space-y-2 rounded-lg border p-4">
              <p className="leading-7">
                <span className="font-semibold text-red-700 dark:text-red-300">Mistake: </span>
                {renderInline(pitfall.mistake)}
              </p>
              <p className="leading-7 text-muted-foreground">
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">Instead: </span>
                {renderInline(pitfall.fix)}
              </p>
              {pitfall.code && <CodeBlock code={pitfall.code} label="Pitfall example" />}
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Interview questions"
        description="Answer out loud before you reveal the sample answer. The Training Room quizzes you on every lesson at once."
      >
        <ol className="space-y-3">
          {lesson.questions.map((question, index) => (
            <InterviewQuestion key={question.q} question={question} number={index + 1} />
          ))}
        </ol>
      </Section>

      <footer className="flex flex-wrap items-center gap-3 border-t pt-5">
        <Button aria-pressed={completed} onClick={onToggleCompleted} variant={completed ? 'outline' : 'default'}>
          {completed ? 'Mark incomplete' : 'Mark complete'}
        </Button>
        {related.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Related:{' '}
            {related.map((item, index) => (
              <span key={item.id}>
                {index > 0 && ', '}
                <a href={'#' + item.id} className="font-medium text-primary underline-offset-4 hover:underline">{item.title}</a>
              </span>
            ))}
          </p>
        )}
      </footer>

      <LessonPager lessonId={lesson.id} />
    </article>
  )
}
