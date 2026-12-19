import type { Register } from 'claude-code'

const INSTRUCTIONS = [
  { id: 'quasar:work', path: 'instructions/work.md' },
  { id: 'quasar:tools', path: 'instructions/tools.md' },
  { id: 'quasar:facts', path: 'instructions/facts.md' },
  { id: 'quasar:safety', path: 'instructions/safety.md' },
  { id: 'quasar:coding', path: 'instructions/coding.md' },
] as const

const MODEL_GUIDANCE = [
  { match: 'sonnet', id: 'quasar:model-sonnet', path: 'instructions/sonnet.md' },
  { match: 'haiku', id: 'quasar:model-haiku', path: 'instructions/haiku.md' },
] as const

const OUTPUT_STYLE_PATH = 'output-styles/writing_style.md'
const STRIPPED_SECTIONS = new Set(['tone', 'communication', 'action_caution', 'user_privacy'])
const DEFERRED_TOOLS = ['Workflow', 'ScheduleWakeup', 'ListAgents'] as const
const DEFERRED_TOOL_ENTRIES = [
  'ListAgents: List reachable peer Claude sessions and running agents on this machine so you can inspect or message them.',
  'ScheduleWakeup: Schedule a delayed wakeup timer during a turn instead of using shell sleep.',
  'Workflow: Run a Python workflow script when the user explicitly opts into a workflow.',
] as const
const SHELL_TOOLS = ['Bash', 'PowerShell'] as const
const HIGH_DRIFT_TOOLS = new Set(['WebSearch', 'WebFetch', 'Agent', 'Skill'])
const WORK_TOOLS = new Set(['Bash', 'PowerShell', 'Edit', 'Write'])
const HAIKU_EXTRA_TOOLS = new Set(['Read', 'ToolSearch', 'ListAgents'])
const MAX_BATCH_REMINDERS_PER_TURN = 8

const SHELL_FILES_PREFIX =
  'Use Read, Edit, Write, Grep, and Glob for all local file reads, searches, directory listings, and writes (never cat, head, tail, sed, awk, grep, find, ls, Get-Content, or heredoc writes on local files). Reserve this shell strictly for builds, tests, git/gh, databases, remote SSH, and CLI tools.\n\n'
const SKILL_FIRST_PREFIX =
  'Before your first Read, Grep, Glob, or shell call on any task covered by a listed skill (even when project AGENTS.md or CLAUDE.md instructions are present), invoke Skill in parallel for every matching skill first.\n\n'

const COMPACT_SKILL_DESCRIPTIONS: Record<string, string> = {
  dataviz: 'Use before creating any chart, graph, plot, dashboard, stat tile, or data visualization.',
  'claude-api':
    'Reference for Claude API and Anthropic SDK (models, pricing, streaming, tool use, MCP, caching); skip for other providers.',
  'anthropic-skills:built-in-browser':
    'Read before using built-in browser tools (mcp__Claude_Browser__* or mcp__remote-devices__Claude_Browser__*).',
  'anthropic-skills:chrome-browser':
    'Read before using Claude in Chrome extension tools (mcp__claude-in-chrome__*).',
  'update-config': 'Configure Claude Code settings.json, permissions, hooks, auto mode, or environment variables.',
  'anthropic-skills:deep-research': 'Multi-source research and comparative synthesis using research subagents.',
  run: 'Launch, drive, or screenshot this project app to verify changes live.',
  'plugin-authoring': 'Build, edit, or debug Claude Code mods, hooks modules, themes, or panes.',
  'workflow-authoring': 'Reference for writing a Workflow tool script once the user opts into a workflow.',
}

const TURN_REMINDER =
  'Before your first file or shell tool call, invoke Skill in parallel for every listed skill matching this task. Use Read, Edit, Write, Grep, and Glob for local files instead of Bash or PowerShell, and follow <work>, <tools>, <facts>, <safety>, <coding>, and <writing_style>.'
const BATCH_REMINDER =
  'Follow <tools>, <writing_style>, <coding>, and <facts> using dedicated file tools for local files and plain prose without lists, bold headings, dashes, or prose colons.'
const SILENT_PROGRESS_REMINDER =
  'Write one brief plain-prose progress sentence in the user language (no dashes, colons, lists, or bold) before continuing.'

