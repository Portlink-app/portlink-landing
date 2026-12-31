#!/usr/bin/env node
/*
 * DESIGN-SKILL-GATE - a PreToolUse hook: no UI edit before the design-system skill has run in this session.
 *
 * WHY (Kris, 25.11.2026): "Det må være en skill som kalles hver gang vi bygger noe for at vi ikke skal skli ut."
 * The design kept drifting from D14 because sessions edited UI from memory and never opened /ds. The skill
 * (.claude/skills/design-system/SKILL.md) starts by looking at the /ds tabs D14 and D14.5; this gate makes
 * sure that step happens before the first UI file is touched, in every session of either agent.
 *
 * How it works:
 *   - A Skill call for "design-system" writes a marker for the session (os.tmpdir()/portlink-design-skill/<id>).
 *   - An Edit/Write/MultiEdit of a UI file (.tsx or .css under app, components, modules, emails or styles) is
 *     refused until that marker exists. After the skill has run once, the session edits UI freely.
 *   - A shell command that WRITES a UI file is refused the same way (Kris, 31.12.2026: a session could draw a whole
 *     page with a heredoc or `sed -i` and never meet this gate). Only the targets a command names are judged, never
 *     a file it reads. ITS LIMIT: a path held in a variable, or written by a script file, is not seen here.
 *   - Everything else (docs, scripts, tests, .ts logic) passes untouched.
 *   - The same file runs in portlink-platform, embark and portlink-landing. Change it here first, then copy it.
 *   - A session that does not start inside a repository loads no repository hooks, so this gate is silent there. The
 *     project instructions carry the rule for those sessions, and the lint gates grade the pull request.
 *   - No environment-variable bypass (PL_DESIGN_SKILL_GATE=off removed 02.12.2026, Portlink Rule #51).
 * Exit 0 = allow. Exit 2 = deny (stderr is shown to the agent, which then calls the skill and retries).
 */
'use strict'
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const MARKER_DIR = process.env.PL_DESIGN_SKILL_MARKER_DIR || path.join(os.tmpdir(), 'portlink-design-skill')
const UI_FILE = /(^|\/)(app|components|modules|emails|styles)\/.+\.(tsx|css)$/
const NOT_UI = /\.(test|spec)\.tsx$|\/__tests__\//

function readInput() {
  try {
    return JSON.parse(fs.readFileSync(0, 'utf8') || '{}')
  } catch {
    return {}
  }
}

function markerFor(sessionId, markerDir = MARKER_DIR) {
  const safe = String(sessionId || 'no-session').replace(/[^A-Za-z0-9_-]/g, '_')
  return path.join(markerDir, safe)
}

const isUi = (file) => UI_FILE.test(file) && !NOT_UI.test(file)

