import { countSteps, type GuardedShellTool, type WaitKind } from './shell-guard.js'

export interface RunNotes {
  readonly loopsWithSlowHint: Set<string>
  readonly quietCallsLeft: Map<string, number>
}

const SLOW_HINT = /\bOne of your commands was slow\b/
const NOTED_STEPS = 4
const QUIET_CALLS_AFTER_NOTE = 5
const FOREGROUND_WAIT_MS: Readonly<Record<WaitKind, number>> = { loop: 60_000, pause: 5_000 }
const PGREP_PATTERN = /\bpgrep\s+(?:-\S+\s+){0,4}?-[a-z]*f[a-z]*\s+([^;&|>\n]*)/gi
const HEAVY_JOB_NOTE =
  'This job is running now. If it is heavy (a build, a test suite, a browser or video run), start no other heavy job on that machine until its end is reported. Light work may go on.'
const CUT_WAIT_NOTES: Readonly<Record<WaitKind, string>> = {
  loop: 'A wait in the foreground is cut to one minute and goes on in the background, because it holds back your work and the messages of the user. Do other work now, or end the turn when only waiting is left.',
  pause:
    'This pause goes on in the background, because it holds back your work and the messages of the user, and its output reaches you by itself. To learn when a job ends, start one background command that exits at that moment, and do not look at the progress in between. Do other work now, or end the turn when only waiting is left.',
}
const SELF_MATCH_NOTE =
  'The pattern of this `pgrep -f` also matches the shell that runs the loop, so the loop may never end. Check that now, stop the task if it is so, and write such a pattern as `[n]ame`.'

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

export const cutWaitTimeout = (wait: WaitKind, timeout: number | undefined): number =>
  Math.min(timeout ?? FOREGROUND_WAIT_MS[wait], FOREGROUND_WAIT_MS[wait])

export function noteBackgroundJob(command: string, wait: WaitKind | null, isCut: boolean): string | null {
  if (!wait) return HEAVY_JOB_NOTE
  const canMatchItself = [...command.matchAll(PGREP_PATTERN)].some(([, pattern = '']) => !pattern.includes('['))
  return [isCut ? CUT_WAIT_NOTES[wait] : '', canMatchItself ? SELF_MATCH_NOTE : ''].filter(Boolean).join(' ') || null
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
