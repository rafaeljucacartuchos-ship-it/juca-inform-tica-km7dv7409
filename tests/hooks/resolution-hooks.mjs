// Resolve imports "@/x/y" de módulos TS importados pelos testes Node.
// Usado por tests/*.test.mjs via node:module register().
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import { existsSync } from 'node:fs'

const projectRoot = path.resolve(new URL('../../', import.meta.url).pathname)

export function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('@/')) {
    const withoutPrefix = specifier.slice(2)
    const candidates = [
      path.join(projectRoot, 'src', `${withoutPrefix}.ts`),
      path.join(projectRoot, 'src', withoutPrefix, 'index.ts'),
    ]
    for (const candidate of candidates) {
      if (existsSync(candidate)) {
        return {
          url: pathToFileURL(candidate).href,
          shortCircuit: true,
        }
      }
    }
  }
  return nextResolve(specifier, context)
}

export function load(url, context, nextLoad) {
  return nextLoad(url, context)
}