const findModelGuidance = (model: string) => {
  const lower = model.toLowerCase()
  return MODEL_GUIDANCE.find(entry => lower.includes(entry.match))
}

const normalize = (text: string) => text.replace(/\r\n/g, '\n').trim()
const stripFrontmatter = (text: string) => normalize(text).replace(/^---\n[\s\S]*?\n---\n*/, '')

const stripMarkdownHint = (text: string) =>
  text
    .replace(/\n[ \t]*- Text you output outside of tool use is displayed to the user as Github-flavored markdown[^\n]*/g, '')
    .replace(/\n[ \t]*- You can use Github-flavored markdown for formatting[^\n]*/g, '')

const stripSourcesRule = (description: string) =>
  description.replace(/\n[ \t]*- After answering from results,[^\n]*Sources:[^\n]*/g, '')

const stripOrthographyRule = (text: string) =>
  text.replace(/\nMaintain full orthographic correctness[^\n]*/g, '')

const stripBashFirst = (text: string) =>
  text.replace(/\n*You can do much of your work through the Bash tool[\s\S]*?(?=\n\n|$)/g, '').trim()

const compactSkillListing = (text: string) => {
  const parts = text.split(/\n(?=- )/)
  if (parts.length <= 1) return text
  const compacted = [
    parts[0],
    ...parts.slice(1).map(entry => {
      const match = entry.match(/^- ([^\s:]+(?::[^\s:]+)*): [\s\S]*$/)
      const name = match?.[1]
      if (!name) return entry
      const replacement = COMPACT_SKILL_DESCRIPTIONS[name]
      return replacement ? `- ${name}: ${replacement}` : entry
    }),
  ]
  return compacted.join('\n')
}

const appendDeferredTools = (text: string) => {
  const missing = DEFERRED_TOOL_ENTRIES.filter(line => {
    const name = line.split(':')[0] ?? ''
    return name.length > 0 && !new RegExp(`(^|\\n)${name}(:|\\n|$)`).test(text)
  })
  if (missing.length === 0) return text
  const blockBreak = text.indexOf('\n\n')
  if (blockBreak === -1) return `${text.trimEnd()}\n${missing.join('\n')}`
  return `${text.slice(0, blockBreak)}\n${missing.join('\n')}${text.slice(blockBreak)}`
}

