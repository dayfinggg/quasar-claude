export type GuardedShellTool = 'PowerShell' | 'Bash'

export type ShellGuardVerdict =
  | { readonly allow: true }
  | { readonly allow: false; readonly deny: string }

const EXT =
  'ts|tsx|js|jsx|mjs|cjs|mts|cts|py|go|rs|java|kt|cs|rb|php|phtml|md|mdx|json|ya?ml|toml|sql|html|css|scss|less|ps1|sh|bash|zsh|c|cpp|h|hpp|vue|svelte|xml|svg|ini|cfg|conf|tpl|twig|prisma|graphql|proto|tf|bat|cmd|txt'
const SOURCE_EXT = new RegExp(`\\.(?:${EXT})\\b`, 'i')
const SC_AC =
  '(?:^|[;&|\\r\\n]\\s*)(?:sc|ac)\\s+(?!\\.exe\\b|(?:query|queryex|config|stop|start|delete|qc|create|description|failure|sdshow|interrogate|pause|continue)\\b)'
const PS_PIPE_OUT = '\\|\\s*(?:Set-Content|Out-File|Add-Content|sc|ac|Tee-Object)\\b'
const PS_REDIR = '(?<!2)>{1,2}\\s*(?!&|\\$null\\b|\\/dev\\/null\\b|NUL\\b)\\S'
const BASH_HD = `(?<!<)<<(?!<)-?\\s*(?:\\\\?[\\w-]+|'[\\w-]*'|"[\\w-]*")`
const BASH_TARGET = '(?<!2)>{1,2}\\s*(?!&|\\/dev\\/null\\b)\\S+'
const BASH_TEE = '(?:sudo\\s+)?tee\\s+(?:-[a-zA-Z]+\\s+|--\\s+)*(?!\\/dev\\/null\\b)\\S+'
const BASH_SRC_TOK = `['"]?[^\\s|;&'"<>]+\\.(?:${EXT})['"]?`

