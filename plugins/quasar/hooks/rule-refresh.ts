import type { CoreEngineInterface, PromptComposeSection } from 'claude-code'

import type { RuleRecord } from '../types/index.js'

export interface RuleTracker {
  isInPrompt: boolean
  isPromptFresh: boolean
}

const HEADER =
  'The rules of this conversation changed after it started, through a plugin update or a model switch. The sections below are current and replace the sections with the same tags in the system prompt. Calibration sections for other models no longer apply.'

export const createRuleTracker = (): RuleTracker => ({ isInPrompt: false, isPromptFresh: false })

export function fingerprint(text: string): string {
  let hash = 0x811c9dc5
  for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193)
  return `${(hash >>> 0).toString(36)}-${text.length}`
}

export const recordRules = (sections: readonly PromptComposeSection[]): RuleRecord =>
  Object.fromEntries(sections.map((s) => [s.id, fingerprint(s.text)]))

export async function saveRules($: CoreEngineInterface, sections: readonly PromptComposeSection[]): Promise<void> {
  await $.state.set({ plugin: 'quasar', key: 'rules' }, recordRules(sections), { lasts: 'transcript' })
}

export async function takeOutdatedRules(
  $: CoreEngineInterface,
  tracker: RuleTracker,
  sections: readonly PromptComposeSection[],
): Promise<string | null> {
  if (!tracker.isInPrompt) return null
  if (tracker.isPromptFresh) {
    tracker.isPromptFresh = false
    await saveRules($, sections)
    return null
  }
  const { value: known } = await $.state.get({ plugin: 'quasar', key: 'rules' })
  const current = recordRules(sections)
  const outdated = sections.filter((s) => known?.[s.id] !== current[s.id])
  if (outdated.length === 0) return null
  await $.state.set({ plugin: 'quasar', key: 'rules' }, { ...known, ...current }, { lasts: 'transcript' })
  return `<updated_rules>\n${[HEADER, ...outdated.map((s) => s.text)].join('\n\n')}\n</updated_rules>`
}
