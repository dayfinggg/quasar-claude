import type { CoreEngineInterface, PromptComposeSection } from 'claude-code'

type ScopedFile = {
  readonly file: string
  readonly models?: readonly string[]
  readonly enabled?: boolean
}

export type SectionFileConfig = ScopedFile & { readonly id: string }
export type SubmitContextFileConfig = ScopedFile

type BoolFlags = {
  readonly stripAutoModeBashFirst: boolean
  readonly serializeSlowCommandHint: boolean
  readonly noteLongCommands: boolean
  readonly cutLongWaits: boolean
  readonly noteBackgroundJobs: boolean
  readonly guardShellFileOps: boolean
  readonly keepCheckExitCode: boolean
  readonly guardToolLabelLanguage: boolean
}

export interface RawConfig extends BoolFlags {
  readonly removePromptSections: readonly string[]
  readonly appendSystemSections: readonly SectionFileConfig[]
  readonly compactInstructionsFile?: string
  readonly subagentCompactInstructionsFile?: string
  readonly subagentContextFiles: readonly string[]
  readonly forkSubagentContextFile?: string
  readonly submitContext: readonly SubmitContextFileConfig[]
  readonly removeAttachments: readonly string[]
  readonly deferTools: readonly string[]
  readonly preloadTools: readonly string[]
  readonly deferWhenPresent: Readonly<Record<string, string>>
  readonly overrideToolDescriptions: Readonly<Record<string, string>>
  readonly hideMcpToolPrefixes: readonly string[]
  readonly hideMcpInstructions: readonly string[]
  readonly hideBuiltinSkills: readonly string[]
  readonly hideSkillPrefixes: readonly string[]
}

export interface TrimConfig extends BoolFlags {
  readonly removeSections: ReadonlySet<string>
  readonly appendSections: readonly { readonly models?: readonly string[]; readonly section: PromptComposeSection }[]
  readonly compactInstructions: string | null
  readonly subagentCompactInstructions: string | null
  readonly subagentContext: string | null
  readonly forkSubagentContext: string | null
  readonly submitContext: readonly { readonly models?: readonly string[]; readonly text: string }[]
  readonly removeAttachments: ReadonlySet<string>
  readonly deferTools: ReadonlySet<string>
  readonly preloadTools: ReadonlySet<string>
  readonly deferWhenPresent: ReadonlyMap<string, string>
  readonly toolDescriptions: ReadonlyMap<string, string>
  readonly hideMcpPrefixes: readonly string[]
  readonly hideMcpInstructions: ReadonlySet<string>
  readonly hideBuiltinSkills: ReadonlySet<string>
  readonly hideSkillPrefixes: readonly string[]
}

export interface ConfigCache {
  pending: Promise<TrimConfig> | null
}

export const createConfigCache = (): ConfigCache => ({ pending: null })

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function fail(message: string, cause?: unknown): never {
  throw new Error(`Invalid config.json: ${message}`, cause !== undefined ? { cause } : undefined)
}

export function parseSafeRelativePath(value: string, label: string): string {
  const trimmed = value.trim()
  if (!trimmed) fail(`"${label}" must be a non-empty string`)
  if (trimmed.includes('\0') || /^[\\/]/.test(trimmed) || /^[A-Za-z]:/.test(trimmed)) {
    fail(`"${label}" must be a safe relative path`)
  }
  const parts = trimmed.split(/[\\/]/)
  if (parts.some((p) => p === '..')) fail(`"${label}" must not contain path traversal`)
  if (parts.every((p) => !p || p === '.')) fail(`"${label}" must be a safe relative path`)
  return trimmed
}

function strList(value: unknown, label: string): readonly string[] {
  if (value === undefined) return []
  if (!Array.isArray(value)) fail(`"${label}" must be an array of strings`)
  return value.map((item, i) => {
    if (typeof item !== 'string') fail(`"${label}" must be an array of strings`)
    if (!item.trim()) fail(`"${label}[${i}]" must be a non-empty string`)
    return item
  })
}

function optBool(value: unknown, label: string): boolean | undefined {
  if (value !== undefined && typeof value !== 'boolean') fail(`"${label}" must be a boolean`)
  return value
}

