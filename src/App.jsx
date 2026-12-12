import { useState, useEffect } from 'react'
import { UI, TOPICS, SCENES, QUIZ } from './data'
import { Compiler, Regex, Fsm, Validator, Nlp } from './Sims'

const SIMS = [Compiler, Regex, Fsm, Validator, Nlp]

function Win({ title, children, className = '' }) {
  return (<div className={'win ' + className}>
    <div className="bar-t"><span>{title}</span><b>_ □ ✕</b></div><div className="win-b">{children}</div></div>)
}

function Video({ l }) {
  const [i, setI] = useState(0); const [play, setPlay] = useState(false)
  useEffect(() => {
    if (!play) return
    const t = setInterval(() => setI((x) => { if (x >= SCENES.length - 1) { setPlay(false); return x } return x + 1 }), 5000)
    return () => clearInterval(t)
  }, [play])
  const [ic, sub] = SCENES[i]
  return (<Win title="player.exe">
    <div className="tv"><div key={i} className="scene">{ic}</div><div className="sub">{sub[l]}</div></div>
    <div className="bar"><i style={{ width: ((i + 1) / SCENES.length) * 100 + '%' }} /></div>
    <div className="row">
      <button className="btn sm" onClick={() => setI(Math.max(0, i - 1))}>⏮</button>
      <button className="btn" onClick={() => { if (i >= SCENES.length - 1) setI(0); setPlay(!play) }}>{play ? '⏸ Pause' : '▶ Play'}</button>
      <button className="btn sm" onClick={() => setI(Math.min(SCENES.length - 1, i + 1))}>⏭</button>
      <span className="hint">{i + 1}/{SCENES.length}</span></div>
  </Win>)
}

function Quiz({ l }) {
  const [q, setQ] = useState(0); const [a, setA] = useState(null); const [sc, setSc] = useState(0); const [end, setEnd] = useState(false)
  if (end) return (<Win title="score.exe"><div className="center"><div className="big">{sc}/{QUIZ.length}</div>
    <p>{UI.score[l]} · {sc === QUIZ.length ? '🏆 Perfect!' : sc >= QUIZ.length / 2 ? '🌟 Nice!' : '💪 Keep going!'}</p>
    <button className="btn" onClick={() => { setQ(0); setA(null); setSc(0); setEnd(false) }}>{UI.again[l]}</button></div></Win>)
  const [qq, opts, ans, ex] = QUIZ[q]
  const pick = (i) => { if (a !== null) return; setA(i); if (i === ans) setSc(sc + 1) }
  return (<Win title={`quiz.exe — ${q + 1}/${QUIZ.length}`}>
    <h3>{qq[l]}</h3>
    {opts.map((o, i) => <button key={i} className={'opt' + (a !== null ? (i === ans ? ' right' : i === a ? ' wrongo' : '') : '')} onClick={() => pick(i)}>{o[l]}</button>)}
    {a !== null && <div className="expl"><b>{a === ans ? UI.right[l] : UI.wrong[l]}</b> {ex[l]}
      <div><button className="btn" onClick={() => { if (q + 1 >= QUIZ.length) setEnd(true); else { setQ(q + 1); setA(null) } }}>{q + 1 >= QUIZ.length ? UI.finish[l] : UI.next[l]}</button></div></div>}
    <p className="hint">Score: {sc}</p>
  </Win>)
}

export default function App() {
  const [l, setL] = useState(0); const [open, setOpen] = useState(0); const [tab, setTab] = useState(0)
  const Sim = SIMS[tab]
  useEffect(() => { document.documentElement.lang = l ? 'en' : 'id' }, [l])
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  return (<>
    <nav>
      <span className="logo">💖 BEYOND AUTOMATA</span>
      <div className="links">{UI.ids.map((id, i) => <a key={id} href={'#' + id} onClick={(e) => { e.preventDefault(); go(id) }}>{UI.nav[i][l]}</a>)}</div>
      <button className="lang" onClick={() => setL(1 - l)} aria-label="language">{l ? 'EN ▸ ID' : 'ID ▸ EN'}</button>
    </nav>

    <header id="home" className="hero">
      <span className="sticker s1">✦ Y2K</span><span className="sticker s2">💿</span><span className="sticker s3">★ NJ</span>
      <Win title="beyond_automata.exe" className="tilt">
        <h1>Beyond<br />Automata</h1>
        <h2>The Real World of Formal Language</h2>
        <p>{UI.tagline[l]}</p>
        <button className="btn" onClick={() => go('topics')}>{UI.start[l]}</button>
        <div className="id-card">
          <b>Afifah Shafira Putri Meima</b><br />NIM: D121251063<br />Teknik Informatika C</div>
      </Win>
    </header>

    <section id="topics"><h2 className="title">{UI.topicsT[l]}</h2>
      <div className="grid">{TOPICS.map(([ic, t, w, e, y], i) => (
        <article key={i} className={'card c' + (i % 3) + (open === i ? ' open' : '')}>
          <button className="card-h" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            <span className="ico">{ic}</span><span>{t[l]}</span><span>{open === i ? '−' : '+'}</span></button>
          {open === i && <div className="card-b">
            <h4>⚙️ {UI.what[l]}</h4><p>{w[l]}</p>
            <h4>🌍 {UI.ex[l]}</h4><p>{e[l]}</p>
            <h4>🚀 {UI.why[l]}</h4><p>{y[l]}</p>
            <button className="btn sm" onClick={() => { setTab(Math.min(i === 0 ? 0 : i === 1 ? 0 : i === 2 ? 1 : i === 3 ? 2 : i === 4 ? 4 : 3, 4)); go('lab') }}>🧪 {UI.labT[l]}</button></div>}
        </article>))}</div></section>

    <section id="lab"><h2 className="title">{UI.labT[l]}</h2>
      <div className="tabs">{UI.tabs.map((t, i) => <button key={i} className={'btn sm' + (i === tab ? ' on' : '')} onClick={() => setTab(i)}>{t[l]}</button>)}</div>
      <Win title={UI.tabs[tab][1] + '.lab'}><Sim l={l} /></Win></section>

    <section id="video"><h2 className="title">{UI.videoT[l]}</h2><Video l={l} /></section>
    <section id="quiz"><h2 className="title">{UI.quizT[l]}</h2><Quiz l={l} /></section>

    <footer><p>{UI.foot[l]}</p>
      <p><b>Afifah Shafira Putri Meima</b> · NIM D121251063 · Teknik Informatika C</p></footer>
  </>)
}