/** The files a shell command names as something it writes to. A file it only reads is never returned. */
function shellTargets(command) {
  const full = String(command || '').replace(/\\\n/g, ' ')
  // A heredoc's body is content, not commands: "a > b" inside it is text.
  const cmd = full.replace(/<<-?\s*(["']?)([A-Za-z_]\w*)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\n|$)/g, '$3')
  const out = []
  // What an inline program writes: node's writeFile family, python's open(..., "w") and write_text.
  for (const m of full.matchAll(/(?:writeFile|appendFile)(?:Sync)?\(\s*(["'`])([^"'`]+)\1/g)) out.push(m[2])
  for (const m of full.matchAll(/\bopen\(\s*(["'])([^"']+)\1\s*,\s*(?:mode\s*=\s*)?["'][^"']*[wax+]/g)) out.push(m[2])
  for (const m of full.matchAll(/Path\(\s*(["'])([^"']+)\1\s*\)\.write_(?:text|bytes)/g)) out.push(m[2])
  for (const m of cmd.matchAll(/(?:^|[^0-9&<>=-])>>?\|?\s*(?:"([^"]+)"|'([^']+)'|([^\s&|;<>()]+))/g)) out.push(m[1] || m[2] || m[3])
  for (const part of cmd.split(/&&|\|\||[;|\n]/)) {
    const words = [...part.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3])
    while (words.length && /^(?:sudo|env|time|command|\(|\{|then|do|else|[A-Za-z_]\w*=.*)$/.test(words[0])) words.shift()
    const name = (words[0] || '').split('/').pop()
    const args = words.slice(1).filter((w) => !w.startsWith('-'))
    if (name === 'tee') out.push(...args)
    else if ((name === 'sed' || name === 'perl') && words.some((w) => /^(?:-[a-zA-Z]*i|--in-place)/.test(w))) out.push(...args)
    else if (name === 'cp' || name === 'mv' || name === 'install') {
      const to = args[args.length - 1] || ''
      out.push(to, ...args.slice(0, -1).map((from) => `${to.replace(/\/$/, '')}/${from.split('/').pop()}`))
    }
  }
  return out.filter(Boolean).map((f) => f.replace(/\\/g, '/'))
}

function evaluate(input, markerDir = MARKER_DIR) {
  const tool = input.tool_name || ''
  const toolInput = input.tool_input || {}

  if (tool === 'Skill') {
    const skill = String(toolInput.skill || '')
    if (/(^|[:/])(design-system|ds)$/.test(skill)) {
      fs.mkdirSync(markerDir, { recursive: true })
      fs.writeFileSync(markerFor(input.session_id, markerDir), new Date().toISOString())
    }
    return 0
  }

  let file
  if (/^(Edit|Write|MultiEdit)$/.test(tool)) {
    file = String(toolInput.file_path || '').replace(/\\/g, '/')
    if (!isUi(file)) return 0
  } else if (tool === 'Bash') {
    file = shellTargets(toolInput.command).find(isUi)
    if (!file) return 0
  } else return 0
  if (fs.existsSync(markerFor(input.session_id, markerDir))) return 0

  process.stderr.write(
    `\nDENIED by design-skill-gate: ${file}\n` +
      '  This is a UI file, and the design-system skill has not run in this session yet.\n' +
      '  Call it first (Skill tool, skill: "design-system") and read the ten design rules it opens with. The design\n' +
      '  system is the floor, not the ceiling: use its parts and tokens, and when a part can be better or is\n' +
      '  missing, lift the part itself. Then retry; the rest of the session is not asked again.\n',
  )
  return 2
}

function selftest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'design-skill-gate-test-'))
  let bad = 0
  const eq = (label, got, want) => {
    const ok = got === want
    if (!ok) bad++
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}: ${got} (want ${want})`)
  }
  try {
    process.env.PL_DESIGN_SKILL_GATE = 'off'
    eq('denies UI edit before skill even if PL_DESIGN_SKILL_GATE=off', evaluate({ session_id: 's1', tool_name: 'Edit', tool_input: { file_path: 'src/app/page.tsx' } }, tmp), 2)
    eq('allows non-UI file without skill', evaluate({ session_id: 's1', tool_name: 'Edit', tool_input: { file_path: 'scripts/foo.mjs' } }, tmp), 0)
    const sh = (label, command, want) => eq(label, evaluate({ session_id: 's1', tool_name: 'Bash', tool_input: { command } }, tmp), want)
    sh('denies a heredoc into a UI file', "cat > src/app/page.tsx <<'E'\n<div/>\nE", 2)
    sh('denies sed -i on a UI file', "cd web && sed -i 's/a/b/' src/components/x.css", 2)
    sh('denies tee into a UI file', 'echo x | tee -a "components/Hero.tsx"', 2)
    sh('denies cp into a UI folder', 'cp /tmp/page.tsx src/app/tours/', 2)
    sh('denies python writing a UI file', "python3 - <<'E'\nopen('src/modules/a/b.tsx','w').write(s)\nE", 2)
    sh('denies node writing a UI file', "node -e \"fs.writeFileSync('app/globals.css', s)\"", 2)
    sh('allows reading a UI file', "sed -n 1,20p src/app/page.tsx && grep -n a src/app/x.css > /tmp/out.txt", 0)
    sh('allows copying a UI file out', 'cp src/app/page.tsx /tmp/keep/', 0)
    sh('allows python reading a UI file', "python3 -c \"open('src/app/page.tsx').read()\"", 0)
    sh('allows a script heredoc that only mentions a UI path', "cat > scripts/a.sh <<'E'\necho x > src/app/page.tsx\nE", 0)
    sh('allows a UI test', "sed -i 's/a/b/' src/app/page.test.tsx", 0)
    sh('allows running the tests', 'npm test -- src/app/page.tsx 2>&1 | tail -5', 0)
    eq('denies an Embark UI file', evaluate({ session_id: 's1', tool_name: 'Edit', tool_input: { file_path: '/r/embark/web/src/app/(admin)/page.tsx' } }, tmp), 2)
    eq('denies a landing UI file', evaluate({ session_id: 's1', tool_name: 'Write', tool_input: { file_path: '/r/portlink-landing/components/Hero.tsx' } }, tmp), 2)
    eq('records marker on design-system skill call', evaluate({ session_id: 's1', tool_name: 'Skill', tool_input: { skill: 'design-system' } }, tmp), 0)
    eq('allows UI edit after skill call', evaluate({ session_id: 's1', tool_name: 'Edit', tool_input: { file_path: 'src/app/page.tsx' } }, tmp), 0)
    sh('allows a shell write after skill call', "sed -i 's/a/b/' src/app/page.tsx", 0)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
  console.log(bad ? `\ndesign-skill-gate selftest: ${bad} failed` : '\ndesign-skill-gate selftest: all arms hold')
  return bad ? 1 : 0
}

function main() {
  if (process.argv.includes('--selftest')) return selftest()
  return evaluate(readInput())
}

process.exit(main())
