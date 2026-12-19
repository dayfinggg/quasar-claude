$ErrorActionPreference = 'Continue'
$onWindows = $PSVersionTable.PSEdition -eq 'Desktop' -or $IsWindows

"os: $([System.Environment]::OSVersion.VersionString)"
"shell: PowerShell $($PSVersionTable.PSEdition) $($PSVersionTable.PSVersion)"

if ($PSVersionTable.PSVersion.Major -ge 7) {
    "native argument passing: $PSNativeCommandArgumentPassing"
    "native exit codes raise errors: $PSNativeCommandUseErrorActionPreference"
} else {
    'native argument passing: Legacy, embedded double quotes are dropped'
    'chain operators && and ||: not available'
}

"console output encoding: $([Console]::OutputEncoding.WebName)"
"pipe to native encoding: $($OutputEncoding.WebName)"

if ($onWindows) {
    "execution policy: $(Get-ExecutionPolicy)"
    $longPaths = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem' -Name LongPathsEnabled -ErrorAction Ignore).LongPathsEnabled
    "long paths enabled: $([bool]$longPaths)"
}

$shadowed = foreach ($name in 'curl', 'wget', 'ls', 'rm', 'cat', 'sort', 'where', 'sc', 'echo', 'diff', 'tee') {
    $command = Get-Command $name -ErrorAction Ignore | Select-Object -First 1
    if ($command -and $command.CommandType -eq 'Alias') { "$name=$($command.Definition)" }
}
"aliases that shadow programs: $($shadowed -join ', ')"

$bashPaths = Get-Command bash -CommandType Application -All -ErrorAction Ignore | ForEach-Object Source
"bash on PATH in order: $($bashPaths -join ', ')"

foreach ($tool in 'git', 'rg', 'fd', 'jq', 'curl', 'python3', 'python', 'py', 'node', 'npm', 'pnpm', 'uv', 'docker', 'gh', 'pwsh', 'winget') {
    $app = Get-Command $tool -CommandType Application -ErrorAction Ignore | Select-Object -First 1
    if (-not $app) { continue }
    $version = (& $app.Source --version 2>$null | Select-Object -First 1) -as [string]
    if (-not $version) { $version = (& $app.Source --version 2>&1 | Select-Object -First 1) -as [string] }
    "${tool}: $($app.Source) | $version"
}