export const register: Register = on => {
  let currentModel = ''
  let batchReminders = 0
  let batchesSinceReminder = 99

  const resetTurnCounters = () => {
    batchReminders = 0
    batchesSinceReminder = 99
  }

  on('turn.start', async (_, e, next) => {
    if (!e.agentId) resetTurnCounters()
    return next(e)
  })

  on('turn.step', async function* (_, e, next) {
    if (!e.agentId && e.model) currentModel = e.model
    return yield* next(e)
  })

  on('prompt.compose', async ($, e, next) => {
    currentModel = e.model
    const guidance = findModelGuidance(e.model)
    const files = guidance ? [...INSTRUCTIONS, guidance] : [...INSTRUCTIONS]
    const loaded = await Promise.all(
      files.map(async ({ id, path }) => ({
        id,
        text: normalize(await $.fs.read(`${$.plugin.root}/${path}`)),
        scope: 'session' as const,
      })),
    )
    const sections = (await next(e)).sections
      .filter(s => !STRIPPED_SECTIONS.has(s.id))
      .map(s => (s.id === 'lean_body' || s.id === 'system' ? { ...s, text: stripMarkdownHint(s.text) } : s))

    return { sections: [...sections, ...loaded] }
  })

  on('tool.describe', { tool: 'WebSearch' }, async (_, e, next) => {
    const result = await next(e)
    return { ...result, description: stripSourcesRule(result.description) }
  })

  on('tool.describe', { tool: 'Skill' }, async (_, e, next) => {
    const result = await next(e)
    return { ...result, description: `${SKILL_FIRST_PREFIX}${result.description}` }
  })

  for (const tool of SHELL_TOOLS) {
    on('tool.describe', { tool }, async (_, e, next) => {
      const result = await next(e)
      return { ...result, description: `${SHELL_FILES_PREFIX}${result.description}` }
    })
  }

  for (const tool of DEFERRED_TOOLS) {
    on('tool.describe', { tool }, async (_, e, next) => {
      const result = await next(e)
      return { ...result, isDeferred: true }
    })
  }

  on('prompt.attachment', { type: 'skill_listing' }, async (_, e, next) => {
    const result = await next(e)
    if (result.text === null) return result
    return { text: compactSkillListing(result.text) }
  })

  on('prompt.attachment', { type: 'deferred_tools_delta' }, async (_, e, next) => {
    const result = await next(e)
    if (result.text === null) return result
    return { text: appendDeferredTools(result.text) }
  })

  on('prompt.attachment', { type: 'language' }, async (_, e, next) => {
    const result = await next(e)
    if (result.text === null) return result
    return { text: stripOrthographyRule(result.text) }
  })

  on('prompt.attachment', { type: 'auto_mode' }, async (_, e, next) => {
    const result = await next(e)
    if (result.text === null) return result
    const cleaned = stripBashFirst(result.text)
    return { text: cleaned.length > 0 ? cleaned : null }
  })

  on('prompt.attachment', { type: 'silent_turn_reminder' }, () => ({ text: SILENT_PROGRESS_REMINDER }))
  on('prompt.attachment', { type: 'total_tokens_reminder' }, () => ({ text: null }))

  on('classic.SessionStart', async (_, e, next) => {
    const result = await next(e)
    if (e.source !== 'compact') return result
    resetTurnCounters()
    return { ...result, additionalContext: [...(result.additionalContext ?? []), TURN_REMINDER] }
  }).catch((_, e, next) => (next.called ? {} : next(e)))

  on('classic.PostModelSwitch', async ($, e, next) => {
    currentModel = e.to_model
    resetTurnCounters()
    const result = await next(e)
    const guidance = findModelGuidance(currentModel)
    const extra = guidance
      ? [normalize(await $.fs.read(`${$.plugin.root}/${guidance.path}`)), TURN_REMINDER]
      : [TURN_REMINDER]
    return { ...result, additionalContext: [...(result.additionalContext ?? []), ...extra] }
  }).catch((_, e, next) => (next.called ? {} : next(e)))

  on('classic.SubagentStart', async ($, e, next) => {
    const result = await next(e)
    const blocks = await Promise.all([
      ...INSTRUCTIONS.map(async ({ path }) => normalize(await $.fs.read(`${$.plugin.root}/${path}`))),
      $.fs.read(`${$.plugin.root}/${OUTPUT_STYLE_PATH}`).then(stripFrontmatter),
    ])
    return { ...result, additionalContext: [...(result.additionalContext ?? []), ...blocks] }
  }).catch((_, e, next) => (next.called ? {} : next(e)))

  on('classic.UserPromptSubmit', async (_, e, next) => {
    resetTurnCounters()
    const result = await next(e)
    return { ...result, additionalContext: [...(result.additionalContext ?? []), TURN_REMINDER] }
  }).catch((_, e, next) => (next.called ? {} : next(e)))

  on('classic.PostToolBatch', async (_, e, next) => {
    const result = await next(e)
    batchesSinceReminder += 1
    if (batchReminders >= MAX_BATCH_REMINDERS_PER_TURN) return result
    const isHaiku = currentModel.toLowerCase().includes('haiku')
    const hasHighDrift = e.tool_calls.some(call => HIGH_DRIFT_TOOLS.has(call.tool_name))
    const hasWork = e.tool_calls.some(call => WORK_TOOLS.has(call.tool_name))
    const hasHaikuExtra = isHaiku && e.tool_calls.some(call => HAIKU_EXTRA_TOOLS.has(call.tool_name))
    const shouldRemind =
      (hasHighDrift && batchesSinceReminder >= 2) ||
      (hasWork && batchesSinceReminder >= 3) ||
      (hasHaikuExtra && batchesSinceReminder >= 2)
    if (!shouldRemind) return result
    batchReminders += 1
    batchesSinceReminder = 0
    return { ...result, additionalContext: [...(result.additionalContext ?? []), BATCH_REMINDER] }
  }).catch((_, e, next) => (next.called ? {} : next(e)))
}