function optPath(value: unknown, label: string): string | undefined {
  if (value === undefined) return undefined
  if (typeof value !== 'string') fail(`"${label}" must be a string`)
  return parseSafeRelativePath(value, label)
}

function nonEmptyStr(rec: Record<string, unknown>, key: string, label: string): string {
  const v = rec[key]
  if (typeof v !== 'string' || !v.trim()) fail(`"${label}.${key}" must be a non-empty string`)
  return v
}

function strMap(value: unknown, key: string, asPaths = false): Readonly<Record<string, string>> {
  if (value === undefined) return {}
  if (!isRecord(value)) fail(`"${key}" must be an object mapping strings to strings`)
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(value)) {
    if (!k.trim()) fail(`"${key}" keys must be non-empty strings`)
    if (typeof v !== 'string') fail(`"${key}.${k}" must be a string`)
    if (asPaths) out[k] = parseSafeRelativePath(v, `${key}.${k}`)
    else if (!v.trim()) fail(`"${key}.${k}" must be a non-empty string`)
    else out[k] = v
  }
  return out
}

function scopedList<T>(
  value: unknown,
  key: string,
  build: (entry: ScopedFile, raw: Record<string, unknown>, label: string) => T,
): readonly T[] {
  if (value === undefined) return []
  if (!Array.isArray(value)) fail(`"${key}" must be an array`)
  return value.map((item, i) => {
    const label = `${key}[${i}]`
    if (!isRecord(item)) fail(`"${label}" must be an object`)
    return build(
      {
        file: parseSafeRelativePath(nonEmptyStr(item, 'file', label), `${label}.file`),
        models: item.models === undefined ? undefined : strList(item.models, `${label}.models`),
        enabled: optBool(item.enabled, `${label}.enabled`),
      },
      item,
      label,
    )
  })
}

export function parseRawConfig(raw: string): RawConfig {
  let d: unknown
  try {
    d = JSON.parse(raw)
  } catch (error) {
    fail('failed to parse JSON', error)
  }
  if (!isRecord(d)) fail('root value must be a JSON object')
  const seenIds = new Set<string>()
  const subagentFiles = strList(d.subagentContextFiles, 'subagentContextFiles').map((f, i) =>
    parseSafeRelativePath(f, `subagentContextFiles[${i}]`),
  )
  return {
    removePromptSections: strList(d.removePromptSections, 'removePromptSections'),
    appendSystemSections: scopedList(d.appendSystemSections, 'appendSystemSections', (entry, item, label) => {
      const id = nonEmptyStr(item, 'id', label)
      if (seenIds.has(id)) fail(`duplicate appendSystemSections id "${id}"`)
      seenIds.add(id)
      return { id, ...entry }
    }),
    compactInstructionsFile: optPath(d.compactInstructionsFile, 'compactInstructionsFile'),
    subagentCompactInstructionsFile: optPath(d.subagentCompactInstructionsFile, 'subagentCompactInstructionsFile'),
    subagentContextFiles: subagentFiles,
    forkSubagentContextFile: optPath(d.forkSubagentContextFile, 'forkSubagentContextFile'),
    submitContext: scopedList(d.submitContext, 'submitContext', (entry) => entry),
    stripAutoModeBashFirst: optBool(d.stripAutoModeBashFirst, 'stripAutoModeBashFirst') ?? false,
    serializeSlowCommandHint: optBool(d.serializeSlowCommandHint, 'serializeSlowCommandHint') ?? false,
    noteLongCommands: optBool(d.noteLongCommands, 'noteLongCommands') ?? false,
    cutLongWaits: optBool(d.cutLongWaits, 'cutLongWaits') ?? false,
    noteBackgroundJobs: optBool(d.noteBackgroundJobs, 'noteBackgroundJobs') ?? false,
    guardShellFileOps: optBool(d.guardShellFileOps, 'guardShellFileOps') ?? false,
    keepCheckExitCode: optBool(d.keepCheckExitCode, 'keepCheckExitCode') ?? false,
    guardToolLabelLanguage: optBool(d.guardToolLabelLanguage, 'guardToolLabelLanguage') ?? false,
    removeAttachments: strList(d.removeAttachments, 'removeAttachments'),
    deferTools: strList(d.deferTools, 'deferTools'),
    preloadTools: strList(d.preloadTools, 'preloadTools'),
    deferWhenPresent: strMap(d.deferWhenPresent, 'deferWhenPresent'),
    overrideToolDescriptions: strMap(d.overrideToolDescriptions, 'overrideToolDescriptions', true),
    hideMcpToolPrefixes: strList(d.hideMcpToolPrefixes, 'hideMcpToolPrefixes'),
    hideMcpInstructions: strList(d.hideMcpInstructions, 'hideMcpInstructions'),
    hideBuiltinSkills: strList(d.hideBuiltinSkills, 'hideBuiltinSkills'),
    hideSkillPrefixes: strList(d.hideSkillPrefixes, 'hideSkillPrefixes'),
  }
}

