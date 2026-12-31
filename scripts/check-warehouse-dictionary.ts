// The data dictionary of a Warehouse feed is written by hand, for its words, and this keeps it complete: it
// fails when the page lacks a table, a view or a column, gives a column another type, or names one that does
// not exist. What exists is read from the sources pinned in docs-source.json, which fetch-spec.ts has put in
// src/generated/, so a move of the pins shows what the page has to gain:
//
// - the tables: the row messages of the integration contract's warehouse.proto;
// - the views: the app's catalogue of System events, and the rule of its views.go that makes a view of each.
//
// Both are read as text, as this site's CI has no Go and no protoc. A line that is not understood stops the
// check, so that nothing is passed over in silence.
import { readFile } from 'node:fs/promises'

const page = 'src/content/docs/docs/guide/warehouse-feed.mdx'
const read = (path: string) => readFile(new URL(`../${path}`, import.meta.url), 'utf8')
const [dictionary, contract, viewRule, actionList, propertyList, engagement] = await Promise.all([
  read(page),
  read('src/generated/integrations/proto/integration/v1/warehouse.proto'),
  read('src/generated/internal/domain/insights/warehousefeeds/views.go'),
  read('src/generated/internal/vocabulary/systemevent/actions_gen.go'),
  read('src/generated/internal/vocabulary/systemevent/properties_gen.go'),
  read('src/generated/internal/infra/events/machine.go'),
])

/** The columns of a table or a view, each with its type in the words of the page. */
type Columns = Map<string, string>

function found(text: string, pattern: RegExp, what: string): string {
  const match = pattern.exec(text)?.[1]
  if (match === undefined) throw new Error(`${what} is not where this check reads it: change the check with the source`)
  return match
}

function known(words: Record<string, string>, type: string): string {
  const word = words[type]
  if (word === undefined) throw new Error(`the type ${type} has no word in this check`)
  return word
}

const lines = (text: string) => text.split('\n').map((line) => line.replace(/\/\/.*/, '').trim()).filter((line) => line !== '')

// The tables.

const fieldTypes = {
  int64: 'integer',
  string: 'text',
  bool: 'boolean',
  'google.protobuf.Timestamp': 'time',
  'repeated int64': 'list of integers',
  WAREHOUSE_TYPE_DATE: 'date',
  WAREHOUSE_TYPE_DECIMAL: 'decimal',
  WAREHOUSE_TYPE_JSON: 'JSON',
  WAREHOUSE_TYPE_JSON_LIST: 'list of JSON',
}

const message = (name: string) => found(contract, new RegExp(`^message ${name} \\{\\n([\\s\\S]*?)^\\}`, 'm'), `message ${name}`)

const tables = new Map<string, Columns>()
for (const row of lines(found(message('WarehouseRow'), /oneof row \{\n([\s\S]*?)\n {2}\}/, 'the list of rows'))) {
  const body = message(found(row, /^(\w+) \w+ = \d+;$/, `the row ${row}`))
  const option = /option \(warehouse_table\) = \{[\s\S]*?\};/
  const columns: Columns = new Map()
  for (const line of lines(body.replace(option, ''))) {
    const field = /^(optional |repeated )?([\w.]+) (\w+) = \d+(?: \[\(warehouse_type\) = (\w+)\])?;$/.exec(line)
    if (field === null) throw new Error(`warehouse.proto: ${line} is not understood`)
    const [, label = '', type, name = '', named] = field
    const word = known(fieldTypes, named ?? (label === 'repeated ' ? label : '') + type)
    columns.set(name, label === 'optional ' ? `${word}, can be empty` : word)
  }
  tables.set(found(option.exec(body)?.[0] ?? '', /name: "(\w+)"/, `the table of ${row}`), columns)
}

// Tables of the contract that no release of the app fills yet. The page gains one with the release that does, and
// its name leaves this list then.
for (const name of ['ad_spend']) {
  if (!tables.delete(name)) throw new Error(`the contract has no table ${name}: take it off the list of tables not filled yet`)
}

// The views. What viewOf of views.go does is repeated here: when that line of it changes, read it again.

const propertyTypes = {
  PropertyInteger: 'integer',
  PropertyNumber: 'number',
  PropertyBoolean: 'boolean',
  PropertyText: 'text',
  PropertyObjects: 'list of JSON',
}
const skipped = 'if slices.Contains(viewColumns, name) || property.ContactAddress || property.Key == events.CapturedProperty || (view.GetWithoutMachine() && property.Key == events.MachineProperty) {'
if (!viewRule.replace(/\s+/g, ' ').includes(skipped)) throw new Error('views.go leaves other properties out of a view than this check does')

