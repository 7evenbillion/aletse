import { useEffect, useMemo, useRef, useState } from 'react'
import {
  GOALS,
  LEVELS,
  QUESTIONS,
  REPO_URL,
  fomoFilter,
  fomoPrompt,
  matchGoal,
  scoreTest,
  type Budget,
  type Device,
  type FomoResult,
  type Goal,
} from './data'

type Tab = 'goal' | 'test' | 'link'

const SITE_URL = typeof window !== 'undefined' ? window.location.origin : ''

function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key)
    return v === null ? fallback : (JSON.parse(v) as T)
  } catch {
    return fallback
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* private mode — ignore */
  }
}

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null)
  const copy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(id)
    setTimeout(() => setCopied(null), 1800)
  }
  return { copied, copy }
}

export default function App() {
  const [tab, setTab] = useState<Tab>(() => {
    const h = window.location.hash.replace('#', '')
    return h === 'test' || h === 'link' ? h : 'goal'
  })
  const [level, setLevel] = useState<number | null>(() => load<number | null>('mama-level', null))

  useEffect(() => {
    history.replaceState(null, '', tab === 'goal' ? ' ' : `#${tab}`)
  }, [tab])

  const go = (t: Tab) => {
    setTab(t)
    document.getElementById('tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="page">
      <header className="header">
        <a className="brand" href="/">
          <span className="logo" aria-hidden>M</span>
          <span>Mama’s Skill</span>
          <span className="pill">{level === null ? 'MAMA 0–5' : `MAMA ${level}`}</span>
        </a>
        <a className="btn btn-ghost" href={REPO_URL} target="_blank" rel="noreferrer">
          <GithubIcon /> <span className="hide-sm">Open Source on</span> GitHub
        </a>
      </header>

      <section className="hero">
        <h1>You don’t need to understand AI. You just need to know what you want to do.</h1>
        <p>Tell us your goal. We’ll pick the simplest tools, check your level, and walk you through it one step at a time.</p>
      </section>

      <nav className="tabs" id="tabs" role="tablist">
        <TabBtn id="goal" cur={tab} set={setTab} n="1">What Do You Want To Do?</TabBtn>
        <TabBtn id="test" cur={tab} set={setTab} n="2">The Mama Test</TabBtn>
        <TabBtn id="link" cur={tab} set={setTab} n="3">Translate Any Link</TabBtn>
      </nav>

      <main>
        {tab === 'goal' && <GoalRouter onLink={() => go('link')} />}
        {tab === 'test' && (
          <MamaTest
            onResult={(n) => {
              setLevel(n)
              save('mama-level', n)
            }}
            onPlan={() => go('goal')}
          />
        )}
        {tab === 'link' && <FomoFilter level={level} onTest={() => go('test')} />}
      </main>

      <footer className="footer">
        <p>
          Free and open source (MIT). Use it in your AI assistant with one line:
        </p>
        <code className="install">npx skills add 7evenbillion/mamas-skill --skill mama</code>
        <p>
          <a href={REPO_URL} target="_blank" rel="noreferrer">github.com/7evenbillion/mamas-skill</a> · Made for everyone who was told tech isn’t for them.
        </p>
      </footer>
    </div>
  )
}

function TabBtn(props: { id: Tab; cur: Tab; set: (t: Tab) => void; n: string; children: React.ReactNode }) {
  const active = props.id === props.cur
  return (
    <button role="tab" aria-selected={active} className={`tab ${active ? 'active' : ''}`} onClick={() => props.set(props.id)}>
      <span className="tab-n">{props.n}</span>
      {props.children}
    </button>
  )
}

/* ---------------- Tab 1: Goal Router ---------------- */

function GoalRouter({ onLink }: { onLink: () => void }) {
  const [text, setText] = useState('')
  const [device, setDevice] = useState<Device>(() => load('mama-device', 'phone'))
  const [budget, setBudget] = useState<Budget>(() => load('mama-budget', 'free'))
  const [goal, setGoal] = useState<Goal | null>(null)
  const [unlocked, setUnlocked] = useState(1)
  const [noMatch, setNoMatch] = useState(false)
  const planRef = useRef<HTMLDivElement>(null)

  useEffect(() => save('mama-device', device), [device])
  useEffect(() => save('mama-budget', budget), [budget])

  const pick = (g: Goal) => {
    if (g.id === 'link') return onLink()
    setGoal(g)
    setUnlocked(1)
    setNoMatch(false)
    setTimeout(() => planRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  const build = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    const g = matchGoal(text)
    if (g) pick(g)
    else {
      setGoal(null)
      setNoMatch(true)
    }
  }

  return (
    <section className="panel">
      <form className="goal-form" onSubmit={build}>
        <label htmlFor="goal" className="sr-only">Your goal</label>
        <input
          id="goal"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your goal in plain words (e.g., I want to sell cakes online, I need a better job)…"
        />
        <button className="btn btn-primary" type="submit">Build My Plan</button>
      </form>

      <div className="toggles">
        <Toggle label="I'm on a" value={device} set={setDevice} options={[['phone', '📱 Phone'], ['laptop', '💻 Laptop']]} />
        <Toggle label="Budget" value={budget} set={setBudget} options={[['free', '$0 Free Only'], ['small', 'Small Budget']]} />
      </div>

      {noMatch && (
        <div className="note">
          We couldn’t match that exactly. Pick the closest goal below — or paste your goal into any AI chat with:
          <em> “Give me a 5-step beginner plan for: {text}. Free tools, phone only, one step at a time.”</em>
        </div>
      )}

      <div className="grid">
        {GOALS.map((g) => (
          <button key={g.id} className={`card goal ${goal?.id === g.id ? 'selected' : ''}`} onClick={() => pick(g)}>
            <span className="emoji" aria-hidden>{g.emoji}</span>
            <span>{g.label}</span>
          </button>
        ))}
      </div>

      {goal && (
        <div className="plan" ref={planRef}>
          <div className="plan-head">
            <h2>{goal.emoji} {goal.label}</h2>
            <p><strong>Where you’ll end up:</strong> {goal.outcome}</p>
            <p className="muted">{goal.steps.length} steps · {device === 'phone' ? 'works on your phone' : 'laptop or phone'} · {budget === 'free' ? '$0 tools' : '$0 first, small upgrades shown'}</p>
          </div>
          <ol className="steps">
            {goal.steps.map((s, i) => (
              <StepCard key={i} i={i} step={s} locked={i + 1 > unlocked} current={i + 1 === unlocked} onDone={() => setUnlocked(i + 2)} last={i === goal.steps.length - 1} />
            ))}
          </ol>
          {unlocked > goal.steps.length && (
            <div className="note success">🎉 You finished the plan. That’s real progress. Take the Mama Test to see your new level.</div>
          )}
          {device === 'laptop' && goal.laptopTip && <div className="note">💻 {goal.laptopTip}</div>}
          {budget === 'small' && goal.smallBudgetTip && <div className="note">💳 {goal.smallBudgetTip}</div>}
        </div>
      )}
    </section>
  )
}

function StepCard(props: { i: number; step: Goal['steps'][number]; locked: boolean; current: boolean; onDone: () => void; last: boolean }) {
  const { copied, copy } = useCopy()
  const { step, i, locked, current } = props
  if (locked) {
    return (
      <li className="step locked">
        <span className="step-n">{i + 1}</span>
        <div>
          <h3>🔒 {step.title}</h3>
          <p className="muted">Unlocks after Step {i}.</p>
        </div>
      </li>
    )
  }
  return (
    <li className={`step ${current ? 'current' : 'done'}`}>
      <span className="step-n">{current ? i + 1 : '✓'}</span>
      <div className="step-body">
        <h3>Step {i + 1}: {step.title}</h3>
        <p>{step.body}</p>
        <p className="tools"><strong>Tool:</strong> {step.tools}</p>
        {step.prompt && (
          <div className="prompt">
            <div className="prompt-label">Copy this into ChatGPT, Gemini, or Claude:</div>
            <p>{step.prompt}</p>
            <div className="row">
              <button className="btn btn-small" onClick={() => copy(step.prompt!, 'p')}>{copied === 'p' ? 'Copied ✓' : 'Copy prompt'}</button>
              <a className="btn btn-small btn-ghost" href={`https://chatgpt.com/?q=${encodeURIComponent(step.prompt)}`} target="_blank" rel="noreferrer">Open in ChatGPT</a>
            </div>
          </div>
        )}
        {current && (
          <button className="btn btn-primary" onClick={props.onDone}>
            {props.last ? 'Mark Step Done ✓' : `Mark Step ${i + 1} Done → Unlock Step ${i + 2}`}
          </button>
        )}
      </div>
    </li>
  )
}

function Toggle<T extends string>(props: { label: string; value: T; set: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="toggle">
      <span className="toggle-label">{props.label}</span>
      <div className="seg">
        {props.options.map(([v, l]) => (
          <button key={v} className={props.value === v ? 'on' : ''} onClick={() => props.set(v)} type="button">{l}</button>
        ))}
      </div>
    </div>
  )
}

/* ---------------- Tab 2: Mama Test ---------------- */

function MamaTest({ onResult, onPlan }: { onResult: (n: number) => void; onPlan: () => void }) {
  const [answers, setAnswers] = useState<boolean[]>([])
  const done = answers.length === QUESTIONS.length
  const n = done ? scoreTest(answers) : null
  const { copied, copy } = useCopy()

  useEffect(() => {
    if (n !== null) onResult(n)
  }, [n]) // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (v: boolean) => {
    const next = [...answers, v]
    // Never used AI → ask the phone-comfort question, then skip the rest
    if (answers.length === 1 && answers[0] === false) {
      setAnswers([false, v, false, false, false, false])
      return
    }
    setAnswers(next)
  }

  if (!done) {
    const q = answers.length
    return (
      <section className="panel narrow">
        <div className="progress"><div style={{ width: `${(q / QUESTIONS.length) * 100}%` }} /></div>
        <p className="muted">Question {q + 1} of {QUESTIONS.length} · about 60 seconds</p>
        <h2 className="question">{QUESTIONS[q]}</h2>
        <div className="yn">
          <button className="btn btn-primary btn-big" onClick={() => answer(true)}>Yes</button>
          <button className="btn btn-ghost btn-big" onClick={() => answer(false)}>No</button>
        </div>
        {q > 0 && <button className="link" onClick={() => setAnswers(answers.slice(0, -1))}>← Back</button>}
      </section>
    )
  }

  const L = LEVELS[n!]
  const share = `I just took the 60-second Mama Test: I'm MAMA ${L.n} — ${L.title}. My next AI milestone: ${L.milestone}\n\nWhat's your level (0–5)? 👉 ${SITE_URL}/#test`

  return (
    <section className="panel narrow">
      <BadgeCard level={L} />
      <div className="card result">
        <p><strong>What it means:</strong> {L.means}</p>
        <p><strong>Your next milestone:</strong> {L.milestone}</p>
        <p><strong>Step 1 (do it today):</strong> {L.step1}</p>
        {!answers[1] && <p className="note">First, a quick win: practice taking a photo and sending it to a family member on WhatsApp.</p>}
      </div>
      <div className="row wrap">
        <a className="btn btn-primary" href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noreferrer">Share on WhatsApp</a>
        <a className="btn btn-ghost" href={`https://x.com/intent/post?text=${encodeURIComponent(share)}`} target="_blank" rel="noreferrer">Share on X</a>
        <button className="btn btn-ghost" onClick={() => copy(share, 's')}>{copied === 's' ? 'Copied ✓' : 'Copy result'}</button>
        <button className="btn btn-ghost" onClick={() => downloadBadge(L)}>Download badge</button>
      </div>
      <div className="row wrap">
        <button className="btn btn-ghost" onClick={onPlan}>Build my plan →</button>
        <button className="link" onClick={() => setAnswers([])}>Retake test</button>
      </div>
    </section>
  )
}

function BadgeCard({ level }: { level: (typeof LEVELS)[number] }) {
  return (
    <div className="badge" aria-label={`MAMA ${level.n} ${level.title}`}>
      <div className="badge-top">MAMA’S SKILL · LEVEL CHECK</div>
      <div className="badge-n">MAMA {level.n}</div>
      <div className="badge-title">{level.title}</div>
      <div className="badge-scale">
        {LEVELS.map((l) => <span key={l.n} className={l.n <= level.n ? 'on' : ''} />)}
      </div>
      <div className="badge-next">Next: {level.milestone}</div>
    </div>
  )
}

function downloadBadge(L: (typeof LEVELS)[number]) {
  const W = 1080
  const H = 1080
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#FAF9F6'
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = '#111827'
  ctx.lineWidth = 6
  ctx.strokeRect(60, 60, W - 120, H - 120)
  ctx.fillStyle = '#111827'
  ctx.font = '600 34px system-ui, sans-serif'
  ctx.fillText('MAMA’S SKILL · LEVEL CHECK', 120, 170)
  ctx.fillStyle = '#15803D'
  ctx.font = '900 200px system-ui, sans-serif'
  ctx.fillText(`MAMA ${L.n}`, 110, 420)
  ctx.fillStyle = '#111827'
  ctx.font = '800 80px system-ui, sans-serif'
  ctx.fillText(L.title, 120, 530)
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i <= L.n ? '#15803D' : '#E5E3DC'
    ctx.fillRect(120 + i * 140, 600, 120, 28)
  }
  ctx.fillStyle = '#111827'
  ctx.font = '500 42px system-ui, sans-serif'
  wrap(ctx, `Next: ${L.milestone}`, 120, 730, W - 240, 56)
  ctx.font = '600 34px system-ui, sans-serif'
  ctx.fillStyle = '#15803D'
  ctx.fillText('What’s your level? ' + (SITE_URL.replace(/^https?:\/\//, '') || 'Mama’s Skill'), 120, 940)
  const a = document.createElement('a')
  a.download = `mama-${L.n}-badge.png`
  a.href = c.toDataURL('image/png')
  a.click()
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(' ')
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y)
      line = w
      y += lh
    } else line = test
  }
  ctx.fillText(line, x, y)
}