export async function readOptionalText($: CoreEngineInterface, path: string): Promise<string | null> {
  try {
    return (await $.fs.read(`${$.plugin.root}/${path}`)).replace(/\r\n/g, '\n').trim() || null
  } catch {
    return null
  }
}

export async function readConfig($: CoreEngineInterface): Promise<TrimConfig> {
  const p = parseRawConfig(await $.fs.read(`${$.plugin.root}/config.json`))
  const [
    descriptions,
    sections,
    compactInstructions,
    subagentCompactInstructions,
    subagentParts,
    forkSubagentContext,
    submitEntries,
  ] = await Promise.all([
    Promise.all(
      Object.entries(p.overrideToolDescriptions).map(async ([tool, file]) => {
        const text = await readOptionalText($, file)
        return text !== null ? ([tool, text] as const) : null
      }),
    ),
    Promise.all(
      p.appendSystemSections
        .filter((s) => s.enabled !== false)
        .map(async ({ id, file, models }) => {
          const text = await readOptionalText($, file)
          return text !== null ? { models, section: { id, text, scope: 'session' as const } } : null
        }),
    ),
    p.compactInstructionsFile ? readOptionalText($, p.compactInstructionsFile) : Promise.resolve(null),
    p.subagentCompactInstructionsFile
      ? readOptionalText($, p.subagentCompactInstructionsFile)
      : Promise.resolve(null),
    Promise.all(p.subagentContextFiles.map((file) => readOptionalText($, file))),
    p.forkSubagentContextFile ? readOptionalText($, p.forkSubagentContextFile) : Promise.resolve(null),
    Promise.all(
      p.submitContext
        .filter((s) => s.enabled !== false)
        .map(async ({ file, models }) => {
          const text = await readOptionalText($, file)
          return text !== null ? { models, text } : null
        }),
    ),
  ])
  const subagentContext = subagentParts.filter((part): part is string => part !== null).join('\n\n') || null
  return {
    removeSections: new Set(p.removePromptSections),
    appendSections: sections.filter((s) => s !== null),
    compactInstructions,
    subagentCompactInstructions,
    subagentContext,
    forkSubagentContext,
    submitContext: submitEntries.filter((s) => s !== null),
    stripAutoModeBashFirst: p.stripAutoModeBashFirst,
    serializeSlowCommandHint: p.serializeSlowCommandHint,
    noteLongCommands: p.noteLongCommands,
    cutLongWaits: p.cutLongWaits,
    noteBackgroundJobs: p.noteBackgroundJobs,
    guardShellFileOps: p.guardShellFileOps,
    keepCheckExitCode: p.keepCheckExitCode,
    guardToolLabelLanguage: p.guardToolLabelLanguage,
    removeAttachments: new Set(p.removeAttachments),
    deferTools: new Set(p.deferTools),
    preloadTools: new Set(p.preloadTools),
    deferWhenPresent: new Map(Object.entries(p.deferWhenPresent)),
    toolDescriptions: new Map(descriptions.filter((d) => d !== null)),
    hideMcpPrefixes: p.hideMcpToolPrefixes,
    hideMcpInstructions: new Set(p.hideMcpInstructions),
    hideBuiltinSkills: new Set(p.hideBuiltinSkills),
    hideSkillPrefixes: p.hideSkillPrefixes,
  }
}

export function loadConfig($: CoreEngineInterface, cache: ConfigCache): Promise<TrimConfig> {
  cache.pending ??= readConfig($).catch((error) => {
    cache.pending = null
    throw error
  })
  return cache.pending
}
