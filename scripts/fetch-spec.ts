// Fetches what the documentation takes from the app, at the commit pinned in docs-source.json (a
// release tag once the next release exists): the OpenAPI specifications the API reference is built
// from, the files pages import (the example alert rules, the TypeDoc JSON of the browser and Node SDKs), and the
// READMEs of the SDKs, each written as a page under docs/sdk/. They belong to the app, so they are
// not kept here; src/generated/ and the SDK pages are ignored by git.
import { mkdir, readFile, writeFile } from 'node:fs/promises'

interface DocsSource {
  repository: string
  ref: string
  specs: string[]
  files?: string[]
  pages?: { path: string; slug: string; title: string }[]
}

const { repository, ref, specs, files = [], pages = [] }: DocsSource = JSON.parse(await readFile(new URL('../docs-source.json', import.meta.url), 'utf8'))
const outDir = new URL('../src/generated/', import.meta.url)
const pagesDir = new URL('../src/content/docs/docs/sdk/', import.meta.url)
await mkdir(outDir, { recursive: true })
await mkdir(pagesDir, { recursive: true })

async function fetchFile(path: string): Promise<string> {
  const url = `https://raw.githubusercontent.com/${repository}/${ref}/${path}`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  console.log(`fetched ${path} at ${ref.slice(0, 7)}`)
  return response.text()
}

for (const name of specs) {
  await writeFile(new URL(`${name}.openapi.json`, outDir), await fetchFile(`openapi/${name}.openapi.json`))
}

// A file keeps its path in the app's repository, as two packages each have an api.typedoc.json.
for (const path of files) {
  const target = new URL(path, outDir)
  await mkdir(new URL('.', target), { recursive: true })
  await writeFile(target, await fetchFile(path))
}

// A README opens with its own `# Title`; the page takes the title from docs-source.json instead, as
// Starlight renders the title itself. The edit link points at the README in the app's repository.
for (const { path, slug, title } of pages) {
  const body = (await fetchFile(path)).replace(/^# .*\n+/, '')
  const editUrl = `https://github.com/${repository}/edit/main/${path}`
  const frontmatter = `---\ntitle: ${JSON.stringify(title)}\neditUrl: ${JSON.stringify(editUrl)}\n---\n\n`
  await writeFile(new URL(`${slug}.md`, pagesDir), frontmatter + body)
}
