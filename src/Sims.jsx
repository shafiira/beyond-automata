import { useState } from 'react'
const L = (l, a, b) => (l === 0 ? a : b)

/* 1. Compiler: lexer + recursive-descent parser */
const parse = (t) => {
  let i = 0
  const E = () => { let l = Tm(); while (t[i] === '+' || t[i] === '-') { const o = t[i++]; const r = Tm(); l = `(${o} ${l} ${r})` } return l }
  const Tm = () => { let l = F(); while (t[i] === '*' || t[i] === '/') { const o = t[i++]; const r = F(); l = `(${o} ${l} ${r})` } return l }
  const F = () => { const x = t[i++]; if (x === '(') { const v = E(); if (t[i++] !== ')') throw 0; return v } if (/^(\d|[a-z_])/i.test(x || '')) return x; throw 0 }
  const r = E(); if (i < t.length) throw 0; return r
}
const kind = (x) => (/^\d/.test(x) ? 'NUM' : /^[a-z_]/i.test(x) ? 'ID' : /^[+\-*/]$/.test(x) ? 'OP' : /^[()]$/.test(x) ? 'PAREN' : 'ERR')
export function Compiler({ l }) {
  const [s, setS] = useState('3 + 4 * (2 - 1)')
  const toks = s.match(/\d+\.?\d*|[a-z_]\w*|[+\-*/()]|\S/gi) || []
  let ast = null
  try { ast = parse(toks) } catch { ast = null }
  return (<div>
    <p>{L(l, 'Ketik ekspresi. Lexer memecahnya jadi token, parser memeriksa grammar & membuat pohon.', 'Type an expression. The lexer splits it into tokens, the parser checks grammar & builds a tree.')}</p>
    <input value={s} onChange={(e) => setS(e.target.value)} aria-label="expression" />
    <h4>1) Lexer → tokens</h4>
    <div className="chips">{toks.map((t, i) => <span key={i} className={'chip ' + kind(t)}>{t}<small>{kind(t)}</small></span>)}</div>
    <h4>2) Parser → {L(l, 'pohon (notasi prefix)', 'tree (prefix notation)')}</h4>
    <code className={ast ? 'ok' : 'bad'}>{ast ?? L(l, '❌ Syntax error: grammar tidak valid', '❌ Syntax error: invalid grammar')}</code>
    <p className="hint">Grammar: E → T (+|-) T … · T → F (*|/) F … · F → num | id | ( E )</p>
  </div>)
}

/* 2. Regex playground */
const PRE = [['Email', '[\\w.]+@[\\w.]+\\.[a-z]{2,}', 'Hubungi a.fira@mail.com atau info@unhas.ac.id ya! / Contact a.fira@mail.com or info@unhas.ac.id!'],
  ['HP / Phone', '(\\+62|0)8\\d{8,11}', 'WA: 081234567890, +6281355512345, telp 0411-123.'],
  ['#hashtag', '#\\w+', 'Belajar #automata itu seru, #regex juga! #Y2K']]
export function Regex({ l }) {
  const [p, setP] = useState(PRE[0][1]); const [t, setT] = useState(PRE[0][2])
  let out = null, n = 0
  try {
    const re = new RegExp(p, 'g'); out = []; let last = 0, m, g = 0
    while ((m = re.exec(t)) && g++ < 200) {
      if (!m[0]) { re.lastIndex++; continue }
      out.push(t.slice(last, m.index), <mark key={g}>{m[0]}</mark>); last = m.index + m[0].length; n++
    }
    out.push(t.slice(last))
  } catch { out = null }
  return (<div>
    <p>{L(l, 'Regex diubah mesin menjadi automata yang memindai teks. Coba pola sendiri!', 'The engine turns a regex into an automaton that scans text. Try your own pattern!')}</p>
    <div className="row">{PRE.map(([n, pp, tt]) => <button key={n} className="btn sm" onClick={() => { setP(pp); setT(tt) }}>{n}</button>)}</div>
    <label>Regex</label><input value={p} onChange={(e) => setP(e.target.value)} />
    <label>{L(l, 'Teks', 'Text')}</label><textarea rows={3} value={t} onChange={(e) => setT(e.target.value)} />
    <div className="result">{out ? out : <span className="bad">{L(l, 'Regex tidak valid', 'Invalid regex')}</span>}</div>
    <p className="hint">{out ? `${n} ${L(l, 'kecocokan', 'matches')}` : ''}</p>
  </div>)
}

