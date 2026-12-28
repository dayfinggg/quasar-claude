import type { CoreEngineInterface, PromptOrigin } from 'claude-code'

export type PromptScript = 'non-latin' | 'latin' | 'neutral'
export interface SessionScriptCache {
  readonly entries: Map<string, boolean>
  readonly maxSessions: number
}

const NON_PROSE = /`[^`]*`|file:\/\/\/\S+|https?:\/\/\S+|[A-Za-z]:[\\/][^\s"'`]+|(?:^|[\s(])\/[\w./-]+/gi
const QUOTED_LITERAL =
  /"[^"\r\n]{0,120}"|(?<!\p{L})'[^'\r\n]{0,120}'(?!\p{L})|\u00ab[^\u00bb\r\n]{0,120}\u00bb|\u201c[^\u201d\r\n]{0,120}\u201d|(?<!\p{L})\u2018[^\u2019\r\n]{0,120}\u2019(?!\p{L})|\u300c[^\u300d\r\n]{0,120}\u300d|\u300e[^\u300f\r\n]{0,120}\u300f/gu
const NON_LATIN = /(?=\p{L})\P{Script=Latin}/gu
const CJK = /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}/gu
const LATIN = /\p{Script=Latin}/gu
const ENGINE_TEXT =
  /^(?:<(?:task-notification|system-reminder|command-message|command-name|local-command)|\[(?:Request interrupted|Image:|Your previous response)|Base directory for this skill:|Background work you started|The previous response ended|Ending the turn with no text|Another Claude session sent a message:|Skill\s+\S+\s+is already loaded|Your response above was stopped|This session is being continued|Stop hook feedback:)/i
const HUMAN_ORIGINS = new Set(['composer', 'bridge', 'sdk', 'channel', 'slack-ping'])
const LABEL_FIELDS: Readonly<Record<string, readonly string[]>> = {
  TaskCreate: ['subject', 'activeForm'],
  TaskUpdate: ['subject', 'activeForm'],
  SendMessage: ['summary'],
  MarkChapter: ['title', 'summary'],
  ScheduleWakeup: ['reason'],
  PauseGoal: ['reason'],
}
const REMINDER =
  'This tool label is not in the latest user language, and the user reads every label (description, subject, activeForm, summary, title, reason, content). Labels in this session are 3 to 8 plain active-voice words in the latest user language that state the goal.'

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const count = (text: string, re: RegExp): number => text.match(re)?.length ?? 0
const pickStrings = (rec: Record<string, unknown>, keys: readonly string[]): string[] =>
  keys.flatMap((k) => (typeof rec[k] === 'string' ? [rec[k]] : []))

export const createSessionScriptCache = (maxSessions = 64): SessionScriptCache => ({
  entries: new Map(),
  maxSessions: Math.max(1, maxSessions),
})

export const isHumanPromptOrigin = (origin: PromptOrigin): boolean =>
  origin.kind === 'plugin' ? origin.asUser === true : HUMAN_ORIGINS.has(origin.kind)

export const isEngineInjectedUserText = (text: string): boolean => ENGINE_TEXT.test(text.trim())

export function classifyPromptScript(text: string): PromptScript {
  const prose = text.replace(/```[\s\S]*?```/g, ' ').replace(NON_PROSE, ' ')
  const unquoted = prose.replace(QUOTED_LITERAL, ' ')
  const nonLatin = count(unquoted, NON_LATIN)
  const latin = count(unquoted, LATIN)
  if (nonLatin >= 4 || count(unquoted, CJK) >= 2 || (nonLatin >= 1 && latin === 0)) return 'non-latin'
  if (count(prose, NON_LATIN) >= 4 && count(prose, LATIN) === 0) return 'non-latin'
  return latin >= 4 && nonLatin === 0 ? 'latin' : 'neutral'
}

export function isLatinOnlyLabel(label: string | undefined): boolean {
  if (!label) return false
  const prose = label.replace(NON_PROSE, ' ')
  return count(prose, LATIN) >= 4 && count(prose, NON_LATIN) === 0
}

export function recordSessionScript(cache: SessionScriptCache, key: string, isNonLatin: boolean): void {
  if (cache.entries.has(key)) {
    cache.entries.delete(key)
  } else if (cache.entries.size >= cache.maxSessions) {
    const oldest = cache.entries.keys().next().value
    if (oldest !== undefined) cache.entries.delete(oldest)
  }
  cache.entries.set(key, isNonLatin)
}

export function invalidateSessionOnLoad(
  cache: SessionScriptCache,
  input: { readonly id?: string },
  result: { readonly id?: string; readonly skip?: string },
): void {
  if (result.id === undefined) return
  if (input.id !== undefined) cache.entries.delete(input.id)
  cache.entries.delete(result.id)
}

export function collectToolLabels(toolName: string, toolInput: unknown): readonly string[] {
  if (!isRecord(toolInput)) return []
  if (toolName === 'TodoWrite') {
    return Array.isArray(toolInput.todos)
      ? toolInput.todos.flatMap((t) => (isRecord(t) ? pickStrings(t, ['content', 'activeForm']) : []))
      : []
  }
  return pickStrings(toolInput, LABEL_FIELDS[toolName] ?? ['description'])
}

export async function getSessionKey($: CoreEngineInterface): Promise<string | null> {
  try {
    const id = await $.session.id()
    return id || null
  } catch {
    return null
  }
}

export async function sessionExpectsNonLatinLabels(
  $: CoreEngineInterface,
  cache: SessionScriptCache,
  sessionId?: string,
): Promise<boolean> {
  const key = sessionId || (await getSessionKey($))
  if (key !== null) {
    const cached = cache.entries.get(key)
    if (cached !== undefined) return cached
  }
  try {
    const recent = await $.session.messages({ last: 200 })
    if ('deny' in recent) return false
    for (let i = recent.length - 1; i >= 0; i -= 1) {
      const entry = recent[i]
      if (!entry || entry.role !== 'user' || entry.toolResults?.length) continue
      const trimmed = entry.text.trim()
      if (!trimmed || isEngineInjectedUserText(trimmed)) continue
      const script = classifyPromptScript(trimmed)
      if (script === 'neutral') continue
      const isNonLatin = script === 'non-latin'
      if (key !== null) recordSessionScript(cache, key, isNonLatin)
      return isNonLatin
    }
  } catch {
    return false
  }
  return false
}

export async function recordSubmittedPromptScript(
  $: CoreEngineInterface,
  cache: SessionScriptCache,
  text: string,
): Promise<void> {
  const script = classifyPromptScript(text)
  if (script === 'neutral') return
  const key = await getSessionKey($)
  if (key !== null) recordSessionScript(cache, key, script === 'non-latin')
}

export async function guardToolLabelLanguage<R extends { readonly additionalContext?: string[] }>(
  $: CoreEngineInterface,
  cache: SessionScriptCache,
  toolName: string,
  toolInput: unknown,
  sessionId: string | undefined,
  result: R,
): Promise<R> {
  if (!collectToolLabels(toolName, toolInput).some(isLatinOnlyLabel)) return result
  if (!(await sessionExpectsNonLatinLabels($, cache, sessionId))) return result
  const existing = result.additionalContext ?? []
  return existing.includes(REMINDER) ? result : { ...result, additionalContext: [...existing, REMINDER] }
}
