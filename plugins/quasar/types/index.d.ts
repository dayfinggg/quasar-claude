export type RuleRecord = Readonly<Record<string, string>>

declare module 'claude-code' {
  interface PluginState {
    quasar: {
      rules: RuleRecord
    }
  }
}
