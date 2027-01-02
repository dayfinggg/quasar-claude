import type { CoreEngineInterface, On } from 'claude-code'

import { createConfigCache, loadConfig, type TrimConfig } from './config.js'
import {
  acceptsRuleSections,
  appendMissingDeferredTools,
  collectDeferredTools,
  composePromptSections,
  dropPreloadedTools,
  filterMcpInstructions,
  filterSkillListing,
  isHiddenMcpTool,
  mergeCompactInstructions,
  selectRuleSections,
  selectSubmitContext,
  serializeSlowCommandHint,
  shouldDeferTool,
  stripBashFirstGuidance,
} from './filters.js'
import {
  createSessionScriptCache,
  guardToolLabelLanguage,
  invalidateSessionOnLoad,
  isHumanPromptOrigin,
  recordSubmittedPromptScript,
} from './label-guard.js'
import { createRuleTracker, saveRules, takeOutdatedRules } from './rule-refresh.js'
import {
  allowSlowHint,
  createRunNotes,
  cutWaitTimeout,
  isRepeatedSlowHint,
  loopKey,
  noteBackgroundJob,
  noteLongCommand,
} from './run-notes.js'
import { evaluateShellCommand, findWait, keepCheckExitCode } from './shell-guard.js'
import { recallSkills, rememberSkill, replaceEngineCopy, type RenderedSkills } from './skill-memory.js'

const POST_COMPACT_SKILL_NOTE =
  '<post_compaction_skills>Treat any re-attached skills as active operational rules rather than passive background, and re-invoke any listed skill via Skill (plus linked companion references) before acting in its domain if its full instructions were dropped by compaction.</post_compaction_skills>'

const LABEL_GUARD_TOOLS = [
  'PowerShell',
  'Bash',
  'Agent',
  'TaskCreate',
  'TaskUpdate',
  'SendMessage',
  'Monitor',
  'MarkChapter',
  'ScheduleWakeup',
  'McpEvents',
  'PauseGoal',
  'TodoWrite',
] as const

export async function listAvailableToolNames($: CoreEngineInterface): Promise<ReadonlySet<string>> {
  return new Set((await $.tool.list()).map((t) => t.name))
}

export async function listMcpServerKeys(
  $: CoreEngineInterface,
): Promise<ReadonlySet<string> | undefined> {
  try {
    const servers = new Set<string>()
    for (const tool of await $.tool.list()) {
      if (!tool.mcp && !tool.name.startsWith('mcp__')) continue
      if (!tool.name.startsWith('mcp__')) continue
      const rest = tool.name.slice(5)
      const sep = rest.lastIndexOf('__')
      const server = sep > 0 ? rest.slice(0, sep) : rest.split('__', 1)[0]
      if (server) servers.add(server)
    }
    return servers
  } catch {
    return undefined
  }
}

function selectSubagentContext(cfg: TrimConfig, agentType?: string): string | null {
  if (agentType === 'fork') return cfg.forkSubagentContext ?? cfg.subagentContext
  return cfg.subagentContext
}

const isInBackground = (result: unknown): boolean =>
  typeof result === 'object' && result !== null && 'backgroundTaskId' in result && Boolean(result.backgroundTaskId)

function appendAdditionalContext<R extends { readonly additionalContext?: string[] }>(
  res: R,
  text: string | null,
): R {
  if (!text) return res
  const existing = res.additionalContext ?? []
  return existing.includes(text) ? res : { ...res, additionalContext: [...existing, text] }
}

