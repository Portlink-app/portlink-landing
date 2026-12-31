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
 *     a file it reads. It follows quotes, `cd`, `git mv`, `bash -c`, and what a pipe or `find` hands to xargs or
 *     -exec. ITS LIMITS: a path held in a variable or a loop, a patch (`git apply`), a folder copied whole, and a
 *     file written by a script are not seen here. The lint gates grade those in the pull request.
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

/**
 * Splits a shell command the way the shell does: an operator inside quotes is text. Each simple command comes back
 * with its words, the files it redirects into, how deep in ( ) it stands, and whether a pipe feeds it.
 */
function shellCommands(cmd) {
  const list = []
  let cur = { words: [], writes: [], depth: 0, piped: false }
  let word = null
  let next = '' // what the next finished word is: '' an argument, 'write' a redirect target, 'read' an input
  const endWord = () => {
    if (word === null) return
    if (next === 'write') cur.writes.push(word)
    else if (next === '') cur.words.push(word)
    word = null
    next = ''
  }
  const endCommand = (piped, depth = cur.depth) => {
    endWord()
    next = ''
    if (cur.words.length || cur.writes.length) list.push(cur)
    cur = { words: [], writes: [], depth, piped }
  }
  for (let i = 0; i < cmd.length; i++) {
    const c = cmd[i]
    if (c === "'") {
      const end = cmd.indexOf("'", i + 1)
      word = (word ?? '') + cmd.slice(i + 1, end < 0 ? cmd.length : end)
      i = end < 0 ? cmd.length : end
    } else if (c === '"') {
      word = word ?? ''
      for (i++; i < cmd.length && cmd[i] !== '"'; i++) {
        if (cmd[i] === '\\' && /["\\$`]/.test(cmd[i + 1] || '')) i++
        word += cmd[i]
      }
    } else if (c === '\\') word = (word ?? '') + (cmd[++i] ?? '')
    else if (c === '#' && word === null) {
      while (i + 1 < cmd.length && cmd[i + 1] !== '\n') i++
    } else if (c === '>' || (c === '&' && cmd[i + 1] === '>')) {
      if (c === '&') i++
      if (word !== null && /^\d+$/.test(word)) word = null // 2> names a stream, not a word
      endWord()
      if (cmd[i + 1] === '>' || cmd[i + 1] === '|') i++
      if (cmd[i + 1] === '&') i++
      next = 'write'
    } else if (c === '<') {
      endWord()
      while (cmd[i + 1] === '<' || cmd[i + 1] === '&') i++
      if (cmd[i + 1] !== '(') next = 'read'
    } else if (c === ' ' || c === '\t' || c === '\r') endWord()
    else if (c === '|') {
      if (cmd[i + 1] === '|') { i++; endCommand(false) } else endCommand(true)
    } else if (c === ';' || c === '\n' || c === '&') endCommand(false)
    else if (c === '(' || c === '`') endCommand(false, cur.depth + (c === '(' ? 1 : 0))
    else if (c === ')') endCommand(false, Math.max(0, cur.depth - 1))
    else word = (word ?? '') + c
  }
  endCommand(false)
  return list
}

const inPlace = (words) => words.some((w) => /^(?:-[a-zA-Z]*i|--in-place)/.test(w))

/** The files a sed or perl call edits: its words without flags, a flag's own script, and the leading script. */
function editedFiles(words) {
  const out = []
  let script = false
  for (let i = 1; i < words.length; i++) {
    if (/^-[a-zA-Z]*[ef]$|^--(?:expression|file)$/.test(words[i])) { script = true; i++ } else if (/^--(?:expression|file)=/.test(words[i])) script = true
    else if (words[i] && !words[i].startsWith('-')) out.push(words[i])
  }
  return script ? out : out.slice(1)
}

/** Files a pipe or `find` hands to a writing command are not named; the folder and pattern they came from are. */
function handedOver(words) {
  const names = words.filter((w) => /\*?\.\w+$/.test(w))
  if (names.length && !names.some((w) => /\.(?:tsx|css)$/.test(w))) return []
  return words.filter((w) => !w.startsWith('-')).map((w) => (isUi(w) ? w : `${w.replace(/\/$/, '')}/*.tsx`))
}

/** The files a shell command names as something it writes to. A file it only reads is never returned. */
function shellTargets(command, cwd = '') {
  const full = String(command || '').replace(/\\\n/g, ' ')
  // A heredoc's body is content, not commands: "a > b" inside it is text.
  const cmd = full.replace(/<<-?\s*(["']?)([A-Za-z_]\w*)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\n|$)/g, '$3')
  const out = []
  const dirs = [cwd]
  const at = (dir, file) => (!dir || /^(?:\/|~|[A-Za-z]:)/.test(file) ? file : path.posix.join(dir, file))
  let fed = [] // the words of the pipeline so far, for xargs
  for (const { words: raw, writes, depth, piped } of shellCommands(cmd)) {
    while (dirs.length <= depth) dirs.push(dirs[dirs.length - 1])
    dirs.length = depth + 1
    const dir = dirs[depth]
    const add = (...files) => out.push(...files.filter(Boolean).map((f) => at(dir, f.replace(/\\/g, '/'))))
    add(...writes)
    let words = [...raw]
    while (words.length && /^(?:sudo|env|time|command|exec|\{|then|do|else|if|while|!|[A-Za-z_]\w*=.*)$/s.test(words[0])) words.shift()
    let name = (words[0] || '').split('/').pop()
    let handed = null
    if (name === 'xargs') {
      const k = words.findIndex((w, i) => i > 0 && /^(?:.*\/)?(?:sed|perl|tee|cp|mv|git|bash|sh)$/.test(w))
      if (k > 0) { words = words.slice(k); name = words[0].split('/').pop(); handed = handedOver(fed) }
    } else if (name === 'find') {
      const k = words.findIndex((w) => /^-(?:exec|execdir|ok)$/.test(w))
      if (k > 0) { handed = handedOver(words.slice(1, k)); words = words.slice(k + 1); name = (words[0] || '').split('/').pop() }
    }
    fed = piped ? [...fed, ...raw.slice(1)] : raw.slice(1)
    let git = ''
    if (name === 'git') {
      while (words.length > 1 && /^-/.test(words[1])) { if (words[1] === '-C') git = words[2] || ''; words.splice(1, /^-[Cc]$/.test(words[1]) ? 2 : 1) }
      words.shift()
      name = words[0] === 'mv' ? 'mv' : ''
    }
    const args = words.slice(1).filter((w) => w && !w.startsWith('-'))
    const under = (f) => (git ? at(git, f) : f)
    if (name === 'cd' || name === 'pushd') { if (args[0]) dirs[depth] = at(dir, args[0]) }
    else if (name === 'bash' || name === 'sh' || name === 'zsh') {
      const k = words.findIndex((w) => /^-[a-z]*c$/.test(w))
      if (k > 0) out.push(...shellTargets(words[k + 1], dir))
    } else if (name === 'tee') add(...args, ...(handed || []))
    else if (name === 'sed' || name === 'perl') { if (inPlace(words)) add(...editedFiles(words), ...(handed || [])) }
    else if (name === 'cp' || name === 'mv' || name === 'install') {
      const to = args[args.length - 1] || ''
      add(...[to, ...args.slice(0, -1).map((from) => `${to.replace(/\/$/, '')}/${from.split('/').pop()}`)].map(under))
    }
  }
  // What an inline program writes: node's writeFile family, python's open(..., "w") and write_text.
  const inline = (re) => { for (const m of full.matchAll(re)) out.push(at(dirs[0], m[2])) }
  inline(/(?:writeFile|appendFile)(?:Sync)?\(\s*(["'`])([^"'`]+)\1/g)
  inline(/\bopen\(\s*(["'])([^"']+)\1\s*,\s*(?:mode\s*=\s*)?["'][^"']*[wax+]/g)
  inline(/Path\(\s*(["'])([^"']+)\1\s*\)\.write_(?:text|bytes)/g)
  return out
}

/** Where in the repository the session's shell stands, so `cd src/app` in an earlier command still counts. */
function standsIn(input) {
  const root = process.env.CLAUDE_PROJECT_DIR
  if (!root || !input.cwd) return ''
  const rel = path.relative(root, input.cwd).replace(/\\/g, '/')
  return rel.startsWith('..') || path.isAbsolute(rel) ? '' : rel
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
    file = shellTargets(toolInput.command, standsIn(input)).find(isUi)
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
    // 31.12.2026, the independent read of this gate: an operator inside quotes split the command and hid the file.
    sh('denies sed with | as its delimiter', "sed -i 's|a|b|' src/app/page.tsx", 2)
    sh('denies sed with ; in its script', "sed -i 's/a/b/;' src/app/page.tsx", 2)
    sh('denies sed with -e, and an escaped quote before it', "echo \"a \\\" b\" && sed -i.bak -e 's/a/b/' -e 's;c;d;' src/app/page.tsx", 2)
    sh('denies an edit after cd into a UI folder', "cd web/src/app && sed -i 's/a/b/' page.tsx", 2)
    sh('denies an edit in a subshell after cd', "(cd src/app; echo x > page.css)", 2)
    sh('allows a write after leaving the subshell', "(cd src/app; ls); echo x > page.css", 0)
    sh('denies git mv into a UI folder', 'git mv lib/x.tsx src/components/x.tsx', 2)
    sh('denies git -C mv into a UI folder', 'git -C web mv lib/x.tsx src/components/', 2)
    sh('denies xargs sed on files from a UI folder', "grep -rl a src/app --include='*.tsx' | xargs sed -i 's/a/b/'", 2)
    sh('denies xargs sed on listed UI files', "git ls-files 'src/app/*.css' | sort | xargs -0 -n1 sed -i 's/a/b/'", 2)
    sh('denies find -exec sed on a UI folder', "find src/components -name '*.tsx' -exec sed -i 's/a/b/' {} +", 2)
    sh('denies bash -c with a redirect', "bash -c 'echo x > src/app/page.tsx'", 2)
    sh('denies &> into a UI file', 'cat a &> src/app/page.tsx', 2)
    sh('allows xargs sed on other files', "grep -rl a scripts | xargs sed -i 's/a/b/'", 0)
    sh('allows find -exec sed on logic files', "find src/app -name '*.ts' -exec sed -i 's/a/b/' {} +", 0)
    sh('allows xargs grep over a UI folder', "find src/app -name '*.tsx' | xargs grep -n a", 0)
    sh('allows a quoted arrow and a quoted path', "grep -n '=> src/app/page.tsx' notes.md; echo 'a > src/app/x.css'", 0)
    sh('allows a sed script that names a UI path', "sed -i 's#a#src/app/x.css' docs/a.md", 0)
    sh('allows stderr to nowhere beside a UI file', 'cat src/app/page.tsx 2>/dev/null >&2', 0)
    sh('allows a commented write', 'ls # > src/app/page.tsx', 0)
    const before = process.env.CLAUDE_PROJECT_DIR
    process.env.CLAUDE_PROJECT_DIR = '/r/app/repo'
    const from = (cwd) => evaluate({ session_id: 's1', cwd, tool_name: 'Bash', tool_input: { command: "sed -i 's/a/b/' page.tsx" } }, tmp)
    eq('denies an edit when an earlier command stood in a UI folder', from('/r/app/repo/src/app'), 2)
    eq('allows the same edit elsewhere, whatever the repository folder is called', from('/r/app/repo/scripts'), 0)
    if (before === undefined) delete process.env.CLAUDE_PROJECT_DIR
    else process.env.CLAUDE_PROJECT_DIR = before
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
