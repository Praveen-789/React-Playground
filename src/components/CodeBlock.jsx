export function CodeBlock({ code, label }) {
  return (
    <pre
      className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-sm leading-6 text-slate-100"
      tabIndex={0}
      aria-label={label}
    >
      <code>{code.trim()}</code>
    </pre>
  )
}
