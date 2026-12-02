import { Paragraphs, Text } from './RichText'

// The sample answer plus expandable follow-up questions.
// Shared by the lesson page and the Training Room.
export function AnswerBody({ question }) {
  return (
    <div className="space-y-4">
      <div className="space-y-2 leading-7">
        <Paragraphs items={question.a} />
      </div>
      {question.followUps?.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-muted-foreground">Likely follow-ups</p>
          <ul className="space-y-2">
            {question.followUps.map(followUp => (
              <li key={followUp.q}>
                <details className="rounded-lg border px-4 py-3">
                  <summary className="cursor-pointer font-medium">
                    <Text as="span">{followUp.q}</Text>
                  </summary>
                  <div className="mt-2 space-y-2 leading-7 text-muted-foreground">
                    <Paragraphs items={followUp.a} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