/* 3. DFA stepper */
const DFAS = {
  even: { name: ['Jumlah "1" genap', 'Even number of "1"s'], start: 'E', acc: ['E'], t: { E: { 0: 'E', 1: 'O' }, O: { 0: 'O', 1: 'E' } } },
  end01: { name: ['Berakhir dengan "01"', 'Ends with "01"'], start: 'A', acc: ['C'], t: { A: { 0: 'B', 1: 'A' }, B: { 0: 'B', 1: 'C' }, C: { 0: 'B', 1: 'A' } } },
}
export function Fsm({ l }) {
  const [k, setK] = useState('even'); const [w, setW] = useState('1101'); const [p, setP] = useState(0)
  const d = DFAS[k]; const s = w.replace(/[^01]/g, '')
  const path = [d.start]; for (let i = 0; i < p && i < s.length; i++) path.push(d.t[path[i]][s[i]])
  const cur = path[path.length - 1]; const done = p >= s.length
  return (<div>
    <p>{L(l, 'Automata membaca string satu simbol demi satu. Tekan Step dan lihat state berpindah!', 'The automaton reads a string one symbol at a time. Press Step and watch the state change!')}</p>
    <div className="row">{Object.entries(DFAS).map(([id, v]) => <button key={id} className={'btn sm' + (id === k ? ' on' : '')} onClick={() => { setK(id); setP(0) }}>{v.name[l]}</button>)}</div>
    <label>{L(l, 'String biner', 'Binary string')}</label>
    <input value={w} onChange={(e) => { setW(e.target.value); setP(0) }} />
    <div className="states">{Object.keys(d.t).map((q) => <div key={q} className={'state' + (q === cur ? ' cur' : '') + (d.acc.includes(q) ? ' acc' : '')}>{q}{q === d.start && <small>start</small>}</div>)}</div>
    <div className="tape">{[...s].map((c, i) => <span key={i} className={i < p ? 'read' : i === p ? 'head' : ''}>{c}</span>)}</div>
    <p className="hint">{path.join(' → ')}</p>
    <div className="row"><button className="btn" disabled={done} onClick={() => setP(p + 1)}>Step ▶</button><button className="btn sm" onClick={() => setP(0)}>Reset</button></div>
    {done && <p className={d.acc.includes(cur) ? 'ok' : 'bad'}>{d.acc.includes(cur) ? L(l, '✅ DITERIMA (berakhir di state akhir)', '✅ ACCEPTED (ended in an accepting state)') : L(l, '❌ DITOLAK', '❌ REJECTED')}</p>}
  </div>)
}

/* 4. Input validation */
export function Validator({ l }) {
  const [v, setV] = useState('')
  const rules = [[/.{8,}/, L(l, 'Minimal 8 karakter', 'At least 8 characters')], [/[A-Z]/, L(l, 'Huruf besar', 'Uppercase letter')], [/[a-z]/, L(l, 'Huruf kecil', 'Lowercase letter')], [/\d/, L(l, 'Angka', 'A digit')], [/[^\w\s]/, L(l, 'Simbol (!@#…)', 'A symbol (!@#…)')]]
  const ok = rules.filter(([r]) => r.test(v)).length
  return (<div>
    <p>{L(l, 'Setiap aturan adalah pola (regex) yang harus cocok dengan input. Coba juga ketik <script>.', 'Each rule is a pattern (regex) the input must match. Also try typing <script>.')}</p>
    <input value={v} onChange={(e) => setV(e.target.value)} placeholder="Password…" />
    <ul className="rules">{rules.map(([r, n]) => <li key={n} className={r.test(v) ? 'ok' : 'bad'}>{r.test(v) ? '✅' : '⬜'} {n}</li>)}</ul>
    <div className="bar"><i style={{ width: ok * 20 + '%' }} /></div>
    {/[<>]/.test(v) && <p className="bad">⚠️ {L(l, 'Karakter < > terdeteksi: berpotensi XSS, harus di-escape/ditolak!', 'Characters < > detected: possible XSS, must be escaped/rejected!')}</p>}
  </div>)
}

/* 5. Tiny CFG for NLP */
const LEX = { the: 'Det', a: 'Det', cat: 'N', dog: 'N', robot: 'N', fish: 'N', eats: 'V', sees: 'V', chases: 'V' }
export function Nlp({ l }) {
  const [s, setS] = useState('the cat chases a robot')
  const w = s.toLowerCase().trim().split(/\s+/).filter(Boolean); const c = w.map((x) => LEX[x] || '?')
  const good = c.join(' ') === 'Det N V Det N'
  return (<div>
    <p>{L(l, 'Grammar mini: S → NP VP · NP → Det N · VP → V NP. Apakah kalimatmu valid?', 'Mini grammar: S → NP VP · NP → Det N · VP → V NP. Is your sentence valid?')}</p>
    <input value={s} onChange={(e) => setS(e.target.value)} />
    <div className="row">{['the dog sees a fish', 'cat the eats a fish', 'a robot chases the cat'].map((x) => <button key={x} className="btn sm" onClick={() => setS(x)}>{x}</button>)}</div>
    <div className="chips">{w.map((x, i) => <span key={i} className={'chip ' + (c[i] === '?' ? 'ERR' : 'ID')}>{x}<small>{c[i]}</small></span>)}</div>
    <code className={good ? 'ok' : 'bad'}>{good ? `S( NP(${w[0]} ${w[1]}) VP(${w[2]} NP(${w[3]} ${w[4]})) )` : L(l, '❌ Tidak sesuai grammar (urutan harus Det N V Det N)', '❌ Does not fit the grammar (order must be Det N V Det N)')}</code>
    <p className="hint">{L(l, 'Kata dikenal:', 'Known words:')} {Object.keys(LEX).join(', ')}</p>
  </div>)
}
