import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

export function playgroundPwa() {
  return {
    name: 'react-playground-pwa',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const worker = readFileSync(new URL('./worker.js', import.meta.url), 'utf8')
        const publicDir = new URL('../public/', import.meta.url)
        const manifest = JSON.parse(readFileSync(new URL('manifest.webmanifest', publicDir), 'utf8'))
        const publicFiles = ['manifest.webmanifest', ...manifest.icons.map(icon => icon.src)]
        const version = createHash('sha256').update(worker)

        for (const file of publicFiles) {
          version.update(file).update(readFileSync(new URL(file, publicDir)))
        }

        for (const [file, output] of Object.entries(bundle)) {
          version.update(file).update(output.type === 'chunk' ? output.code : output.source)
        }

        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: `const build = ${JSON.stringify({
            version: version.digest('hex').slice(0, 16),
            files: [...Object.keys(bundle), ...publicFiles],
          })}\n\n${worker}`,
        })
      },
    },
  }
}
