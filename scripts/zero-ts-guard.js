import fs from 'node:fs'
import path from 'node:path'

const blocked = new Set(['.ts', '.tsx'])
const ignored = new Set(['node_modules', '.git', 'dist', 'android'])
const violations = []

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignored.has(entry.name)) walk(path.join(dir, entry.name))
    } else if (blocked.has(path.extname(entry.name)) || entry.name === 'tsconfig.json') {
      violations.push(path.join(dir, entry.name))
    }
  }
}
walk('.')
if (violations.length) {
  console.error('TypeScript files are not allowed:\n' + violations.join('\n'))
  process.exit(1)
}
console.log('Zero-TypeScript invariant passed.')