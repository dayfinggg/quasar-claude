export type GuardedShellTool = 'PowerShell' | 'Bash'

export type ShellGuardVerdict =
  | { readonly allow: true }
  | { readonly allow: false; readonly deny: string }

const EXT =
  'ts|tsx|js|jsx|mjs|cjs|mts|cts|py|go|rs|java|kt|cs|rb|php|phtml|md|mdx|json|ya?ml|toml|sql|html|css|scss|less|ps1|sh|bash|zsh|c|cpp|h|hpp|vue|svelte|xml|svg|ini|cfg|conf|tpl|twig|prisma|graphql|proto|tf|bat|cmd|txt'
const NAMED_SRC =
  '(?:Makefile|Dockerfile|Containerfile|Jenkinsfile|Vagrantfile|Procfile|Gemfile|Rakefile|Brewfile|Justfile|\\.(?:gitignore|gitattributes|dockerignore|editorconfig|npmrc|yarnrc|bashrc|zshrc|profile|htaccess))'
const SOURCE_FILE = new RegExp(`(?:\\.(?:${EXT})|(?:^|[\\\\/])${NAMED_SRC})(?=$|[\\s'"])`, 'i')
const SC_AC =
  '(?:^|[;&|\\r\\n]\\s*)(?:sc|ac)\\s+(?!\\.exe\\b|(?:query|queryex|config|stop|start|delete|qc|create|description|failure|sdshow|interrogate|pause|continue)\\b)'
const PS_PIPE_OUT = '\\|\\s*(?:Set-Content|Out-File|Add-Content|sc|ac|Tee-Object)\\b'
const PS_REDIR = '(?<!2)>{1,2}\\s*(?!&|\\$null\\b|\\/dev\\/null\\b|NUL\\b)\\S'
const BASH_HD = `(?<!<)<<(?!<)-?\\s*(?:\\\\?[\\w-]+|'[\\w-]*'|"[\\w-]*")`
const BASH_TARGET = '(?<!2)>{1,2}\\s*(?!&|\\/dev\\/null\\b)\\S+'
const BASH_TEE = '(?:sudo\\s+)?tee\\s+(?:-[a-zA-Z]+\\s+|--\\s+)*(?!\\/dev\\/null\\b)\\S+'
const BASH_SRC_TOK = `['"]?(?:[^\\s|;&'"<>]+\\.(?:${EXT})|(?:[^\\s|;&'"<>]*[\\\\/])?${NAMED_SRC})['"]?`
const CMD_POS =
  '(?:^|[;&|{(\\r\\n]\\s*|\\b(?:then|else|do|xargs|-exec)\\s+)(?:(?:sudo|command)\\s+(?:-[a-zA-Z]+\\s+)*|(?:env\\s+)?(?:[A-Za-z_]\\w*=\\S*\\s+)+)*'

