import type { PromptComposeSection } from 'claude-code'

import type { TrimConfig } from './config.js'

const BASH_FIRST = /^(?:You can do much of|Do) your work through the (?:Bash|PowerShell) tool\b|\bthrough the (?:Bash|PowerShell) tool\b[^\n]*(?:\bread files with cat\b|\bGet-Content\b|\bheredocs\b)/i
const AUTO_MODE_HEADER = /^While [^\r\n:]+ mode is active:$/i
const SKILL_BOUNDARY = /\n(?=- [^\s:()]+(?::[^\s:()]+)*(?: \([^)\n]+\))?: )/u
const SKILL_LINE = /^- ([^\s:()]+(?::[^\s:()]+)*(?: \([^)\n]+\))?): /u
const FENCE_OPEN = /^ {0,3}(`{3,}|~{3,})(.*)$/
const SERVER_PREFIX = /^(?:claude\.ai |plugin:)/i
const PARALLEL_SLOW_HINT = /Split slow commands\b[^.]*\bat the same time\b[^.]*\./
const SERIAL_SLOW_HINT =
  'Run a narrower part of a slow suite while you work, and run heavy commands one after another, because each of them already uses several cores.'

export function matchesModel(models: readonly string[] | undefined, model: string): boolean {
  if (!models?.length) return true
  const lower = model.toLowerCase()
  return models.some((f) => lower.includes(f.toLowerCase()))
}

export function selectRuleSections(
  config: TrimConfig,
  model: string,
  promptModel?: string,
): readonly PromptComposeSection[] {
  const hasMatch = config.appendSections.some((e) => e.models?.length && matchesModel(e.models, model))
  const target = hasMatch || !promptModel ? model : promptModel
  return config.appendSections.filter((e) => matchesModel(e.models, target)).map((e) => e.section)
}

export const acceptsRuleSections = (
  traits: readonly string[],
  outputStyle?: { readonly isKeepingCodingInstructions: boolean } | null,
): boolean => !traits.includes('bare') && outputStyle?.isKeepingCodingInstructions !== false

export function composePromptSections(
  config: TrimConfig,
  sections: readonly PromptComposeSection[],
  rules: readonly PromptComposeSection[],
): readonly PromptComposeSection[] | null {
  const kept = sections.filter((s) => !config.removeSections.has(s.id))
  const seen = new Set(kept.map((s) => s.id))
  const added = rules.filter((s) => !seen.has(s.id))
  return added.length > 0 || kept.length !== sections.length ? [...kept, ...added] : null
}

export const selectSubmitContext = (config: TrimConfig, model: string): readonly string[] =>
  config.submitContext.filter((e) => matchesModel(e.models, model)).map((e) => e.text)

export const isHiddenMcpTool = (config: TrimConfig, tool: string): boolean =>
  config.hideMcpPrefixes.some((p) => tool.startsWith(p))

export function shouldDeferTool(
  config: TrimConfig,
  tool: string,
  available: ReadonlySet<string>,
): boolean {
  if (isHiddenMcpTool(config, tool)) return false
  if (config.deferTools.has(tool)) return true
  const peer = config.deferWhenPresent.get(tool)
  return peer !== undefined && available.has(peer) && !isHiddenMcpTool(config, peer)
}

export const collectDeferredTools = (
  config: TrimConfig,
  available: ReadonlySet<string>,
): readonly string[] => [...available].filter((name) => shouldDeferTool(config, name, available)).sort()

export const dropPreloadedTools = (text: string, names: ReadonlySet<string>): string =>
  text
    .split(/\r?\n/)
    .filter((line) => !names.has(line.split(':', 1)[0]?.trim() ?? ''))
    .join('\n')

export function appendMissingDeferredTools(text: string, names: readonly string[]): string {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? ''
  if (firstLine.toLowerCase().includes('no longer available')) return text
  const existing = new Set(text.split(/\r?\n/).map((line) => line.split(':', 1)[0]?.trim() ?? ''))
  const missing = names.filter((name) => !existing.has(name))
  return missing.length > 0 ? `${text.trimEnd()}\n${missing.join('\n')}` : text
}

export function filterSkillListing(config: TrimConfig, text: string): string | null {
  const parts = text.replace(/\r\n/g, '\n').split(SKILL_BOUNDARY)
  const hasHeader = !SKILL_LINE.test(parts[0] ?? '')
  const entries = hasHeader ? parts.slice(1) : parts
  if (entries.length === 0) return text
  const kept = entries.filter((entry) => {
    const name = SKILL_LINE.exec(entry)?.[1]?.trim() ?? ''
    const baseName = name.replace(/\s+\([^)]+\)$/, '')
    return (
      !config.hideBuiltinSkills.has(name) &&
      !config.hideBuiltinSkills.has(baseName) &&
      !config.hideSkillPrefixes.some((p) => name.startsWith(p))
    )
  })
  if (kept.length === 0) return null
  return hasHeader ? [parts[0], ...kept].join('\n') : kept.join('\n')
}

export const normalizeMcpServerName = (server: string): string => server.replace(/[^a-zA-Z0-9_-]/g, '_')

function isFenceOpen(line: string): { readonly ch: string; readonly len: number } | null {
  const m = FENCE_OPEN.exec(line)
  if (!m?.[1]) return null
  const marker = m[1]
  const info = m[2] ?? ''
  if (marker[0] === '`' && info.includes('`')) return null
  return { ch: marker[0]!, len: marker.length }
}

function isFenceClose(line: string, fence: { readonly ch: string; readonly len: number }): boolean {
  const m = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line)
  return Boolean(m?.[1] && m[1][0] === fence.ch && m[1].length >= fence.len)
}

function isTopLevelServerHeading(
  heading: string,
  config: TrimConfig,
  knownServers: ReadonlySet<string>,
  inHidden: boolean,
): boolean {
  if (config.hideMcpInstructions.has(heading)) return true
  if (knownServers.has(normalizeMcpServerName(heading))) return true
  if (SERVER_PREFIX.test(heading)) return true
  return !inHidden
}

export function filterMcpInstructions(
  config: TrimConfig,
  text: string,
  knownServers?: ReadonlySet<string>,
): string | null {
  if (knownServers === undefined) return text
  const header: string[] = []
  const sections: { readonly hidden: boolean; readonly lines: string[] }[] = []
  let fence: { readonly ch: string; readonly len: number } | null = null
  let current: { readonly hidden: boolean; readonly lines: string[] } | null = null
  for (const line of text.replace(/\r\n/g, '\n').split('\n')) {
    if (fence) {
      if (isFenceClose(line, fence)) fence = null
    } else {
      const opened = isFenceOpen(line)
      if (opened) {
        fence = opened
      } else if (line.startsWith('## ')) {
        const heading = line.slice(3).trim()
        if (heading && isTopLevelServerHeading(heading, config, knownServers, current?.hidden === true)) {
          current = { hidden: config.hideMcpInstructions.has(heading), lines: [line] }
          sections.push(current)
          continue
        }
      }
    }
    if (current) current.lines.push(line)
    else header.push(line)
  }
  if (sections.length === 0) return text
  const kept = sections.filter((s) => !s.hidden)
  if (kept.length === 0) return null
  return [...header, ...kept.flatMap((s) => s.lines)].join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()
}

export function stripBashFirstGuidance(text: string): string | null {
  const blocks = text.replace(/\r\n/g, '\n').split('\n\n')
  const kept = blocks.filter((b) => !BASH_FIRST.test(b.trim()))
  return kept.length === 1 && AUTO_MODE_HEADER.test(kept[0]?.trim() ?? '') ? null : kept.join('\n\n')
}

export const serializeSlowCommandHint = (text: string): string => text.replace(PARALLEL_SLOW_HINT, SERIAL_SLOW_HINT)

export function mergeCompactInstructions(
  existing: string | undefined,
  extra: string,
): string {
  if (!existing?.trim()) return extra
  return existing.includes(extra) ? existing : `${existing.trimEnd()}\n\n${extra}`
}
