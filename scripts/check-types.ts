import { resolve } from 'node:path'
import { API, formatDiagnostics } from 'typescript/sync'

// Several Astro integrations ship their TS and Astro sources. Check the project's files
// against their imports, as astro check did, using TypeScript 7's Astro content mapper.
const config = resolve('tsconfig.json')
const api = new API({ runExternalCode: true })
try {
  const project = api.createSnapshot({ openProjects: [config] }).getConfiguredProject(config)
  if (!project) throw new Error(`Could not load ${config}`)
  const { program } = project
  const files = program.getRootFileNames()
  const diagnostics = [
    ...program.getConfigFileParsingDiagnostics(),
    ...program.getProgramDiagnostics(),
    ...program.getGlobalDiagnostics(),
    ...program.getSyntacticDiagnostics(files),
    ...program.getSemanticDiagnostics(files),
  ]
  if (diagnostics.length) {
    process.stderr.write(formatDiagnostics(diagnostics, api))
    process.exitCode = 1
  }
} finally {
  api.close()
}
