# Track pipeline: worktrees, background Cursor agents, status, review gate, cleanup.
# Usage: .\tools\tracks.ps1 -Wave 1 -Action setup|launch|status|review|clean [-Track name]
# Manifest: docs\waves\wave<N>.json. Worktrees live in ..\dino-danger-worktrees\<worktree>.
param(
    [Parameter(Mandatory)][int]$Wave,
    [Parameter(Mandatory)][ValidateSet('setup', 'launch', 'status', 'review', 'clean')][string]$Action,
    [string]$Track = ''
)
$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path "$PSScriptRoot\..").Path
$wtRoot = Join-Path (Split-Path $repo) ((Split-Path $repo -Leaf) + '-worktrees')
$godot = 'C:\Users\user\Downloads\Godot\Godot_v4.7.2-stable_win64_console.exe'
$manifest = Get-Content "$repo\docs\waves\wave$Wave.json" -Raw | ConvertFrom-Json
$base = $manifest.base_branch
$tracks = @($manifest.tracks | Where-Object { $Track -eq '' -or $_.name -eq $Track })
if ($tracks.Count -eq 0) { Write-Host "No such track '$Track' in wave $Wave" -ForegroundColor Red; exit 1 }
function Wt($t) { Join-Path $wtRoot $t.worktree }

switch ($Action) {
    'setup' {
        if (git -C $repo status --short -- docs tools CLAUDE.md .cursor) { Write-Host 'Commit the track docs on main first: worktrees branch from committed main.' -ForegroundColor Yellow }
        New-Item -ItemType Directory -Force $wtRoot | Out-Null
        foreach ($t in $tracks) {
            $p = Wt $t
            if (Test-Path $p) { Write-Host "exists:  $($t.name)"; continue }
            $has = git -C $repo branch --list $t.branch
            if ($has) { git -C $repo worktree add $p $t.branch | Out-Null } else { git -C $repo worktree add -b $t.branch $p $base | Out-Null }
            Write-Host "created: $($t.name) -> $p ($($t.branch))" -ForegroundColor Green
        }
    }
    'launch' {
        $env:PATH += ";$env:LOCALAPPDATA\cursor-agent"
        if (-not (Get-Command cursor-agent -ErrorAction SilentlyContinue)) { Write-Host 'cursor-agent not found. Install the Cursor Agent CLI (cursor.com/cli), then run: cursor-agent login' -ForegroundColor Red; exit 1 }
        if ((cursor-agent status 2>&1 | Out-String) -match 'Not logged in') { Write-Host 'cursor-agent is not logged in. Run: cursor-agent login' -ForegroundColor Red; exit 1 }
        foreach ($t in $tracks) {
            $p = Wt $t
            if (-not (Test-Path $p)) { Write-Host "Missing worktree for $($t.name); run -Action setup first." -ForegroundColor Red; exit 1 }
            $logDir = Join-Path $env:TEMP 'dino-agents'; New-Item -ItemType Directory -Force $logDir | Out-Null
            Start-Process cmd -WindowStyle Hidden -ArgumentList '/c', "call `"$repo\tools\agent_task.bat`" $($t.name) $($t.brief) > `"$logDir\$($t.name).log`" 2>&1" -WorkingDirectory $p
            Write-Host "launched: $($t.name)" -ForegroundColor Green
        }
        Write-Host 'Agents run hidden (no window, no focus steal). Logs: $env:TEMP\dino-agents\<track>.log. Stop one: end its cmd.exe in Task Manager.'
    }
    'status' {
        foreach ($t in $tracks) {
            $p = Wt $t
            if (-not (Test-Path $p)) { Write-Host ("{0,-12} no worktree" -f $t.name); continue }
            $n = @(git -C $repo log "$base..$($t.branch)" --oneline).Count
            $dirty = @(git -C $p status --short).Count
            Write-Host ("{0,-12} {1} commits, {2} uncommitted files" -f $t.name, $n, $dirty)
            git -C $repo log "$base..$($t.branch)" --oneline | Select-Object -First 5 | ForEach-Object { "    $_" }
        }
    }
    'review' {
        $failed = $false
        function Fail([string]$m) { Write-Host "FAIL: $m" -ForegroundColor Red; $script:failed = $true }
        function Pass([string]$m) { Write-Host "ok:   $m" -ForegroundColor Green }
        foreach ($t in $tracks) {
            Write-Host "== $($t.name) ($($t.branch))"
            $files = @(git -C $repo diff --name-only "$base...$($t.branch)")
            if ($files.Count -eq 0) { Fail 'no commits yet'; continue }
            $bad = @()
            foreach ($f in $files) { if (-not ($t.owned | Where-Object { $f -like $_ })) { $bad += $f } }
            if ($bad) { Fail "files outside ownership:`n  $($bad -join "`n  ")" } else { Pass "scope: $($files.Count) files, all owned" }
            $patterns = 'OS\.(execute|shell_open|create_process|kill|set_environment)', 'HTTPRequest|HTTPClient|WebSocketPeer|TCPServer|StreamPeerTCP|UDPServer', 'OS\.move_to_trash', 'child_process|require\(.https?.\)|\bfetch\(|net\.connect', 'rmSync|rmdirSync|unlinkSync'
            $added = git -C $repo diff -U0 "$base...$($t.branch)" -- . ':!*.md' | Where-Object { $_ -match '^\+(?!\+\+)' }
            $hits = @(); foreach ($p in $patterns) { $hits += $added | Where-Object { $_ -match $p } }
            if ($hits) { Fail "suspicious added lines:`n  $(($hits | Select-Object -Unique) -join "`n  ")" } else { Pass 'danger scan clean' }
            $p = Wt $t
            if (-not (Test-Path $p)) { Fail "worktree missing: $p"; continue }
            if (git -C $p status --short) { Fail 'worktree has uncommitted changes (review what is committed)' }
            if ($manifest.regression.selftest) {
                & $godot --headless --path $p --import *> $null
                $out = & $godot --headless --path $p --script res://tools/selftest.gd 2>&1 | Out-String
                if ($LASTEXITCODE -ne 0 -or $out -match '(?m)(SCRIPT )?ERROR:') { Fail "selftest failed (exit $LASTEXITCODE)`n$($out.Trim())" } else { Pass 'selftest' }
            }
            foreach ($x in $t.tests) { & $godot --headless --path $p --script "res://$($x.path)" *> $null; if ($LASTEXITCODE -ne 0) { Fail "$($x.path) failed" } else { Pass $x.path } }
        }
        if ($failed) { Write-Host 'REVIEW FAILED' -ForegroundColor Red; exit 1 } else { Write-Host "passed. Merge one at a time: git merge --no-ff <branch>" -ForegroundColor Green }
    }
    'clean' {
        foreach ($t in $tracks) {
            $p = Wt $t
            $merged = git -C $repo branch --merged $base --list $t.branch
            if (-not $merged) { Write-Host "skip (not merged): $($t.name)" -ForegroundColor Yellow; continue }
            if (Test-Path $p) { git -C $repo worktree remove $p }
            git -C $repo branch -d $t.branch | Out-Null
            Write-Host "removed: $($t.name)" -ForegroundColor Green
        }
    }
}