const REMOTE_EXEC =
  /(?:^|[;&|\r\n]\s*)(?:sudo\s+(?:-[a-zA-Z]+\s+)*)?(?:timeout\s+(?:-[a-zA-Z]+\s+\S+\s+)*\S+\s+)?(?:cmd(?:\.exe)?\s+\/c\s+['"]?)?(?:\$null\s*\|\s*)?(?:ssh|scp|docker\s+(?:exec|run|compose\s+exec)|podman\s+exec|kubectl\s+exec|wsl(?:\.exe)?|vagrant\s+ssh|adb\s+shell)\b/i
const SHELL_DASH_C =
  /(?:^|[;&|(\r\n]\s*|&\s*)(?:["'][^"']*[\\/](?:bash|sh|zsh|dash|git-bash)(?:\.exe)?["']|(?:[^\s'"]*[\\/])?(?:bash|sh|zsh|dash|git-bash)(?:\.exe)?)\s+(?:-[a-zA-Z]*c\b|--command\b)\s+/i
const PS_NON_UTF8_CODE =
  /(?:-AsByteStream\b|\[(?:System\.)?Text\.Encoding\]::(?:ASCII|Unicode|BigEndianUnicode|UTF32|UTF7|Default|Latin1)\b|\bGetEncoding\s*\()/i
const PS_CRLF_BOM_CODE =
  /UTF8Encoding(?:\s*\(\s*\$false\s*\)|\s+\$false\b)|\[(?:System\.)?Text\.Encoding\]::UTF8\.GetPreamble/i
const PS_CRLF_BOM_OP = /(?:Contains|Replace)\s*\(\s*['"]`r(?:`n)?['"]|-c?replace\s+['"]\\r\\n['"]/i
const PS_CREDENTIAL = /\b(?:Get-StoredCredential|GetNetworkCredential|CredEnumerate)\b/i
const PS_DOTNET_WRITE =
  /\[(?:System\.)?IO\.File\]::(?:WriteAllText|WriteAllLines|AppendAllText|AppendAllLines|CreateText|OpenWrite)\b|\[(?:System\.)?IO\.StreamWriter\]|New-Object\s+(?:System\.)?IO\.StreamWriter\b/i
const PS_HEREDOC_DIRECT = new RegExp(`@(['"])\\n<HEREDOC>\\n\\1@\\s*(?:${PS_PIPE_OUT}|${PS_REDIR})`, 'i')
const PS_HEREDOC_ASSIGN = /^\s*(\$\w+)\s*=\s*@(['"])\n<HEREDOC>\n\2@/i
const PS_CMDLET_WRITE = new RegExp(`\\b(?:Set-Content|Out-File|Add-Content)\\b|${SC_AC}`, 'i')
const PS_CMDLET_SRC = new RegExp(
  `(?:\\b(?:Set-Content|Out-File|Add-Content)\\b|${SC_AC})(?:[^\\r\\n;|&]|&(?!&))*(?:\\.(?:${EXT})\\b|(?:^|[\\s\\\\/])${NAMED_SRC}\\b)`,
  'i',
)
const PS_STDOUT_PIPE =
  /\b(?:Invoke-WebRequest|Invoke-RestMethod|iwr|irm|curl(?:\.exe)?|wget|ssh|git|gh|claude|agy|python3?|py|node|bun|npm|pnpm|yarn|pytest|dotnet|cargo|go|tsc|eslint|rg|pg_dump|mysqldump|reg|docker|Get-Process|Get-Service|Get-NetTCPConnection|Get-CimInstance|Select-String|Measure-Object|Format-Table|ConvertTo-Json|Out-String)\b(?:[^\r\n;&]|&(?!&))*\|\s*(?:Out-File|Set-Content|Add-Content|sc|ac)\b/i
const PS_PIPE_PATCH =
  /\b(?:Get-Content|gc)\b(?:[^\r\n;|&]|&(?!&))*\|\s*(?:Set-Content|Out-File|Add-Content|sc|ac)\b/i
const PS_READ_EXEMPT =
  /(?:Contains|Replace)\s*\(\s*['"]`r|\b(?:CRLF|BOM)\b|\[(?:System\.)?Text\.Encoding\]|ReadAllBytes|FromBase64String|ConvertFrom-Json|Import-Csv|Import-Clixml|\.Substring\(\s*0\s*,\s*\d{1,4}\s*\)|\|\s*(?:ssh|Measure-Object)\b/i
const PS_EXEMPT_FILE = /(?:^|[\\/])\.env(?:\.[\w-]+)?$|\.(?:log|jsonl|out|err)$/i
const PS_LOOP_READ =
  /(?:\bforeach\s*\((?:[^()]|\([^()]*\))+\)|ForEach-Object(?:\s+-Process)?|\|\s*%|\.ForEach\s*\()\s*\{(?:\s*(?:cat|type)\s+(?!=)|[^}]*(?:\b(?:Get-Content|gc)\b|[;{|(\r\n]\s*(?:cat|type)\s+(?!=)|\[(?:System\.)?IO\.File\]::Read(?:AllText|AllLines|Lines)\b))/is
const PS_GCI_PIPE_GC = /(\b(?:Get-ChildItem|gci)\b(?:[^\r\n;|&]|&(?!&))*)\|\s*(?:Get-Content|gc)\b/i
const PS_VAL_FLAG =
  /^-(?:ReadCount|TotalCount|Head|First|Tail|Last|Encoding|Delimiter|Filter|Include|Exclude|Stream|Credential|ErrorAction|WarningAction|InformationAction|ErrorVariable|WarningVariable|OutVariable|OutBuffer|PipelineVariable|ea|wa|ev|wv|ov|ob|pv)$/i
const PS_NEW_ITEM = /\b(?:New-Item|ni)\b[^\r\n;]*-Value\b/i
const PS_NEW_ITEM_PATH = /-(?:Path|LiteralPath)\s+(['"]?[^\s;|&'"]+['"]?)/i

const BASH_HD_TEST = new RegExp(BASH_HD)
const BASH_HD_WRITE = new RegExp(
  `(?:\\bcat\\b[^\\r\\n|&;]*${BASH_HD}[^\\r\\n]*(?:${BASH_TARGET}|\\|\\s*${BASH_TEE})|\\bcat\\s+${BASH_TARGET}[^\\r\\n]*${BASH_HD}|\\b${BASH_TEE}[^\\r\\n]*${BASH_HD}|(?:^|[;&|\\r\\n]\\s*)${BASH_TARGET}[^\\r\\n]*${BASH_HD})`,
  'i',
)
const BASH_SED_PERL = new RegExp(
  `${CMD_POS}(?:g?sed\\b[^\\r\\n|;&]*\\s-(?:[a-zA-Z]*i[a-zA-Z]*\\b|-in-place\\b)|perl\\b[^\\r\\n|;&]*\\s-(?:[a-zA-Z]*i[a-zA-Z]*\\b|p[a-zA-Z]*i)|g?awk\\b[^\\r\\n|;&]*\\s-i\\s+inplace\\b)`,
  'i',
)
const BASH_FOR_LOOP =
  /\bfor\s+\w+\s+in\s+(?!\$\(seq\b|\{?\d+\.\.\d+)[^\r\n;]{1,250};?\s*do\b([\s\S]{1,420}?)\bdone\b/gi
const BASH_WHILE_LOOP =
  /\bwhile\b[^\r\n;]{1,200}\bread\b[^\r\n;]{0,120};?\s*do\b([\s\S]{1,420}?)\bdone\b/gi
const BASH_FIND_EXEC_READ = /\bfind\b[^\r\n|;&]*-exec\s+(?:cat|head|tail|nl|sed\s+-n)\b/i
const BASH_LOOP_READER =
  /(?:^|(?<!\|)\|\||[;&{(\r\n]|\b(?:then|else)\s)\s*(?:cat|head|tail|nl|sed\s+-n)\b/i
const BASH_LOOP_EXEMPT =
  /\bsleep\s+[\d.]|\.env(?:\.\w+)?\b|\.log\b|\.jsonl\b|\bwc\s+-[lwc]|\/proc\/|\/sys\/|\bssh\b|\bdocker\b|\bcurl\b|\bgh\s+api\b|\bpdftotext\b|\bgrep\s+-q\b/i
const BASH_AGGREGATOR_PIPE =
  /\|\s*(?:wc|sort|uniq|sha(?:1|256|512)sum|md5sum|cksum|base64|tr|grep|egrep|fgrep|rg|jq|yq|awk|python3?|node|ssh|xargs)\b/i
const BASH_LOOP_HARMLESS_READ =
  /\b(?:(?:cat|head|tail|nl)\b[^|;&\r\n]*\|\s*(?:timeout\s+\S+\s+)?(?:wc|sort|uniq|sha(?:1|256|512)sum|md5sum|grep|egrep|fgrep|rg|jq|yq|awk|python3?|node|ssh|bash|sh|xargs)|(?:head|tail)\s+-(?:n\s*)?(?:[12]?\d|30)(?!\d)[^|;&\r\n]*)/gi
const BASH_READ_FLAGS = '(?:--\\s+|-[a-zA-Z]+\\d*\\s+(?:\\+?\\d+\\s+)?|[-+]\\d+\\s+)*'
const BASH_MULTI_READ = new RegExp(
  `(?:^|[;&|\\r\\n]\\s*)(?:cat|head|tail|nl)\\s+${BASH_READ_FLAGS}(?:${BASH_SRC_TOK}\\s+)+${BASH_SRC_TOK}(\\s*(?:$|2>&1|[;&|\\r\\n].*))`,
  'i',
)
const BASH_LONE_READ = new RegExp(
  `^(?:(?:cat|head|tail|nl)\\s+${BASH_READ_FLAGS}|sed\\s+-n\\s+\\S+\\s+)(${BASH_SRC_TOK})(?:\\s+2>\\S+)?$`,
  'i',
)
const BASH_SED_READ = new RegExp(
  `(?:^|[;&\\r\\n]\\s*)sed\\s+(?:-[a-zA-Z]*n[a-zA-Z]*\\s+|-(?:e|E|r)\\s+)*['"]?(\\d+)(?:,(\\d+|\\$))?p['"]?\\s+(${BASH_SRC_TOK})([\\s\\S]*)$`,
  'i',
)
const BASH_CAT_SLICE = new RegExp(
  `(?:^|[;&\\r\\n]\\s*)cat\\s+(?:(?:--\\s+)|(?:-[a-zA-Z]+\\s+))*(${BASH_SRC_TOK})\\s*\\|\\s*(head|tail|nl)\\b([^\\r\\n;|&]*)([\\s\\S]*)$`,
  'i',
)
const BASH_TEE_SRC = new RegExp(
  `\\|\\s*(?:sudo\\s+)?tee\\s+(?:-[a-zA-Z]+\\s+|--\\s+)*(${BASH_SRC_TOK})`,
  'i',
)

const CHECK_RUNNER =
  '(?:(?:npx|bunx|pnpx|(?:npm|pnpm|yarn|bun)\\s+(?:exec|dlx|x))\\s+(?:-\\S+(?:\\s+[^-\\s]\\S*)?\\s+)*|(?:uv|poetry|pipenv|bundle)\\s+(?:run|exec)\\s+|(?:[^\\s|;&]*/)?python[\\d.]*\\s+-m\\s+|[^\\s|;&]*/)?'
const CHECK_TOOL =
  '(?:vitest|jest|mocha|ava|pytest|tox|mypy|pyright|ruff|phpunit|rspec|tsc|vue-tsc|tsgo|eslint|oxlint|stylelint|biome|prettier|playwright\\s+test|cargo\\s+(?:test|nextest|build|check|clippy)|go\\s+(?:test|build|vet)|dotnet\\s+(?:test|build)|node\\s+(?:-\\S+\\s+)*--test|make|gradlew?|mvn|(?:claude|agy)\\s+plugin\\s+(?:test|validate)|(?:turbo|nx)\\s+(?:run\\s+)?\\S+|(?:npm|pnpm|yarn|bun|composer)\\s+(?:-\\S+(?:\\s+[^-\\s]\\S*)?\\s+)*(?:run\\s+)?(?:test|build|lint|check|type-?check)[\\w:.-]*)'
const PIPE_STAGE_ARGS = '(?:[<>]&|&>|[^|;&\\n])*'
const CHECK_PIPELINE = new RegExp(
  `^(?:(?:[A-Za-z_]\\w*=\\S*|env|time|nice|timeout(?:\\s+-\\S+)*\\s+\\S+)\\s+)*${CHECK_RUNNER}${CHECK_TOOL}(?=\\s|$)${PIPE_STAGE_ARGS}(?:\\|&?\\s*(?:tail|cat|tee|sort|uniq|wc|cut|tr|[ef]?grep|rg)(?=\\s|$)${PIPE_STAGE_ARGS})+$`,
)
const GREP_STAGE = /\|&?\s*(?:[ef]?grep|rg)\s/
const GREP_EARLY_EXIT =
  /\|&?\s*(?:[ef]?grep|rg)\b[^|]*\s(?:-[a-zA-Z]*[qml]|--(?:quiet|max-count|files-with-matches))/

const PY_OPEN_WRITE = /\bopen\s*\([^)\r\n,]+,\s*(?:mode\s*=\s*)?['"](?:[wax](?!b)|r\+)/
const PY_TEXT_WRITE = /\.write_text\s*\(/
const PY_BYTES_WRITE = /\.write_bytes\s*\(/
const JS_WRITE = /\b(?:writeFileSync|writeFile|appendFileSync)\b|\bBun\.write\b/
const PHP_WRITE = /\bfile_put_contents\s*\(|\bfopen\s*\([^)\r\n,]+,\s*['"](?:[waxc]|r\+)/
const PY_LANG = new RegExp(
  `\\b(?:python3?|py)\\b(?:[^\\r\\n;]*\\s-c\\b|(?:\\s+(?:-[a-zA-Z]+|-))*\\s*${BASH_HD})`,
  'i',
)
const JS_LANG = new RegExp(
  `\\b(?:node|bun)\\b(?:[^\\r\\n;]*\\s-(?:e|p)\\b|[^\\r\\n;]*\\s--(?:eval|print)\\b|(?:\\s+(?:-[a-zA-Z0-9-]+|-))*\\s*${BASH_HD})`,
  'i',
)
const PHP_LANG = new RegExp(
  `\\bphp\\b(?:[^\\r\\n;]*\\s-r\\b|(?:\\s+(?:-[a-zA-Z]+|-))*\\s*${BASH_HD})`,
  'i',
)

const MAX_SHORT_PEEK_LINES = 30
const ALLOW: ShellGuardVerdict = { allow: true }
const deny = (msg: string): ShellGuardVerdict => ({ allow: false, deny: msg })
const DENY_PS_WRITE = deny(
  'Use Edit (including replace_all for repeated matches) or Write instead of PowerShell file writers, here-strings, or inline patchers so diffs, exact-match checks, and checkpoints stay intact.',
)
const DENY_PS_READ = deny(
  'Use parallel Read, Glob, or Grep calls instead of PowerShell file-reading loops or several files printed by one command so you get line numbers and Edit read tracking without double-reads.',
)
const DENY_BASH_WRITE = deny(
  'Use Edit (including replace_all) or Write instead of Bash heredoc writers, sed -i, or inline script patchers so diffs, exact-match checks, and checkpoints stay intact.',
)
const DENY_BASH_READ = deny(
  'Use parallel Read calls (and Glob or Grep when available) instead of Bash file-reading loops, large sed -n or cat|head dumps (> 30 lines), or several files printed by one command so you get line numbers and Edit read tracking.',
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

function blankQuoted(src: string): string {
  let out = ''
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i] ?? ''
    out += ch
    if (ch !== "'" && ch !== '"') continue
    const end = skipPsQuoted(src, i)
    if (end > i) out += `${' '.repeat(end - i - 1)}${ch}`
    i = Math.max(i, end)
  }
  return out
}

function stripComments(src: string, bash: boolean): string {
  let out = ''
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i]
    if (bash && ch === '\\' && i + 1 < src.length) {
      out += src.slice(i, i + 2)
      i += 1
      continue
    }
    if (ch === "'" || ch === '"') {
      const end = bash ? skipBashQuoted(src, i) : skipPsQuoted(src, i)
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

function stripPythonComments(src: string): string {
  return src
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line) => !/^\s*#/.test(line))
    .join('\n')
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

function findBashHeredocDelims(line: string): string[] {
  const delims: string[] = []
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (ch === '\\' && i + 1 < line.length) {
      i += 1
      continue
    }
    if (ch === "'" || ch === '"') {
      i = skipBashQuoted(line, i)
      continue
    }
    if (ch === '#' && (i === 0 || /\s/.test(line[i - 1] ?? ''))) break
    if (ch === '<' && line[i + 1] === '<' && line[i + 2] !== '<' && line[i - 1] !== '<') {
      let j = i + 2
      if (line[j] === '-') j += 1
      while (j < line.length && /[ \t]/.test(line[j] ?? '')) j += 1
      if (j >= line.length) break
      let delim = ''
      const q = line[j]
      if (q === "'" || q === '"') {
        const close = line.indexOf(q, j + 1)
        if (close > j + 1) {
          delim = line.slice(j + 1, close)
          i = close
        }
      } else {
        if (q === '\\') j += 1
        const start = j
        while (j < line.length && /[\w-]/.test(line[j] ?? '')) j += 1
        delim = line.slice(start, j)
        i = j - 1
      }
      if (/^[A-Za-z_][\w-]*$/.test(delim)) delims.push(delim)
    }
  }
  return delims
}

function stripBashHeredocs(command: string): string {
  const pending: string[] = []
  return command
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line) => {
      if (pending.length > 0) {
        if (line.trim() === pending[0]) pending.shift()
        return false
      }
      const found = findBashHeredocDelims(line)
      if (found.length > 0) pending.push(...found)
      return true
    })
    .join('\n')
}

function findClose(src: string, open: number): number {
  const opener = src[open]
  const closer = opener === '{' ? '}' : ')'
  let depth = 0
  for (let i = open; i < src.length; i += 1) {
    const ch = src[i]
    if (ch === "'" || ch === '"') i = skipPsQuoted(src, i)
    else if (ch === opener) depth += 1
    else if (ch === closer && --depth === 0) return i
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
      const close = findClose(src, ch === '@' ? i + 1 : i)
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

function unwrapShellDashC(stmt: string, bash: boolean): string | null {
  const m = SHELL_DASH_C.exec(stmt)
  if (!m) return null
  const idx = m.index + m[0].length
  const q = stmt[idx]
  if (q !== '"' && q !== "'") return null
  const end = bash ? skipBashQuoted(stmt, idx) : skipPsQuoted(stmt, idx)
  if (end <= idx) return null
  const inner = stmt.slice(idx + 1, end)
  return q === '"' ? inner.replace(/\\(["\\$`])/g, '$1').replace(/`(["`])/g, '$1') : inner
}

function hasInlineWriter(code: string, payload: string): boolean {
  if (PY_LANG.test(code)) {
    const pyBody = stripPythonComments(payload)
    if (PY_OPEN_WRITE.test(pyBody) || PY_TEXT_WRITE.test(pyBody)) return true
    if (PY_BYTES_WRITE.test(pyBody) && SOURCE_FILE.test(pyBody)) return true
  }
  if (JS_LANG.test(code) && JS_WRITE.test(payload)) return true
  if (PHP_LANG.test(code) && PHP_WRITE.test(payload)) return true
  return false
}

function isNonUtf8PsOp(noComments: string, code: string): boolean {
  if (PS_NON_UTF8_CODE.test(code)) return true
  const tokens = tokenizePs(noComments)
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i] ?? ''
    const inline = /^-Encoding:(.+)$/i.exec(tok)
    const val = inline ? inline[1] : /^-Encoding$/i.test(tok) ? tokens[i + 1] : undefined
    if (val && !/^utf-?8(?:NoBOM|BOM)?$/i.test(unquote(val))) return true
  }
  return false
}

function isExemptExpr(expr: string): boolean {
  const tokens = tokenizePs(unwrap(expr))
  const filterAt = tokens.findIndex((t) => /^-(?:Filter|Include)$/i.test(t))
  if (filterAt !== -1 && isExemptFile(tokens[filterAt + 1] ?? '')) return true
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
    const close = findClose(stmt, open)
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

function isCmdletSourceWrite(noComments: string): boolean {
  const m = new RegExp(`(?:\\b(?:Set-Content|Out-File|Add-Content)\\b|${SC_AC})([\\s\\S]*)$`, 'i').exec(noComments)
  if (!m?.[1]) return false
  const tokens = tokenizePs(m[1])
  const targets: string[] = []
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i] ?? ''
    if ('|;)}'.includes(tok)) break
    if (tok.startsWith('-')) {
      const pf = /^-(?:Path|LiteralPath|FilePath)(?::([\s\S]*))?$/i.exec(tok)
      if (pf) {
        const val = pf[1] ?? tokens[i + 1]
        if (val) targets.push(val)
        if (!pf[1]) i += 1
      } else if (/^-(?:Value|InputObject|Encoding|Width|Stream|ErrorAction|ea)$/i.test(tok)) {
        i += 1
      }
      continue
    }
    if (targets.length === 0) targets.push(tok)
  }
  if (targets.length > 0) {
    return targets.some((t) => !isExemptFile(t) && SOURCE_FILE.test(unquote(t)))
  }
  return PS_CMDLET_SRC.test(noComments)
}

function writesStagedHeredocVar(codeStmt: string, stagedVars: ReadonlySet<string>): boolean {
  if (stagedVars.size === 0 || PS_STDOUT_PIPE.test(codeStmt)) return false
  for (const v of stagedVars) {
    const esc = v.replace('$', '\\$')
    const pipeOrRedir = new RegExp(`${esc}\\s*(?:${PS_PIPE_OUT}|${PS_REDIR})`, 'i')
    const argWrite = new RegExp(
      `(?:\\b(?:Set-Content|Out-File|Add-Content|Tee-Object)\\b|${SC_AC})[^\\r\\n;|&]*${esc}\\b`,
      'i',
    )
    if (pipeOrRedir.test(codeStmt) || argWrite.test(codeStmt)) return true
  }
  return false
}

function isNewItemSourceWrite(stmt: string): boolean {
  if (!PS_NEW_ITEM.test(stmt)) return false
  const explicit = PS_NEW_ITEM_PATH.exec(stmt)?.[1]
  if (explicit) return SOURCE_FILE.test(unquote(explicit))
  const rest = stmt.replace(/^[\s\S]*?\b(?:New-Item|ni)\b/i, '')
  const tokens = tokenizePs(rest)
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i] ?? ''
    if (tok.startsWith('-')) {
      if (/^-(?:Value|ItemType|Type|Name)$/i.test(tok)) {
        if (/^-Name$/i.test(tok) && SOURCE_FILE.test(unquote(tokens[i + 1] ?? ''))) return true
        i += 1
      }
      continue
    }
    if (SOURCE_FILE.test(unquote(tok))) return true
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

function evaluatePowerShell(command: string): ShellGuardVerdict {
  const h = stripPsHeredocs(command)
  const stagedVars = new Set<string>()
  const bomVars = new Set<string>()
  const credVars = new Set<string>()
  const printed = new Set<string>()
  for (const stmt of splitStatements(h, false)) {
    const noComments = stripComments(stmt, false)
    const code = stripQuoted(noComments, false)
    const assign = PS_HEREDOC_ASSIGN.exec(noComments)
    if (assign?.[1]) stagedVars.add(assign[1].toLowerCase())
    const varAssign = /^\s*(\$\w+)\s*=/.exec(code)?.[1]?.toLowerCase()
    if (varAssign && (PS_CRLF_BOM_CODE.test(code) || PS_CRLF_BOM_OP.test(noComments))) bomVars.add(varAssign)
    if (varAssign && PS_CREDENTIAL.test(code)) credVars.add(varAssign)
    if (REMOTE_EXEC.test(code)) continue
    const innerBash = unwrapShellDashC(noComments, false)
    if (innerBash !== null) {
      const innerVerdict = evaluateBash(innerBash, 1)
      if (!innerVerdict.allow) return innerVerdict
    }
    if (hasInlineWriter(code, noComments) || BASH_SED_PERL.test(code)) return DENY_PS_WRITE
    if (!isNonUtf8PsOp(noComments, code)) {
      const isBomOp = PS_CRLF_BOM_CODE.test(code) || PS_CRLF_BOM_OP.test(noComments) || referencesAnyVar(code, bomVars)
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
        (PS_CMDLET_WRITE.test(code) && !PS_STDOUT_PIPE.test(code) && (isPatch || isCmdletSourceWrite(noComments))) ||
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
    for (const m of blankQuoted(noComments).matchAll(/(?:^|[;&|(\r\n]\s*)(?:Get-Content|gc|cat|type)\b/gi)) {
      const after = noComments.slice(m.index + m[0].length)
      if (/^\s*=/.test(after)) continue
      const paths = collectGcPaths(after)
      if (paths.length >= 2 && paths.some((p) => !isExemptFile(p))) return DENY_PS_READ
      if (paths.length === 1) {
        const s = unquote(paths[0] ?? '')
        if (isExemptFile(s) || !SOURCE_FILE.test(s)) continue
        const limit = /-(?:TotalCount|Head|First|Tail|Last)[\s:]+(\d+)/i.exec(after)?.[1]
        if (!code.includes('|') && !(limit && Number(limit) <= MAX_SHORT_PEEK_LINES)) printed.add(s)
        if (s.includes('*') || printed.size > 1) return DENY_PS_READ
      }
    }
  }
  return ALLOW
}

function hasBashReadLoop(rawStmt: string, codeStmt: string): boolean {
  if (BASH_LOOP_EXEMPT.test(rawStmt)) return false
  const loops = [...codeStmt.matchAll(BASH_FOR_LOOP), ...codeStmt.matchAll(BASH_WHILE_LOOP)]
  if (loops.some(([, body = '']) => BASH_LOOP_READER.test(body.replace(BASH_LOOP_HARMLESS_READ, '')))) return true
  return BASH_FIND_EXEC_READ.test(codeStmt)
}

function exceedsShortPeek(tool: string, args: string): boolean {
  if (tool === 'tail' && /(?:-n\s*\+|\s\+\d)/.test(args)) return true
  const bytes = /-c\s*(\d+)/.exec(args)
  if (bytes?.[1]) return Number(bytes[1]) > 2048
  const lines = /(?:^|\s)(?:-n\s*|--lines[=\s]|-)(\d+)\b/.exec(args)
  return (lines?.[1] ? Number(lines[1]) : 10) > MAX_SHORT_PEEK_LINES
}

function isShortBashPeek(stmt: string): boolean {
  const sed = /^sed\s+-n\s+['"]?(\d+)(?:,(\d+))?p['"]?\s/i.exec(stmt)
  if (sed?.[1]) return Number(sed[2] ?? sed[1]) - Number(sed[1]) < MAX_SHORT_PEEK_LINES
  const peek = /^(head|tail)\s([^\r\n;|&]*)/i.exec(stmt)
  return peek?.[1] !== undefined && !exceedsShortPeek(peek[1].toLowerCase(), peek[2] ?? '')
}

function isMultiFileBashRead(noComments: string): boolean {
  const m = BASH_MULTI_READ.exec(noComments)
  if (!m || isShortBashPeek(m[0].replace(/^[;&|\s]+/, ''))) return false
  return !BASH_AGGREGATOR_PIPE.test(m[1] ?? '')
}

function isLargeBashSedRead(noComments: string): boolean {
  const m = BASH_SED_READ.exec(noComments)
  if (!m?.[1] || !m[3]) return false
  if (isExemptFile(m[3])) return false
  const tail = m[4] ?? ''
  if (BASH_AGGREGATOR_PIPE.test(tail)) return false
  if (!m[2]) return false
  if (m[2] === '$') return true
  const span = Number(m[2]) - Number(m[1]) + 1
  return span > MAX_SHORT_PEEK_LINES
}

function isLargeBashCatSlice(noComments: string): boolean {
  const m = BASH_CAT_SLICE.exec(noComments)
  if (!m?.[1] || !m[2]) return false
  if (isExemptFile(m[1])) return false
  const tail = m[4] ?? ''
  if (BASH_AGGREGATOR_PIPE.test(tail)) return false
  const tool = m[2].toLowerCase()
  return tool === 'nl' || exceedsShortPeek(tool, m[3] ?? '')
}

function hasRemoteLocalWritePipe(noComments: string, code: string): boolean {
  if (!code.includes('|')) return false
  const pipeIdx = code.indexOf('|')
  const afterPipeCode = code.slice(pipeIdx)
  if (BASH_SED_PERL.test(afterPipeCode)) return true
  const teeMatch = BASH_TEE_SRC.exec(noComments)
  if (teeMatch?.[1] && !isExemptFile(teeMatch[1])) return true
  return hasInlineWriter(afterPipeCode, noComments)
}

function evaluateBash(command: string, depth = 0): ShellGuardVerdict {
  const h = stripBashHeredocs(command)
  const printed = new Set<string>()
  for (const stmt of splitStatements(h, true)) {
    const noComments = stripComments(stmt, true)
    const code = stripQuoted(noComments, true)
    if (REMOTE_EXEC.test(code)) {
      if (hasRemoteLocalWritePipe(noComments, code)) return DENY_BASH_WRITE
      continue
    }
    if (depth < 2) {
      const inner = unwrapShellDashC(noComments, true)
      if (inner !== null) {
        const innerVerdict = evaluateBash(inner, depth + 1)
        if (!innerVerdict.allow) return innerVerdict
      }
    }
    const payload = BASH_HD_TEST.test(code) ? command : noComments
    const isWrite = BASH_HD_WRITE.test(code) || BASH_SED_PERL.test(code) || hasInlineWriter(code, payload)
    if (isWrite) return DENY_BASH_WRITE
    const lone = unquote(BASH_LONE_READ.exec(noComments.trim())?.[1] ?? '')
    if (lone && !isExemptFile(lone) && !isShortBashPeek(noComments.trim())) printed.add(lone)
    if (
      printed.size > 1 ||
      hasBashReadLoop(noComments, code) ||
      isMultiFileBashRead(noComments) ||
      isLargeBashSedRead(noComments) ||
      isLargeBashCatSlice(noComments)
    ) {
      return DENY_BASH_READ
    }
  }
  return ALLOW
}

const SETUP_STATEMENT = /^(?:cd|set|export|pushd|popd)\b|^(?:[A-Za-z_]\w*=(?:\S*|"[^"]*"|'[^']*')\s*)+$|^(?:fi|else|done|esac|\{|\})$/
const LOOP_BODY = /^(?:for|while|until)\b[\s\S]*?\bdo\b([\s\S]*)\bdone\b/
const MAX_STEP_DEPTH = 3

function findRemoteScript(stmt: string): string | null {
  for (let i = 0; i < stmt.length; i += 1) {
    if (stmt[i] !== "'" && stmt[i] !== '"') continue
    const end = skipBashQuoted(stmt, i)
    const inner = stmt.slice(i + 1, end)
    if (/[;\n]|&&|\|\|/.test(inner)) return inner
    i = end
  }
  return null
}

export function countSteps(tool: GuardedShellTool, command: string, depth = 0): number {
  if (depth > MAX_STEP_DEPTH) return 1
  const bash = tool === 'Bash'
  let steps = 0
  for (const stmt of splitStatements(bash ? stripBashHeredocs(command) : stripPsHeredocs(command), bash)) {
    const text = stripComments(stmt, bash).trim()
    if (!text || SETUP_STATEMENT.test(text)) continue
    const inner =
      (bash ? LOOP_BODY.exec(text)?.[1] : undefined) ??
      unwrapShellDashC(text, bash) ??
      (REMOTE_EXEC.test(stripQuoted(text, bash)) ? findRemoteScript(text) : null)
    steps += inner ? Math.max(1, countSteps('Bash', inner, depth + 1)) : 1
  }
  return steps
}

const BASH_LOOP_TOKEN =
  /(?<poll>\b(?:while|until)\s+sleep\b)|(?<wait>\b(?:while|until)\b(?!\s+(?:IFS=\S*\s+)?read\b)|\bfor\s+(?:\w+\s+in\s+\\?(?:\$\(\s*seq\b|`\s*seq\b|\{\d+\.\.)|\(\())|(?<work>\bwhile\b|\bfor\s+\w+\s+in\b)|(?<=[;&\n]\s{0,40})(?<edge>do|done)\b|(?<pause>\bsleep\s+["'\\]{0,2}[\d$.])/g
const PS_WAIT_LOOP =
  /\b(?:while|for)\s*\(|\bforeach\s*\(\s*\$\w+\s+in\s+\(?\d+\.\.|\bdo\s*\{|\b\d+\.\.\$?\w+\s*\|\s*(?:ForEach-Object|%)\s*\{/gi
const PS_PAUSE = /\b(?:Start-)?Sleep\b/i
const FIXED_PAUSE = /\bsleep(?:\s+-(?:Seconds|s))?\s+(\d+)(?:s|([mh]))?\b/gi
const LONG_PAUSE_SECONDS = 90
const LEADING_PAUSE =
  /^\s*(?:(?:cd|Set-Location)\s+(?:"[^"]*"|'[^']*'|[^\s;&]+)\s*(?:&&|[;\r\n])\s*)?(?:Start-)?Sleep(?:\s+-(?:Seconds|s))?\s+(\d+)s?\s*(?:&&|[;\r\n])\s*\S/i
const BLIND_PAUSE_SECONDS = 20

export type WaitKind = 'pause' | 'loop'

function hasBashWaitLoop(command: string): boolean {
  const loops: { readonly isWait: boolean; isOpen: boolean }[] = []
  for (const { groups } of command.matchAll(BASH_LOOP_TOKEN)) {
    const top = loops.at(-1)
    if (groups?.poll) return true
    if (groups?.wait || groups?.work) loops.push({ isWait: groups.wait !== undefined, isOpen: false })
    else if (groups?.pause && loops.some((loop) => loop.isWait && loop.isOpen)) return true
    else if (groups?.edge === 'do' && top) top.isOpen = true
    else if (groups?.edge === 'done' && top?.isOpen) loops.pop()
  }
  return false
}

function hasPsWaitLoop(command: string): boolean {
  const code = stripQuoted(stripPsHeredocs(command), false)
  if (!PS_PAUSE.test(code)) return false
  for (const m of code.matchAll(PS_WAIT_LOOP)) {
    const paren = m[0].endsWith('{') ? -1 : m.index + m[0].indexOf('(')
    const head = paren === -1 ? m.index + m[0].length - 1 : findClose(code, paren)
    const open = head === -1 ? -1 : code.indexOf('{', head)
    const end = open === -1 ? -1 : findClose(code, open)
    if (end === -1) return false
    if (PS_PAUSE.test(code.slice(open, end))) return true
  }
  return false
}

export function findWait(tool: GuardedShellTool, command: string): WaitKind | null {
  if (!/\bsleep\b/i.test(command)) return null
  if (Number(LEADING_PAUSE.exec(command)?.[1] ?? 0) >= BLIND_PAUSE_SECONDS) return 'pause'
  for (const m of command.matchAll(FIXED_PAUSE)) {
    if (m[2] || Number(m[1]) >= LONG_PAUSE_SECONDS) return 'loop'
  }
  return hasBashWaitLoop(command) || (tool === 'PowerShell' && hasPsWaitLoop(command)) ? 'loop' : null
}

export function evaluateShellCommand(tool: GuardedShellTool, command: string): ShellGuardVerdict {
  return tool === 'PowerShell' ? evaluatePowerShell(command) : evaluateBash(command)
}

function hidesCheckExitCode(stmt: string, after: string): boolean {
  if (!stmt.includes('|') || stripComments(stmt, true) !== stmt) return false
  const code = stripQuoted(stmt, true)
  if (/[()`]/.test(code) || !CHECK_PIPELINE.test(code) || GREP_EARLY_EXIT.test(code)) return false
  return !(GREP_STAGE.test(code) && /^\s*(?:&&|\|\|)/.test(after))
}

export function keepCheckExitCode(command: string): string {
  if (/\bpipefail\b|\bPIPESTATUS\b/.test(command)) return command
  const heredocAt = command.search(BASH_HD_TEST)
  const limit = heredocAt === -1 ? command.length : heredocAt
  let out = ''
  let cursor = 0
  for (const stmt of splitStatements(stripBashHeredocs(command), true)) {
    const start = command.indexOf(stmt, cursor)
    const end = start + stmt.length
    if (start === -1 || end > limit) break
    const kept = hidesCheckExitCode(stmt, command.slice(end)) ? `(set -o pipefail; ${stmt})` : stmt
    out += command.slice(cursor, start) + kept
    cursor = end
  }
  return out + command.slice(cursor)
}
