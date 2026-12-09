# Aletse guard: a host-side hook example

A reference example of enforcement that lives **outside the model**. A Claude Code `PreToolUse` hook that:

1. **Logs every tool call** to `~/.aletse/actions.jsonl`. Each line carries the hash of the line before it, so editing or deleting an entry breaks the chain (`node verify-log.mjs` reports it).
2. **Blocks a call that touches a locked tool** if that tool changed since Aletse reviewed it, if its lockfile is missing or was hand-edited, or if the guard itself errors. Exit code 2, fail closed.

## Set up (5 minutes)

1. Lock the tools you installed (see the main README, "Pin what you reviewed").
2. Create `.aletse/guard.json` in your project, or `~/.aletse/guard.json` for everywhere:

   ```json
   { "strict": false, "locked": [ { "name": "pdf-helper", "dir": "/home/you/.claude/skills/pdf-helper" } ] }
   ```

   `strict: true` blocks every tool call while any locked tool has drifted. The default blocks only calls that touch a locked tool.
3. Add the hook to `.claude/settings.json` (use the real path to this folder):

   ```json
   { "hooks": { "PreToolUse": [ { "matcher": "*", "hooks": [ { "type": "command", "command": "node /path/to/aletse/examples/claude-code-hook/aletse-guard.mjs" } ] } ] } }
   ```

Check the log any time: `node examples/claude-code-hook/verify-log.mjs`. Tests: `node --test examples/claude-code-hook/test.mjs`.

## What "touches" means

A call counts as touching a locked tool when it runs from inside the tool's folder, its input contains the folder path or the relative route to it from the working folder (for example `cd tool`), a file path inside that folder, the skill's name in a `Skill` call, or an MCP tool named `mcp__<name>__...`. This is a heuristic. A tool that is reached some other way will not be caught, which is what `strict` is for.

## Honest limits

- **Tamper-evident, not tamper-proof.** An agent with shell access could delete the log or edit the hook config. For real protection, make the log append-only at the OS level (for example `chattr +a` on Linux), ship it to another machine, and protect the hook config.
- **It sees tool calls, not intent.** It cannot tell a harmful command from a harmless one. It only knows whether a reviewed tool changed.
- **Remote MCP servers cannot be pinned.** A hash of local files says nothing about what a remote server does later.
- **Prompt injection aimed at the reviewing model is not solved here.** Hash checks only catch changes after review.
- The log stores a redacted, truncated summary of each call (tokens and obvious keys are removed). Keep the file private anyway.
- Tested with unit tests and one live Claude Code run (allowed an unchanged tool, blocked a changed one, log chain intact). A live run also found that relative paths slipped past the first version; that is fixed, but matching stays a heuristic, so use `strict` when in doubt.