/* ---------------- Tab 3: FOMO Filter ---------------- */

function FomoFilter({ level, onTest }: { level: number | null; onTest: () => void }) {
  const [text, setText] = useState('')
  const [res, setRes] = useState<FomoResult | null>(null)
  const [asked, setAsked] = useState('')
  const { copied, copy } = useCopy()
  const examples = useMemo(() => ['github.com/someone/ai-agent-framework', 'What is MCP?', 'Canva', 'AI trading bot guaranteed 300% profit', 'API key'], [])

  const run = (v: string) => {
    if (!v.trim()) return
    setText(v)
    setAsked(v)
    setRes(fomoFilter(v, level))
  }

  return (
    <section className="panel narrow">
      <form className="goal-form" onSubmit={(e) => { e.preventDefault(); run(text) }}>
        <label htmlFor="link" className="sr-only">Link or word</label>
        <input id="link" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste a confusing link, AI tool name, or tech word…" />
        <button className="btn btn-primary" type="submit">Translate</button>
      </form>
      <div className="chips">
        {examples.map((e) => <button key={e} className="chip" onClick={() => run(e)}>{e}</button>)}
      </div>
      <p className="muted small">
        {level === null ? <>Verdicts assume a beginner. <button className="link" onClick={onTest}>Take the Mama Test</button> for answers matched to your level.</> : <>Verdicts matched to your level: MAMA {level}.</>}
      </p>

      {res && (
        <div className="fomo">
          <div className="card">
            <div className="card-label">What it actually does</div>
            <p>{res.what}</p>
          </div>
          <div className={`card verdict v-${res.verdict.replace(' ', '-').toLowerCase()}`}>
            <div className="card-label">Verdict for your level</div>
            <div className="verdict-word">{res.verdict}</div>
            <p>{res.why}</p>
          </div>
          <div className="card">
            <div className="card-label">Your next click</div>
            <p>{res.next}</p>
          </div>
          <div className="row wrap">
            <button className="btn btn-ghost" onClick={() => copy(fomoPrompt(asked, level), 'f')}>{copied === 'f' ? 'Copied ✓' : 'Ask AI for a deeper read (copy)'}</button>
            <a className="btn btn-ghost" href={`https://chatgpt.com/?q=${encodeURIComponent(fomoPrompt(asked, level))}`} target="_blank" rel="noreferrer">Open in ChatGPT</a>
          </div>
        </div>
      )}
    </section>
  )
}

function GithubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}
