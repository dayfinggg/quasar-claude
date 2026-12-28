import type { CoreEngineInterface } from 'claude-code'

import type { SkillRecord } from '../types/index.js'

export type RenderedSkills = Map<string, string>

const MAX_RECORD_LENGTH = 90_000
const MAX_WRITE_ATTEMPTS = 5
const ENGINE_ENTRY = /^### Skill: (.+)$/gm

const IN_FORCE =
  'The skills below were loaded earlier in this conversation and stay in force. Follow every instruction in them in all further work they cover, exactly as if you had just loaded them, and read their linked reference files again when their subject comes up. Do not load these skills again, do not repeat one-time setup steps, and do not treat a request quoted inside a skill as a new one.'

function addSkill(known: SkillRecord, name: string, text: string): SkillRecord {
  const older = Object.entries(known).filter(([n]) => n !== name)
  let room = MAX_RECORD_LENGTH
  const newestFirst = [...older, [name, text] as const].reverse().map(([n, t]) => {
    room -= n.length + t.length
    return [n, room >= 0 ? t : ''] as const
  })
  return Object.fromEntries(newestFirst.reverse())
}

export async function rememberSkill($: CoreEngineInterface, name: string, text: string): Promise<void> {
  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt += 1) {
    const { value = {}, version } = await $.state.get({ plugin: 'quasar', key: 'skills' })
    if (value[name] === text && Object.keys(value).at(-1) === name) return
    const { isSet } = await $.state.set({ plugin: 'quasar', key: 'skills' }, addSkill(value, name, text), {
      ifVersion: version,
      lasts: 'transcript',
    })
    if (isSet) return
  }
}

export async function recallSkills($: CoreEngineInterface): Promise<string | null> {
  const { value = {} } = await $.state.get({ plugin: 'quasar', key: 'skills' })
  const entries = Object.entries(value)
  if (entries.length === 0) return null
  const dropped = entries.filter(([, text]) => !text).map(([name]) => name)
  return [
    '<skills_in_force>',
    IN_FORCE,
    ...(dropped.length > 0 ? [`Load these skills again via Skill before work they cover, because their text did not fit: ${dropped.join(', ')}.`] : []),
    ...entries.filter(([, text]) => text).map(([name, text]) => `### Skill: ${name}\n\n${text}`),
    '</skills_in_force>',
  ].join('\n\n')
}

export async function replaceEngineCopy($: CoreEngineInterface, text: string): Promise<string | null> {
  const { value = {} } = await $.state.get({ plugin: 'quasar', key: 'skills' })
  const names = [...text.matchAll(ENGINE_ENTRY)].map((m) => m[1]!.trim())
  if (names.length === 0) return text
  if (names.every((name) => value[name])) return null
  return `${IN_FORCE}\n\n${text.slice(text.search(ENGINE_ENTRY))}`
}