const REMOTE_EXEC =
  /(?:^|[;&|\r\n]\s*)(?:sudo\s+(?:-[a-zA-Z]+\s+)*)?(?:timeout\s+(?:-[a-zA-Z]+\s+\S+\s+)*\S+\s+)?(?:cmd(?:\.exe)?\s+\/c\s+['"]?)?(?:\$null\s*\|\s*)?(?:ssh|scp|docker\s+(?:exec|run|compose\s+exec)|podman\s+exec|kubectl\s+exec|wsl(?:\.exe)?|vagrant\s+ssh|adb\s+shell)\b/i
const PS_NON_UTF8 =
  /(?:-Encoding\s+['"]?(?!utf-?8(?:NoBOM|BOM)?\b)\w+|-AsByteStream\b|\[(?:System\.)?Text\.Encoding\]::(?:ASCII|Unicode|BigEndianUnicode|UTF32|UTF7|Default|Latin1)\b|\bGetEncoding\s*\()/i
const PS_CRLF_BOM =
  /UTF8Encoding(?:\s*\(\s*\$false\s*\)|\s+\$false\b)|(?:Contains|Replace)\s*\(\s*['"]`r`n['"]|`r`n|\[(?:System\.)?Text\.Encoding\]::UTF8\.GetPreamble/i
const PS_CREDENTIAL = /\b(?:Get-StoredCredential|GetNetworkCredential|CredEnumerate)\b/i
const PS_DOTNET_WRITE =
  /\[(?:System\.)?IO\.File\]::(?:WriteAllText|WriteAllLines|AppendAllText|AppendAllLines|CreateText|OpenWrite)\b|\[(?:System\.)?IO\.StreamWriter\]|New-Object\s+(?:System\.)?IO\.StreamWriter\b/i
const PS_HEREDOC_DIRECT = new RegExp(`@(['"])\\n<HEREDOC>\\n\\1@\\s*(?:${PS_PIPE_OUT}|${PS_REDIR})`, 'i')
const PS_HEREDOC_ASSIGN = /^\s*(\$\w+)\s*=\s*@(['"])\n<HEREDOC>\n\2@/i
const PS_CMDLET_WRITE = new RegExp(`\\b(?:Set-Content|Out-File|Add-Content)\\b|${SC_AC}`, 'i')
const PS_CMDLET_SRC = new RegExp(
  `(?:\\b(?:Set-Content|Out-File|Add-Content)\\b|${SC_AC})(?:[^\\r\\n;|&]|&(?!&))*\\.(?:${EXT})\\b`,
  'i',
)
const PS_STDOUT_PIPE =
  /\b(?:Invoke-WebRequest|Invoke-RestMethod|iwr|irm|curl(?:\.exe)?|wget|ssh|git|gh|claude|agy|python3?|py|node|bun|npm|pnpm|yarn|pytest|dotnet|cargo|go|tsc|eslint|rg|pg_dump|mysqldump|reg|docker|Get-Process|Get-Service|Get-NetTCPConnection|Get-CimInstance|Select-String|Measure-Object|Format-Table|ConvertTo-Json|Out-String)\b(?:[^\r\n;|&]|&(?!&))*\|\s*(?:Out-File|Set-Content|Add-Content|sc|ac)\b/i
const PS_PIPE_PATCH =
  /\b(?:Get-Content|gc)\b(?:[^\r\n;|&]|&(?!&))*\|\s*(?:Set-Content|Out-File|Add-Content|sc|ac)\b/i
const PS_READ_EXEMPT =
  /`r|\\r\\n|CRLF|\bBOM\b|\[(?:System\.)?Text\.Encoding\]|ReadAllBytes|FromBase64String|ConvertFrom-Json|Import-Csv|Import-Clixml|\|\s*ssh\b/i
const PS_EXEMPT_FILE = /(?:^|[\\/])\.env(?:\.[\w-]+)?$|\.(?:log|jsonl|out|err)$/i
const PS_LOOP_READ =
  /(?:\bforeach\s*\((?:[^()]|\([^()]*\))+\)|ForEach-Object(?:\s+-Process)?|\|\s*%|\.ForEach\s*\()\s*\{(?:\s*(?:cat|type)\s+(?!=)|[^}]*(?:\b(?:Get-Content|gc)\b|[;{|(\r\n]\s*(?:cat|type)\s+(?!=)|\[(?:System\.)?IO\.File\]::Read(?:AllText|AllLines|Lines)\b))/is
const PS_GCI_PIPE_GC = /(\b(?:Get-ChildItem|gci)\b(?:[^\r\n;|&]|&(?!&))*)\|\s*(?:Get-Content|gc)\b/i
const PS_VAL_FLAG =
  /^-(?:ReadCount|TotalCount|Head|First|Tail|Last|Encoding|Delimiter|Filter|Include|Exclude|Stream|Credential|ErrorAction|WarningAction|InformationAction|ErrorVariable|WarningVariable|OutVariable|OutBuffer|PipelineVariable|ea|wa|ev|wv|ov|ob|pv)$/i
const PS_NEW_ITEM = /\b(?:New-Item|ni)\b[^\r\n;]*-Value\b/i
const PS_NEW_ITEM_PATH = /-(?:Path|LiteralPath)\s+(['"]?[^\s;|&'"]+['"]?)/i

const BASH_HD_TEST = new RegExp(BASH_HD)
const BASH_HD_DELIM = /(?<!<)<<(?!<)-?\s*(?:\\([A-Za-z_][\w-]*)|(['"]?)([A-Za-z_][\w-]*)\2)/
const BASH_HD_WRITE = new RegExp(
  `(?:\\bcat\\b[^\\r\\n|&;]*${BASH_HD}[^\\r\\n]*(?:${BASH_TARGET}|\\|\\s*${BASH_TEE})|\\bcat\\s+${BASH_TARGET}[^\\r\\n]*${BASH_HD}|\\b${BASH_TEE}[^\\r\\n]*${BASH_HD}|(?:^|[;&|\\r\\n]\\s*)${BASH_TARGET}[^\\r\\n]*${BASH_HD})`,
  'i',
)
const BASH_SED_PERL =
  /(?:\bsed\b[^\r\n|;&]*\s-(?:[a-zA-Z]*i[a-zA-Z]*\b|-in-place\b)|\bperl\b[^\r\n|;&]*\s-(?:[a-zA-Z]*i[a-zA-Z]*\b|p[a-zA-Z]*i))/i
const BASH_FOR_LOOP =
  /\bfor\s+\w+\s+in\s+(?!\$\(seq\b|\{?\d+\.\.\d+)[^\r\n;]{1,250};?\s*do\b([\s\S]{1,420}?)\bdone\b/gi
const BASH_LOOP_READER =
  /(?:^|(?<!\|)\|\||[;&{(\r\n]|\b(?:then|else)\s)\s*(?:cat|head|nl|sed\s+-n)\b/i
const BASH_LOOP_EXEMPT =
  /\bsleep\s+[\d.]|\.env(?:\.\w+)?\b|\.log\b|\.jsonl\b|\bwc\s+-[lwc]|\/proc\/|\/sys\/|\bssh\b|\bdocker\b|\bcurl\b|\bgh\s+api\b|\bpdftotext\b|\bgrep\s+-q\b/i
const BASH_MULTI_CAT = new RegExp(
  `(?:^|[;&|\\r\\n]\\s*)cat\\s+(?:(?:--\\s+)|(?:-[a-zA-Z]+\\s+))*(?:${BASH_SRC_TOK}\\s+)+${BASH_SRC_TOK}(?:\\s*$|\\s*(?:[;&|\\r\\n]|2>&1))`,
  'i',
)
const BASH_SED_READ = new RegExp(
  `(?:^|[;&\\r\\n]\\s*)sed\\s+(?:-[a-zA-Z]*n[a-zA-Z]*\\s+|-(?:e|E|r)\\s+)*['"]?\\d+(?:,\\d+|,\\$)?p['"]?\\s+${BASH_SRC_TOK}(?:\\s*$|\\s*(?:[;&|\\r\\n]|2>&1))`,
  'i',
)
const BASH_CAT_SLICE = new RegExp(
  `(?:^|[;&\\r\\n]\\s*)cat\\s+(?:(?:--\\s+)|(?:-[a-zA-Z]+\\s+))*${BASH_SRC_TOK}\\s*\\|\\s*(?:head|tail|nl|cut)\\b`,
  'i',
)

const PY_WRITE = /\bopen\s*\([^)\r\n,]+,\s*(?:mode\s*=\s*)?['"][wax](?!b)|\.write_(?:text|bytes)\s*\(/
const JS_WRITE = /\b(?:writeFileSync|writeFile|appendFileSync)\b|\bBun\.write\b/
const PHP_WRITE = /\bfile_put_contents\s*\(/
const INLINE_WRITERS: readonly (readonly [RegExp, RegExp])[] = [
  [new RegExp(`\\b(?:python3?|py)\\b[^\\r\\n;]*(?:\\s-c\\b|${BASH_HD})`, 'i'), PY_WRITE],
  [new RegExp(`\\b(?:node|bun)\\b[^\\r\\n;]*(?:\\s-e\\b|${BASH_HD})`, 'i'), JS_WRITE],
  [/\bphp\b[^\r\n;]*\s-r\b/i, PHP_WRITE],
]

const ALLOW: ShellGuardVerdict = { allow: true }
const deny = (msg: string): ShellGuardVerdict => ({ allow: false, deny: msg })
const DENY_PS_WRITE = deny(
  'Use Edit (including replace_all for repeated matches) or Write instead of PowerShell file writers, here-strings, or inline patchers so diffs, exact-match checks, and checkpoints stay intact.',
)
const DENY_PS_READ = deny(
  'Use parallel Read, Glob, or Grep calls instead of PowerShell file-reading loops or multi-file Get-Content so you get line numbers and Edit read tracking without double-reads.',
)
const DENY_BASH_WRITE = deny(
  'Use Edit (including replace_all) or Write instead of Bash heredoc writers, sed -i, or inline script patchers so diffs, exact-match checks, and checkpoints stay intact.',
)
const DENY_BASH_READ = deny(
  'Use parallel Read calls (and Glob or Grep when available) instead of Bash file-reading loops, sed -n or cat|head slices, or multi-file cat so you get line numbers and Edit read tracking.',
)

const unquote = (s: string): string => s.trim().replace(/^(["'])([\s\S]*)\1$/, '$2').trim()
const unwrap = (s: string): string => s.trim().replace(/^@?\(([\s\S]*)\)$/, '$1').trim()
const isExemptFile = (s: string): boolean => {
  const u = unquote(s)
  return u.length > 0 && PS_EXEMPT_FILE.test(u)
}

function skipPsQuoted(src: string, start: number): number {
  const q = src[start]
  for (let i = start + 1; i < src.length; i += 1) {
    if (q === "'" && src[i] === "'") {
      if (src[i + 1] === "'") i += 1
      else return i
    } else if (q === '"' && src[i] === '`') {
      i += 1
    } else if (q === '"' && src[i] === '"') {
      return i
    }
  }
  return src.length - 1
}

function skipBashQuoted(src: string, start: number): number {
  const q = src[start]
  for (let i = start + 1; i < src.length; i += 1) {
    if (q === "'" && src[i] === "'") return i
    if (q === '"' && src[i] === '\\') {
      i += 1
    } else if (q === '"' && src[i] === '"') {
      return i
    }
  }
  return src.length - 1
}

function stripQuoted(src: string, bash: boolean): string {
  let out = ''
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i]
    if (bash && ch === '\\' && i + 1 < src.length) {
      out += '  '
      i += 1
      continue
    }
    if (ch === "'" || ch === '"') {
      const end = bash ? skipBashQuoted(src, i) : skipPsQuoted(src, i)
      out += `${ch}${ch}`
      i = end
      continue
    }
    if (ch === '#' && (i === 0 || /\s/.test(src[i - 1] ?? ''))) {
      const nl = src.indexOf('\n', i)
      if (nl === -1) break
      i = nl - 1
      continue
    }
    out += ch
  }
  return out
}

function isPsHeredocEnd(line: string, delim: string): boolean {
  return line.startsWith(delim) && (line.length === delim.length || /[\s;|>)}]/.test(line[delim.length] ?? ''))
}

function stripPsHeredocs(command: string): string {
  const lines = command.replace(/\r\n/g, '\n').split('\n')
  const lastEnd = { "'": -1, '"': -1 }
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const line = lines[i] ?? ''
    if (lastEnd["'"] === -1 && isPsHeredocEnd(line, "'@")) lastEnd["'"] = i
    if (lastEnd['"'] === -1 && isPsHeredocEnd(line, '"@')) lastEnd['"'] = i
    if (lastEnd["'"] !== -1 && lastEnd['"'] !== -1) break
  }
  const out: string[] = []
  let delim: string | null = null
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? ''
    if (delim !== null) {
      if (isPsHeredocEnd(line, delim)) {
        out.push('<HEREDOC>', line)
        delim = null
      }
      continue
    }
    const m = /@(['"])\s*$/.exec(line)
    const q = m?.[1] as "'" | '"' | undefined
    if (q && lastEnd[q] > i) {
      out.push(line.trimEnd())
      delim = `${q}@`
      continue
    }
    out.push(line)
  }
  return out.join('\n')
}

function stripBashHeredocs(command: string): string {
  let delim: string | null = null
  return command
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line) => {
      if (delim !== null) {
        if (line.trim() !== delim) return false
        delim = null
        return true
      }
      const unquotedLine = stripQuoted(line, true)
      const m = BASH_HD_DELIM.exec(unquotedLine)
      if (m) {
        const rawMatch = BASH_HD_DELIM.exec(line)
        delim = rawMatch?.[1] ?? rawMatch?.[3] ?? m[1] ?? m[3] ?? null
      }
      return true
    })
    .join('\n')
}

function findCloseParen(src: string, open: number): number {
  let depth = 0
  for (let i = open; i < src.length; i += 1) {
    const ch = src[i]
    if (ch === "'" || ch === '"') i = skipPsQuoted(src, i)
    else if (ch === '(') depth += 1
    else if (ch === ')' && --depth === 0) return i
  }
  return -1
}

function splitStatements(src: string, bash: boolean): string[] {
  const out: string[] = []
  let start = 0
  let depth = 0
  let kwDepth = 0
  const flush = (end: number): void => {
    const s = src.slice(start, end).trim()
    if (s) out.push(s)
  }
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i]
    if (bash && ch === '\\') { i += 1; continue }
    if (ch === "'" || ch === '"') { i = bash ? skipBashQuoted(src, i) : skipPsQuoted(src, i); continue }
    if (ch === '#' && (i === 0 || /\s/.test(src[i - 1] ?? ''))) {
      const nl = src.indexOf('\n', i)
      if (nl === -1) break
      i = nl - 1
      continue
    }
    if (ch === '(' || ch === '{') { depth += 1; continue }
    if ((ch === ')' || ch === '}') && depth > 0) { depth -= 1; continue }
    if (bash && depth === 0) {
      const rest = src.slice(i)
      const prevOk = i === 0 || /[\s;&|(\n]/.test(src[i - 1] ?? '')
      if (prevOk && /^(?:for|while|until)\b/.test(rest)) kwDepth += 1
      else if (prevOk && kwDepth > 0 && /^done\b/.test(rest)) kwDepth -= 1
    }
    if (depth !== 0 || kwDepth !== 0) continue
    const next = src[i + 1]
    if (ch === ';' || (ch === '&' && next === '&') || (ch === '|' && next === '|')) {
      flush(i)
      if (ch !== ';') i += 1
      start = i + 1
    } else if (
      ch === '\n' &&
      !/(?:[|,`\\]|&&|\|\|)$/.test(src.slice(start, i).trimEnd()) &&
      !/^(?:\{|\||&&|\|\|)/.test(src.slice(i + 1).trimStart())
    ) {
      flush(i)
      start = i + 1
    }
  }
  flush(src.length)
  return out
}

function tokenizePs(src: string): string[] {
  const tokens: string[] = []
  for (let i = 0; i < src.length; ) {
    while (i < src.length && /\s/.test(src[i] ?? '')) i += 1
    if (i >= src.length) break
    const ch = src[i]
    if (ch && ',|;)}'.includes(ch)) {
      tokens.push(ch)
      i += 1
    } else if (ch === "'" || ch === '"') {
      const end = skipPsQuoted(src, i) + 1
      tokens.push(src.slice(i, end))
      i = end
    } else if (ch === '(' || (ch === '@' && src[i + 1] === '(')) {
      const close = findCloseParen(src, ch === '@' ? i + 1 : i)
      const end = close === -1 ? src.length : close + 1
      tokens.push(src.slice(i, end))
      i = end
    } else {
      const start = i
      while (i < src.length && !/[\s,|;)}]/.test(src[i] ?? '')) i += 1
      tokens.push(src.slice(start, i))
    }
  }
  return tokens
}

function isExemptExpr(expr: string): boolean {
  const tokens = tokenizePs(unwrap(expr))
  if (tokens.includes(',')) {
    const groups: string[][] = [[]]
    for (const tok of tokens) {
      if (tok === ',') groups.push([])
      else if (!tok.startsWith('-')) groups.at(-1)?.push(tok)
    }
    return groups.every((g) => {
      const last = g.at(-1)
      return last !== undefined && isExemptFile(last)
    })
  }
  const paths = tokens
    .filter((t) => !t.startsWith('-') && !t.startsWith('$'))
    .map(unquote)
    .filter((u) => /[./\\*]/.test(u))
  return paths.length > 0 && paths.every(isExemptFile)
}

function extractLoopSource(stmt: string): string | null {
  const fe = /\bforeach\s*\(/i.exec(stmt)
  if (fe) {
    const open = fe.index + fe[0].length - 1
    const close = findCloseParen(stmt, open)
    const inner = close !== -1 ? stmt.slice(open + 1, close).trim() : ''
    return /^\$\w+\s+in\s+([\s\S]+)$/i.exec(inner)?.[1]?.trim() ?? null
  }
  const m = /\.ForEach\s*\(|\|\s*(?:ForEach-Object\b|%)/i.exec(stmt)
  return m ? stmt.slice(0, m.index).trim() : null
}

function collectGcPaths(rest: string): string[] {
  const tokens = tokenizePs(rest)
  const paths: string[] = []
  let needNext = false
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i]
    if (!tok || '|;)}'.includes(tok)) break
    if (tok === ',') { needNext = true; continue }
    if (tok.startsWith('-')) {
      needNext = false
      const pf = /^-(?:Path|LiteralPath)(?::([\s\S]*))?$/i.exec(tok)
      if (pf?.[1]) paths.push(...tokenizePs(unwrap(pf[1])).filter((t) => t !== ','))
      else if (!pf && PS_VAL_FLAG.test(tok)) i += 1
      continue
    }
    if (paths.length > 0 && !needNext) break
    needNext = false
    if (tok.startsWith('@(') && tok.endsWith(')')) {
      paths.push(...tokenizePs(tok.slice(2, -1)).filter((t) => t !== ','))
    } else {
      paths.push(tok)
    }
  }
  return paths
}

function writesStagedHeredocVar(codeStmt: string, stagedVars: ReadonlySet<string>): boolean {
  if (stagedVars.size === 0) return false
  for (const v of stagedVars) {
    const esc = v.replace('$', '\\$')
    const pipeOrRedir = new RegExp(`${esc}\\s*(?:${PS_PIPE_OUT}|${PS_REDIR})`, 'i')
    const argWrite = new RegExp(`(?:\\b(?:Set-Content|Out-File|Add-Content|Tee-Object)\\b|${SC_AC})[^\\r\\n;]*${esc}\\b`, 'i')
    if (pipeOrRedir.test(codeStmt) || argWrite.test(codeStmt)) return true
  }
  return false
}

function isNewItemSourceWrite(stmt: string): boolean {
  if (!PS_NEW_ITEM.test(stmt)) return false
  const explicit = PS_NEW_ITEM_PATH.exec(stmt)?.[1]
  if (explicit) return SOURCE_EXT.test(unquote(explicit))
  const rest = stmt.replace(/^[\s\S]*?\b(?:New-Item|ni)\b/i, '')
  const tokens = tokenizePs(rest)
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i] ?? ''
    if (tok.startsWith('-')) {
      if (/^-(?:Value|ItemType|Type|Name)$/i.test(tok)) {
        if (/^-Name$/i.test(tok) && SOURCE_EXT.test(unquote(tokens[i + 1] ?? ''))) return true
        i += 1
      }
      continue
    }
    if (SOURCE_EXT.test(unquote(tok))) return true
  }
  return false
}

function isExemptPipeTransfer(stmt: string): boolean {
  const parts = stmt.split('|')
  if (parts.length !== 2) return false
  const srcMatch = /\b(?:Get-Content|gc)\b([\s\S]*)$/i.exec(parts[0] ?? '')
  const dstMatch = /(?:Set-Content|Out-File|Add-Content|sc|ac)\s+([\s\S]*)$/i.exec(parts[1] ?? '')
  if (!srcMatch?.[1] || !dstMatch?.[1]) return false
  const srcPaths = collectGcPaths(srcMatch[1])
  const dstPaths = collectGcPaths(dstMatch[1])
  return (
    srcPaths.length > 0 &&
    dstPaths.length > 0 &&
    srcPaths.every(isExemptFile) &&
    dstPaths.every(isExemptFile)
  )
}

function referencesAnyVar(stmt: string, vars: ReadonlySet<string>): boolean {
  for (const v of vars) {
    const esc = v.replace('$', '\\$')
    if (new RegExp(`${esc}\\b`, 'i').test(stmt)) return true
  }
  return false
}

function stripPsComments(src: string): string {
  let out = ''
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i]
    if (ch === "'" || ch === '"') {
      const end = skipPsQuoted(src, i)
      out += src.slice(i, end + 1)
      i = end
      continue
    }
    if (ch === '#' && (i === 0 || /\s/.test(src[i - 1] ?? ''))) {
      const nl = src.indexOf('\n', i)
      if (nl === -1) break
      i = nl - 1
      continue
    }
    out += ch
  }
  return out
}

function evaluatePowerShell(command: string): ShellGuardVerdict {
  const h = stripPsHeredocs(command)
  const stagedVars = new Set<string>()
  const bomVars = new Set<string>()
  const credVars = new Set<string>()
  for (const stmt of splitStatements(h, false)) {
    const noComments = stripPsComments(stmt)
    const code = stripQuoted(noComments, false)
    const assign = PS_HEREDOC_ASSIGN.exec(noComments)
    if (assign?.[1]) stagedVars.add(assign[1].toLowerCase())
    const varAssign = /^\s*(\$\w+)\s*=/.exec(code)?.[1]?.toLowerCase()
    if (varAssign && PS_CRLF_BOM.test(noComments)) bomVars.add(varAssign)
    if (varAssign && PS_CREDENTIAL.test(code)) credVars.add(varAssign)
    if (REMOTE_EXEC.test(code)) continue
    const hasInlineWriter = INLINE_WRITERS.some(([lang, write]) => lang.test(code) && write.test(noComments))
    if (hasInlineWriter || BASH_SED_PERL.test(code)) return DENY_PS_WRITE
    if (!PS_NON_UTF8.test(noComments)) {
      const isBomOp = PS_CRLF_BOM.test(noComments) || referencesAnyVar(code, bomVars)
      const isCredOp = PS_CREDENTIAL.test(code) || referencesAnyVar(code, credVars)
      const isPatch =
        (PS_PIPE_PATCH.test(code) && !isExemptPipeTransfer(noComments)) ||
        (/\b(?:Get-Content|gc)\b|\[(?:System\.)?IO\.File\]::ReadAll(?:Text|Lines)?\b/i.test(code) &&
          /\.Replace\s*\(|\s-c?replace\b/i.test(code) &&
          !isBomOp)
      const isWrite =
        (PS_DOTNET_WRITE.test(code) && !isBomOp && !isCredOp) ||
        PS_HEREDOC_DIRECT.test(noComments) ||
        writesStagedHeredocVar(code, stagedVars) ||
        (PS_CMDLET_WRITE.test(code) && !PS_STDOUT_PIPE.test(code) && (isPatch || PS_CMDLET_SRC.test(noComments))) ||
        isNewItemSourceWrite(noComments)
      if (isWrite) return DENY_PS_WRITE
    }
    if (PS_READ_EXEMPT.test(noComments)) continue
    if (PS_LOOP_READ.test(code)) {
      const src = extractLoopSource(noComments)
      if (!src || !isExemptExpr(src)) return DENY_PS_READ
    }
    const gci = PS_GCI_PIPE_GC.exec(noComments)
    if (gci?.[1] && !isExemptExpr(gci[1])) return DENY_PS_READ
    for (const m of noComments.matchAll(/(?:^|[;&|(\r\n]\s*)(?:Get-Content|gc|cat|type)\b/gi)) {
      const after = noComments.slice(m.index + m[0].length)
      if (/^\s*=/.test(after)) continue
      const paths = collectGcPaths(after)
      if (paths.length >= 2 && paths.some((p) => !isExemptFile(p))) return DENY_PS_READ
      if (paths.length === 1) {
        const s = unquote(paths[0] ?? '')
        if (s.includes('*') && !isExemptFile(s) && SOURCE_EXT.test(s)) return DENY_PS_READ
      }
    }
  }
  return ALLOW
}

function hasBashReadLoop(h: string): boolean {
  for (const m of h.matchAll(BASH_FOR_LOOP)) {
    const full = m[0]
    const body = m[1]
    if (body && BASH_LOOP_READER.test(body) && !BASH_LOOP_EXEMPT.test(full)) return true
  }
  return false
}

function evaluateBash(command: string): ShellGuardVerdict {
  const h = stripBashHeredocs(command)
  for (const stmt of splitStatements(h, true)) {
    const code = stripQuoted(stmt, true)
    if (REMOTE_EXEC.test(code)) continue
    const hasInlineWriter = INLINE_WRITERS.some(
      ([lang, write]) => lang.test(code) && write.test(BASH_HD_TEST.test(code) ? command : stmt),
    )
    const isWrite = BASH_HD_WRITE.test(code) || BASH_SED_PERL.test(code) || hasInlineWriter
    if (isWrite) return DENY_BASH_WRITE
    if (
      hasBashReadLoop(code) ||
      BASH_MULTI_CAT.test(stmt) ||
      (BASH_SED_READ.test(stmt) && !PS_EXEMPT_FILE.test(stmt)) ||
      (BASH_CAT_SLICE.test(stmt) && !PS_EXEMPT_FILE.test(stmt))
    ) {
      return DENY_BASH_READ
    }
  }
  return ALLOW
}

export function evaluateShellCommand(tool: GuardedShellTool, command: string): ShellGuardVerdict {
  return tool === 'PowerShell' ? evaluatePowerShell(command) : evaluateBash(command)
}