export function register(on: On): void {
  const configCache = createConfigCache()
  const scriptCache = createSessionScriptCache()
  const ruleTracker = createRuleTracker()
  const renderedSkills: RenderedSkills = new Map()
  const runNotes = createRunNotes()

  on('prompt.section', async ($, e, next) =>
    (await loadConfig($, configCache)).removeSections.has(e.name) ? { text: null } : next(e),
  ).catch(($, e, next) => next(e))

  on('prompt.compose', async ($, e, next) => {
    const [cfg, res] = await Promise.all([loadConfig($, configCache), next(e)])
    const rules = acceptsRuleSections(e.traits, e.outputStyle) ? selectRuleSections(cfg, e.model, e.promptModel) : []
    if (rules.length > 0) ruleTracker.isInPrompt = true
    const sections = composePromptSections(cfg, res.sections, rules)
    return sections ? { sections } : res
  }).catch(($, e, next) => next(e))

  on('tool.offer', async ($, e, next) =>
    isHiddenMcpTool(await loadConfig($, configCache), e.tool) ? { isOffered: false } : next(e),
  ).catch(($, e, next) => next(e))

  on('tool.describe', async ($, e, next) => {
    const [cfg, res] = await Promise.all([loadConfig($, configCache), next(e)])
    const description = cfg.toolDescriptions.get(e.tool)
    const needsAvailable = cfg.deferWhenPresent.has(e.tool) && !isHiddenMcpTool(cfg, e.tool)
    const available = needsAvailable ? await listAvailableToolNames($) : new Set<string>()
    const isDeferred = shouldDeferTool(cfg, e.tool, available)
    const isPreloaded = !isDeferred && cfg.preloadTools.has(e.tool)
    if (description === undefined && !isDeferred && !isPreloaded) return res
    return {
      ...res,
      ...(description !== undefined ? { description } : {}),
      ...(isDeferred ? { isDeferred: true } : {}),
      ...(isPreloaded ? { isDeferred: false } : {}),
    }
  }).catch(($, e, next) => next(e))

  on('prompt.attachment', async ($, e, next) =>
    (await loadConfig($, configCache)).removeAttachments.has(e.type) ? { text: null } : next(e),
  ).catch(($, e, next) => next(e))

  on('prompt.attachment', { type: 'auto_mode' }, async ($, e, next) => {
    const [cfg, res] = await Promise.all([loadConfig($, configCache), next(e)])
    return cfg.stripAutoModeBashFirst && res.text ? { text: stripBashFirstGuidance(res.text) } : res
  }).catch(($, e, next) => next(e))

  on('prompt.attachment', { type: 'critical_system_reminder' }, async ($, e, next) => {
    const [cfg, res] = await Promise.all([loadConfig($, configCache), next(e)])
    if (!cfg.serializeSlowCommandHint || !res.text) return res
    return { text: isRepeatedSlowHint(runNotes, loopKey(e.agentId), res.text) ? null : serializeSlowCommandHint(res.text) }
  }).catch(($, e, next) => next(e))

  on('prompt.attachment', { type: 'deferred_tools_delta' }, async ($, e, next) => {
    const [cfg, res] = await Promise.all([loadConfig($, configCache), next(e)])
    if (!res.text) return res
    return { text: appendMissingDeferredTools(dropPreloadedTools(res.text, cfg.preloadTools), collectDeferredTools(cfg, await listAvailableToolNames($))) }
  }).catch(($, e, next) => next(e))

  on('prompt.attachment', { type: 'mcp_instructions_delta' }, async ($, e, next) => {
    const [cfg, res] = await Promise.all([loadConfig($, configCache), next(e)])
    return res.text ? { text: filterMcpInstructions(cfg, res.text, await listMcpServerKeys($)) } : res
  }).catch(($, e, next) => next(e))

  on('prompt.attachment', { type: 'skill_listing' }, async ($, e, next) => {
    const [cfg, res] = await Promise.all([loadConfig($, configCache), next(e)])
    return res.text ? { text: filterSkillListing(cfg, res.text) } : res
  }).catch(($, e, next) => next(e))

  on('prompt.attachment', { type: 'invoked_skills' }, async ($, e, next) => {
    const res = await next(e)
    return res.text && !e.agentId ? { text: await replaceEngineCopy($, res.text) } : res
  }).catch(($, e, next) => next(e))

  on('skill.prompt', async ($, e, next) => {
    const res = await next(e)
    renderedSkills.set(res.text, e.skill)
    return res
  }).catch(($, e, next) => next(e))

  on('session.append', { door: ['tool-message', 'note'] }, async ($, e, next) => {
    const res = await next(e)
    if (e.agentId || !e.message.isMeta) return res
    for (const { text } of e.message.content) {
      if (typeof text !== 'string') continue
      const name = renderedSkills.get(text)
      if (name !== undefined) await rememberSkill($, name, text)
    }
    return res
  }).catch(($, e, next) => next(e))

  on('prompt.submit', async ($, e, next) => {
    if (e.command || e.isMeta || !isHumanPromptOrigin(e.origin)) return next(e)
    const [cfg, model] = await Promise.all([loadConfig($, configCache), $.session.model()])
    if (cfg.guardToolLabelLanguage) await recordSubmittedPromptScript($, scriptCache, e.text)
    const outdatedRules = await takeOutdatedRules($, ruleTracker, selectRuleSections(cfg, model))
    const added = [...(outdatedRules ? [outdatedRules] : []), ...selectSubmitContext(cfg, model)]
    return added.length > 0 ? next({ ...e, context: [...(e.context ?? []), ...added] }) : next(e)
  }).catch(($, e, next) => next(e))

  on('classic.PreToolUse', { tool: ['PowerShell', 'Bash'] }, async ($, e, next) => {
    const cfg = await loadConfig($, configCache)
    if (cfg.guardShellFileOps) {
      const verdict = evaluateShellCommand(e.tool, e.command)
      if (!verdict.allow) return { deny: verdict.deny }
    }
    if (!cfg.keepCheckExitCode || e.tool !== 'Bash') return next(e)
    const command = keepCheckExitCode(e.command)
    if (command === e.command) return next(e)
    const mode = await $.state.get({ plugin: 'engine', key: 'mode' })
    if (mode.value !== 'bypassPermissions') return next(e)
    const { tool, tool_use_id, ...input } = e
    return { updatedInput: { ...input, command }, ...(await next({ ...e, command })) }
  }).catch(($, e, next) => next(e))

  on('tool.call', { tool: ['PowerShell', 'Bash'] }, async ($, e, next) => {
    const cfg = await loadConfig($, configCache)
    const wait = findWait(e.tool, e.command)
    const isCut = cfg.cutLongWaits && wait !== null && !e.run_in_background && !e.agentId
    const res = await next(isCut ? { ...e, timeout: cutWaitTimeout(wait, e.timeout) } : e)
    if (res.deny !== undefined) return res
    const notes = [
      cfg.noteLongCommands ? noteLongCommand(runNotes, loopKey(e.agentId), e.tool, e.command) : null,
      cfg.noteBackgroundJobs && isInBackground(res.result) ? noteBackgroundJob(e.command, wait, isCut) : null,
    ].filter((note) => note !== null)
    return notes.length > 0 ? { ...res, context: [...(res.context ?? []), ...notes] } : res
  }).catch(($, e, next) => next(e))

  on('classic.PostToolUse', { tool_name: [...LABEL_GUARD_TOOLS] }, async ($, e, next) => {
    const [cfg, res] = await Promise.all([loadConfig($, configCache), next(e)])
    return cfg.guardToolLabelLanguage
      ? guardToolLabelLanguage($, scriptCache, e.tool_name, e.tool_input, e.session_id, res)
      : res
  }).catch(($, e, next) => next(e))

  on('classic.PostToolUseFailure', { tool_name: [...LABEL_GUARD_TOOLS] }, async ($, e, next) => {
    if (e.is_interrupt === true) return next(e)
    const [cfg, res] = await Promise.all([loadConfig($, configCache), next(e)])
    return cfg.guardToolLabelLanguage
      ? guardToolLabelLanguage($, scriptCache, e.tool_name, e.tool_input, e.session_id, res)
      : res
  }).catch(($, e, next) => next(e))

  on('classic.SubagentStart', async ($, e, next) => {
    const [cfg, res] = await Promise.all([loadConfig($, configCache), next(e)])
    return appendAdditionalContext(res, selectSubagentContext(cfg, e.agent_type))
  }).catch(($, e, next) => next(e))

  on('classic.SessionStart', async ($, e, next) => {
    const [cfg, res] = await Promise.all([loadConfig($, configCache), next(e)])
    allowSlowHint(runNotes, loopKey(e.agent_id))
    if (!e.agent_id && e.source !== 'resume' && e.source !== 'fork') {
      ruleTracker.isPromptFresh = true
      if (e.source === 'compact') await saveRules($, selectRuleSections(cfg, await $.session.model()))
    }
    if (e.source !== 'compact') return res
    if (e.agent_id) {
      const withSubagent = appendAdditionalContext(res, selectSubagentContext(cfg, e.agent_type))
      return appendAdditionalContext(withSubagent, POST_COMPACT_SKILL_NOTE)
    }
    const kept = [(await recallSkills($)) ?? POST_COMPACT_SKILL_NOTE, ...selectSubmitContext(cfg, await $.session.model())]
    return kept.reduce(appendAdditionalContext, res)
  }).catch(($, e, next) => next(e))

  on('session.compact', async ($, e, next) => {
    const cfg = await loadConfig($, configCache)
    const extra = e.agentId !== undefined
      ? (cfg.subagentCompactInstructions ?? cfg.compactInstructions)
      : cfg.compactInstructions
    return extra ? next({ ...e, instructions: mergeCompactInstructions(e.instructions, extra) }) : next(e)
  }).catch(($, e, next) => next(e))

  on('session.load', async ($, e, next) => {
    const res = await next(e)
    invalidateSessionOnLoad(scriptCache, e, res)
    return res
  }).catch(($, e, next) => next(e))
}
