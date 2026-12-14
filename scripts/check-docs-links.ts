// A Docs link a release of the app carries answers for good (the app's ADR 0259): this runs after
// the build and fails when a path one of them shows has neither a page nor a redirect in dist/. The
// paths are those of internal/kernel/docslinks/links.json at every release tag of the app, read
// from GitHub, and, for the releases before that registry (up to v0.13.0), docs-links-legacy.json.
// A page is moved with a line of `redirects` in astro.config.ts, never removed.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'

const { repository }: { repository: string } = JSON.parse(await readFile(new URL('../docs-source.json', import.meta.url), 'utf8'))
const legacy: string[] = JSON.parse(await readFile(new URL('../docs-links-legacy.json', import.meta.url), 'utf8'))
const registryPath = 'internal/kernel/docslinks/links.json'
const dist = new URL('../dist/', import.meta.url)

// git ls-remote, not the GitHub API: no rate limit on a shared runner's address.
const tags = execFileSync('git', ['ls-remote', '--tags', '--refs', `https://github.com/${repository}.git`], { encoding: 'utf8' })
  .split('\n')
  .map((line) => line.split('\trefs/tags/')[1])
  .filter((tag): tag is string => tag !== undefined && /^v\d/.test(tag))

// Where each path comes from, for the message.
const carriedBy = new Map<string, string[]>()
const carry = (path: string, release: string) => carriedBy.set(path, [...(carriedBy.get(path) ?? []), release])
for (const path of legacy) carry(path, 'a release before the registry')

const registries = await Promise.all(
  tags.map(async (tag) => {
    const url = `https://raw.githubusercontent.com/${repository}/${tag}/${registryPath}`
    const response = await fetch(url)
    if (response.status === 404) return { tag, paths: [] }
    if (!response.ok) throw new Error(`${url}: ${response.status}`)
    return { tag, paths: Object.values((await response.json()) as Record<string, string>) }
  }),
)
for (const { tag, paths } of registries) for (const path of paths) carry(path, tag)

// Astro writes a page, and a redirect, as <path>/index.html.
const answers = (path: string) => {
  const dir = path.replace(/^\/|\/$/g, '')
  return existsSync(new URL(dir === '' ? 'index.html' : `${dir}/index.html`, dist)) || existsSync(new URL(`${dir}.html`, dist))
}

const missing = [...carriedBy].filter(([path]) => !answers(path))
for (const [path, releases] of missing) {
  console.error(`${path}: no page and no redirect, but ${[...new Set(releases)].slice(0, 3).join(', ')} links to it`)
}
if (missing.length > 0) {
  console.error('\nA released Docs link answers for good: add a redirect for it in astro.config.ts (`redirects`).')
  process.exit(1)
}
console.log(`docs links: ${carriedBy.size} paths of ${tags.length} releases answer`)
