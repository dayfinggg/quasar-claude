import { countSteps, type GuardedShellTool } from './shell-guard.js'

export interface RunNotes {
  readonly loopsWithSlowHint: Set<string>
  readonly quietCallsLeft: Map<string, number>
}

const SLOW_HINT = /\bOne of your commands was slow\b/
const NOTED_STEPS = 5
const QUIET_CALLS_AFTER_NOTE = 5

export const createRunNotes = (): RunNotes => ({ loopsWithSlowHint: new Set(), quietCallsLeft: new Map() })

export const loopKey = (agentId: string | undefined): string => agentId ?? 'main'

export function isRepeatedSlowHint(notes: RunNotes, loop: string, text: string): boolean {
  if (!SLOW_HINT.test(text)) return false
  if (notes.loopsWithSlowHint.has(loop)) return true
  notes.loopsWithSlowHint.add(loop)
  return false
}

export const allowSlowHint = (notes: RunNotes, loop: string): void => {
  notes.loopsWithSlowHint.delete(loop)
}

export function noteLongCommand(notes: RunNotes, loop: string, tool: GuardedShellTool, command: string): string | null {
  const quiet = notes.quietCallsLeft.get(loop) ?? 0
  if (quiet > 0) {
    notes.quietCallsLeft.set(loop, quiet - 1)
    return null
  }
  const steps = countSteps(tool, command)
  if (steps < NOTED_STEPS) return null
  notes.quietCallsLeft.set(loop, QUIET_CALLS_AFTER_NOTE)
  return `This command had ${steps} steps, and the limit is three. The user reads only its label, and a failed step hides in a long chain. Send independent steps as separate parallel calls in one response, and put a sequence that belongs together into a script file.`
}
