import type { TurnStepChunk } from 'claude-code'

const MARK = /[:;\u2013\u2014\u00ab\u00bb\u201c\u201d\u201e]/g
const HOLD_FROM = /\s*(?::(?=[\s*]|$)|[;\u2013\u2014\u00ab\u00bb\u201c\u201d\u201e])|\s+$/
const FENCE = /^\s*(`{3,}|~{3,})(.*)$/
const VERBATIM_LINE = /^\s*(?:[>|]|\[[^\]]+\]:)/
const LIST_MARKER = /^\s*(?:[-*+]|\d+[.)])\s+/
const KEY = /^(?:[A-Za-z][\w./-]*(?:\([^)]*\))?!?|"~*")$/
const CODE_LIKE = /[{}]|=>|\/\/|\s[=!+*/-]?=+\s/
const PROSE_START = /^[\s#*_("]*(?:\p{Lu}|[`[~])/u
const CYRILLIC = /\p{Script=Cyrillic}/u
const PROTECTED =
  /`[^`]*`|\[[^\]]*\]\([^)]*\)|https?:\/\/\S*[^\s:;,.]|"[^"]*"|\u00ab[^\u00bb]*\u00bb|\u201c[^\u201d]*\u201d|\u201e[^\u201c\u201d]*[\u201c\u201d]/g
const QUOTE_MARKS = /[\u00ab\u00bb\u201c\u201d\u201e]/g
const COLON_AFTER = /^(?:\s|\*{1,2}(?:\s|$)|$)/
const COLON_BEFORE = /(?:[\p{L}\p{N}%)\]"`*_]|\p{L}\s)$/u
const LINKING_WORD = /^\s*(?:\u044d\u0442\u043e|\u0446\u0435)(?!\p{L})/iu
const HTML_ENTITY = /&#?\w+$/

interface Edit {
  readonly text: string
  readonly end: number
  readonly trimsBefore?: boolean
  readonly startsSentence?: boolean
}

function straightenQuotes(span: string): string {
  return /^[\u00ab\u201c\u201e]/.test(span) ? `"${span.slice(1, -1).trim().replace(QUOTE_MARKS, "'")}"` : span
}

function maskSpan(span: string): string {
  return /^\w/.test(span) ? '~'.repeat(span.length) : span[0] + '~'.repeat(span.length - 2) + span.at(-1)
}

function maskProtected(line: string): { text: string; shape: string } {
  let text = ''
  let shape = ''
  let from = 0
  for (const match of line.matchAll(PROTECTED)) {
    const plain = line.slice(from, match.index)
    const span = straightenQuotes(match[0])
    text += plain + span
    shape += plain + maskSpan(span)
    from = match.index + match[0].length
  }
  return { text: text + line.slice(from), shape: shape + line.slice(from) }
}

function isInsideBrackets(before: string): boolean {
  let depth = 0
  for (const char of before) {
    if (char === '(') depth += 1
    else if (char === ')' && depth > 0) depth -= 1
  }
  return depth > 0
}

function keepsLowerCase(word: string, before: string): boolean {
  return /^[a-z]/.test(word) && (CYRILLIC.test(before) || /[\d_/\\-]|\w\.\w|[a-z][A-Z]/.test(word))
}

function joinClauses(before: string, after: string): Pick<Edit, 'text' | 'startsSentence'> {
  const next = after.replace(/^[\s*_]+/, '')
  if (!next) return { text: '.' }
  if (isInsideBrackets(before)) return { text: ',' }
  if (!/^\p{L}/u.test(next)) return { text: after.startsWith('*') ? '.' : ',' }
  const word = /^[^\s,;:!?()[\]]*/.exec(next)?.[0] ?? ''
  return keepsLowerCase(word, before) ? { text: ',' } : { text: '.', startsSentence: true }
}

