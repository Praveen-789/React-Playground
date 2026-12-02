import { ThemeToggle, useTheme } from '@/theme'

function ThemeReadout() {
  const { theme } = useTheme()

  return (
    <p role="status" className="text-muted-foreground">
      Theme from Context <strong className="text-foreground">{theme}</strong>
    </p>
  )
}

function PreviewPanel({ children }) {
  return <div className="rounded-lg border bg-muted p-4">{children}</div>
}

export function ThemeContextDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ThemeToggle />
      <PreviewPanel>
        <ThemeReadout />
      </PreviewPanel>
    </div>
  )
}
