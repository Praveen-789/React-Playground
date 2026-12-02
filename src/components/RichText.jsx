// Lesson text is plain strings. `code` becomes inline code and **text** becomes bold.
const tokenPattern = /(`[^`]+`|\*\*[^*]+\*\*)/g

export function renderInline(text) {
  return String(text).split(tokenPattern).map((part, index) => {
    if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={index} className="rounded bg-foreground/10 px-1 py-0.5 font-mono text-[0.88em]">
          {part.slice(1, -1)}
        </code>
      )
    }
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>
    }
    return part
  })
}

export function Text({ children, as: Tag = 'p', className }) {
  return <Tag className={className}>{renderInline(children)}</Tag>
}

// Accepts one string or an array of strings and renders one paragraph each.
export function Paragraphs({ items, className }) {
  const list = Array.isArray(items) ? items : [items]
  return list.map(text => <Text key={text} className={className}>{text}</Text>)
}