function isTitle(before: string, after: string): boolean {
  return /(?:^|[\s(])[A-Z][\w'-]*$/.test(before) && /^\s+[A-Z]/.test(after) && !CYRILLIC.test(before + after)
}

function editClauseMark(shape: string, at: number, marker: number): Edit | null {
  const before = shape.slice(0, at)
  const after = shape.slice(at + 1)
  if (shape[at] === ':') {
    if (!COLON_AFTER.test(after) || !COLON_BEFORE.test(before)) return null
    if (KEY.test(before.slice(marker).trim()) || isTitle(before, after)) return null
  } else {
    if (!/^(?:\s|$)/.test(after) || HTML_ENTITY.test(before)) return null
    if (!after.trim() && marker === 0 && !CYRILLIC.test(before)) return null
  }
  return { ...joinClauses(before, after), end: at + 1, trimsBefore: true }
}

function editDash(shape: string, at: number): Edit {
  const before = shape.slice(0, at)
  const after = shape.slice(at + 1)
  if (!before.trim()) return { text: '-', end: at + 1 }
  if (/\S$/.test(before) && /^\S/.test(after)) {
    const isRange = shape[at] === '\u2013' || (/\d$/.test(before) && /^\d/.test(after))
    return { text: isRange ? '-' : ', ', end: at + 1 }
  }
  const end = at + 1 + (after.length - after.trimStart().length)
  if (end === shape.length) return { text: '', end, trimsBefore: true }
  const isJoined = LINKING_WORD.test(after) || /^\s*[\d`"[*]/.test(after) || /[,.:;!?(]\s*$/.test(before)
  return { text: isJoined ? ' ' : ', ', end, trimsBefore: true }
}

export function rewriteLine(line: string): string {
  if (VERBATIM_LINE.test(line)) return line
  const { text, shape } = maskProtected(line)
  const marker = LIST_MARKER.exec(shape)?.[0].length ?? 0
  if (CODE_LIKE.test(shape) || !(CYRILLIC.test(shape) || PROSE_START.test(shape.slice(marker)))) return line
  let out = ''
  let from = 0
  for (const { 0: mark, index } of shape.matchAll(MARK)) {
    if (index < from) continue
    const edit =
      mark === ':' || mark === ';'
        ? editClauseMark(shape, index, marker)
        : mark === '\u2013' || mark === '\u2014'
          ? editDash(shape, index)
          : { text: '"', end: index + 1 }
    if (!edit) continue
    const kept = out + text.slice(from, index)
    out = (edit.trimsBefore ? kept.trimEnd() : kept) + edit.text
    from = edit.end
    if (edit.startsSentence) {
      const letter = from + shape.slice(from).search(/\p{L}/u)
      out += text.slice(from, letter) + text.charAt(letter).toUpperCase()
      from = letter + 1
    }
  }
  return out + text.slice(from)
}

export interface ReplyRewriter {
  push(text: string): string
  flush(): string
}

export function createReplyRewriter(): ReplyRewriter {
  let line = ''
  let sent = 0
  let openFence: string | null = null

  const finishLine = (): string => {
    const [, ticks, info] = FENCE.exec(line) ?? []
    const isVerbatim = openFence !== null || ticks !== undefined
    if (openFence === null) openFence = ticks ?? null
    else if (ticks?.startsWith(openFence) && !info?.trim()) openFence = null
    const rest = (isVerbatim ? line : rewriteLine(line)).slice(sent)
    line = ''
    sent = 0
    return rest
  }

  const sendSettledPart = (): string => {
    const stop = openFence === null ? line.slice(sent).search(HOLD_FROM) : -1
    const end = stop < 0 ? line.length : sent + stop
    const part = line.slice(sent, end)
    sent = end
    return part
  }

  return {
    push(text) {
      const [first = '', ...others] = text.split('\n')
      line += first
      let out = ''
      for (const part of others) {
        out += `${finishLine()}\n`
        line = part
      }
      return out + sendSettledPart()
    },
    flush: finishLine,
  }
}

export async function* rewriteReply(stream: AsyncIterable<TurnStepChunk>): AsyncGenerator<TurnStepChunk, void> {
  let rewriter = createReplyRewriter()
  let index: number | null = null
  for await (const chunk of stream) {
    if (index !== null && (chunk.kind !== 'text' || chunk.index !== index)) {
      const rest = rewriter.flush()
      if (rest) yield { kind: 'text', index, text: rest }
      rewriter = createReplyRewriter()
      index = null
    }
    if (chunk.kind !== 'text') {
      yield chunk
      continue
    }
    index = chunk.index
    const text = rewriter.push(chunk.text)
    if (text === chunk.text) yield chunk
    else if (text) yield { ...chunk, text }
  }
  const rest = rewriter.flush()
  if (index !== null && rest) yield { kind: 'text', index, text: rest }
}