const shared = [...found(viewRule, /^var viewColumns = \[\]string\{(.*)\}$/m, 'viewColumns').matchAll(/"(\w+)"/g)].map(([, name = '']) => name)
const machineProperty = found(engagement, /^const MachineProperty = "(\w+)"$/m, 'MachineProperty')
const capturedProperty = found(engagement, /^const CapturedProperty = "(\w+)"$/m, 'CapturedProperty')
const withoutMachine = [...found(engagement, /^func IsEngagement\(action string\) bool \{\n(.*)\n\}$/m, 'IsEngagement').matchAll(/systemevent\.(\w+)/g)].map(([, name = '']) => name)

const actions = new Map<string, string>()
for (const line of lines(found(actionList, /^const \(\n([\s\S]*?)^\)/m, 'the list of actions'))) {
  const [, constant, action] = /^(\w+) += "([\w.]+)"$/.exec(line) ?? []
  if (constant === undefined || action === undefined) throw new Error(`actions_gen.go: ${line} is not understood`)
  actions.set(constant, action)
}

const properties = new Map<string, string>()
for (const line of lines(found(propertyList, /^var properties = .*\{\n([\s\S]*?)^\}/m, 'the list of properties'))) {
  const [, constant, list] = /^(\w+): +\{(.*)\},$/.exec(line) ?? []
  if (constant === undefined || list === undefined || !actions.has(constant)) throw new Error(`properties_gen.go: ${line} is not understood`)
  properties.set(constant, list)
}

const views = new Map<string, Columns>()
for (const [constant, action] of actions) {
  const columns: Columns = new Map()
  const rest = (properties.get(constant) ?? '').replace(/\{Key: "(\w+)", Type: (\w+)(, ContactAddress: true)?\}(, )?/g, (_, key: string, type: string, address?: string) => {
    const name = key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
    const mark = key === capturedProperty || (withoutMachine.includes(constant) && key === machineProperty)
    if (!shared.includes(name) && address === undefined && !mark) columns.set(name, known(propertyTypes, type))
    return ''
  })
  if (rest !== '') throw new Error(`properties_gen.go: ${rest} of ${action} is not understood`)
  views.set(action.replaceAll('.', '_'), columns)
}

// The page.

/** The rows of the tables under a heading, up to the next one. */
function rowsUnder(heading: string): string[][] {
  const start = dictionary.indexOf(`\n${heading}\n`)
  if (start < 0) return []
  const section = dictionary.slice(start + heading.length + 2).split(/^#/m)[0] ?? ''
  return section.split('\n').filter((line) => line.startsWith('| `')).map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()))
}
const names = (cell = '') => [...cell.matchAll(/`(\w+)`/g)].map(([, name = '']) => name)

const problems: string[] = []
function compare(what: string, exists: Iterable<string>, written: string[]) {
  const all = new Set(exists)
  for (const name of all) if (!written.includes(name)) problems.push(`${what} \`${name}\` is not on the page`)
  for (const name of new Set(written)) if (!all.has(name)) problems.push(`${what} \`${name}\` is on the page and does not exist`)
  for (const name of new Set(written.filter((name, i) => written.indexOf(name) !== i))) problems.push(`${what} \`${name}\` is on the page twice`)
}
function compareTypes(what: string, columns: Columns, rows: string[][]) {
  compare(what, columns.keys(), rows.flatMap(([name]) => names(name)))
  for (const [cell, type] of rows) {
    for (const name of names(cell)) {
      const right = columns.get(name)
      if (right !== undefined && right !== type) problems.push(`${what} \`${name}\` is "${type}" on the page and "${right}" in the contract`)
    }
  }
}

const tablesSection = found(dictionary, /^## The tables$([\s\S]*?)^## /m, 'the section "The tables" of the page')
compare('table', tables.keys(), [...tablesSection.matchAll(/^### `(\w+)`$/gm)].map(([, name = '']) => name))
for (const [table, columns] of tables) compareTypes(`${table}: column`, columns, rowsUnder(`### \`${table}\``))

const viewRows = rowsUnder('## The views')
compare('view', views.keys(), viewRows.flatMap(([name]) => names(name)))
for (const [view, , columns] of viewRows) {
  for (const name of names(view)) compare(`${name}: column`, views.get(name)?.keys() ?? [], names(columns))
}

// A column that is a number in one view and a text in another reads "integer or text".
const viewColumns: Columns = new Map()
for (const name of new Set([...views.values()].flatMap((columns) => [...columns.keys()]))) {
  viewColumns.set(name, [...new Set([...views.values()].flatMap((columns) => columns.get(name) ?? []))].sort().join(' or '))
}
compareTypes('column of the views', viewColumns, rowsUnder('### Columns of the views'))
const sharedRows = rowsUnder('### Columns that every view has')
compareTypes('column of every view', new Map(shared.map((name) => [name, tables.get('events')?.get(name) ?? ''])), sharedRows)

if (problems.length > 0) {
  for (const problem of problems) console.error(`${page}: ${problem}`)
  process.exit(1)
}
console.log(`warehouse dictionary: ${tables.size} tables and ${views.size} views are on the page, with every column`)
