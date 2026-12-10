@echo off
rem Runs ONE Cursor agent headless in the current folder (a track's worktree).
rem Usage: agent_task.bat <track-name> <brief-file-in-docs\agents>
setlocal
set "PATH=%PATH%;%LOCALAPPDATA%\cursor-agent"
set "GODOT=C:\Users\user\Downloads\Godot\Godot_v4.7.2-stable_win64_console.exe"

echo [%~1] starting in %CD%
cursor-agent -p --force "You are the %~1 agent on Dino Danger, a Godot 4 classroom game with procedural pixel art. Your working folder is the current directory, a git worktree already on your own branch. Work ONLY in this folder. Read docs/agents/%~2 first (it links the shared rules in docs/agents/common.md), then CLAUDE.md, and follow the brief exactly. Edit only the files listed under You may create or edit ONLY and never touch frozen files. There may be uncommitted files from an earlier aborted run: treat them as unreviewed drafts, keep only what is correct and rewrite the rest. Godot console is at %GODOT% and git and node are on PATH. Commit to your branch in small commits and do not push. Before your last commit run git diff --name-only main and fix any path outside your ownership list. Finish with a short summary of files changed, how you checked the result, and any Requests."

echo.
echo [%~1] finished with exit code %ERRORLEVEL%
endlocal
