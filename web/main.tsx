import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  bindRecipientCards, maxBundleBytes, openBrief, parseBundle, readDecryptionSeed,
  sealForDiana, sealForLocalDemo, serializeBundle, splitIncident,
} from '../src/bundle.mjs'
import { fieldLimits } from '../src/incident.mjs'
import example from '../examples/incident.json'
import directoryUrl from '../config/diana-recipients.json?url'
import { createDemoIdentity, downloadText, errorText, readDemoCard, readLocalFile, roleNames, roles } from './files'
import type { Role } from './files'
import './style.css'

const labels = {
  reference: 'Incident reference', nextUpdate: 'Next update', system: 'Affected system',
  recovery: 'Recovery task', customerMessage: 'Approved customer message',
}
type Field = keyof typeof labels
const tabs = ['Compose', 'Open a brief', 'Demo keys', 'Rehearse'] as const
type Tab = typeof tabs[number]

function FileField({ label, onFile, seed = false }: {
  label: string; onFile: (file: File | null) => void; seed?: boolean
}) {
  return <label className="field"><span>{label}</span><input type="file"
    accept={seed ? '.seed,.txt,text/plain' : '.json,application/json'}
    onChange={event => onFile(event.currentTarget.files?.[0] ?? null)} /></label>
}

function Brief({ title, values }: { title: string; values: Record<string, string> }) {
  return <section aria-label={title} className="brief"><h3>{title}</h3><dl>
    {Object.entries(values).map(([key, value]) => <React.Fragment key={key}>
      <dt>{labels[key as Field]}</dt><dd>{value}</dd>
    </React.Fragment>)}
  </dl></section>
}

// Any change to the inputs, or leaving the page, invalidates an in-flight read.
function useRevision() {
  const revision = useRef(0)
  useEffect(() => () => { revision.current++ }, [])
  return revision
}

async function sealWithTeamDirectory(draft: typeof example, it: string, support: string) {
  const response = await fetch(directoryUrl, { signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error('Could not load the team’s recipient directory.')
  const directory = await response.json()
  if (!directory?.it || !directory?.support) throw new Error('The team must set both addresses in config/diana-recipients.json before using Diana.')
  return sealForDiana(draft, bindRecipientCards(directory, { it: JSON.parse(it), support: JSON.parse(support) }))
}

function Composer({ showKeys, draft, setDraft }: {
  showKeys: () => void; draft: typeof example; setDraft: React.Dispatch<React.SetStateAction<typeof example>>
}) {
  const [mode, setMode] = useState('demo')
  const [files, setFiles] = useState<Record<Role, File | null>>({ it: null, support: null })
  const [output, setOutput] = useState<{ name: string; text: string } | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const revision = useRevision()
  let preview: ReturnType<typeof splitIncident> | undefined
  try { preview = splitIncident(draft) } catch { /* Incomplete drafts have no sealed preview. */ }

  function invalidate() {
    revision.current++
    setOutput(null)
    setError('')
    setBusy(false)
  }
  function setModeAndClear(value: string) {
    invalidate()
    setMode(value)
    setFiles({ it: null, support: null })
  }
  function field(name: Field, multiline = false) {
    const props = {
      required: true, maxLength: fieldLimits[name], value: draft[name],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = event.currentTarget.value
        invalidate()
        setDraft(previous => ({ ...previous, [name]: value }))
      },
    }
    return <label className="field"><span>{labels[name]}</span>{multiline
      ? <textarea {...props} rows={3} /> : <input {...props} />}</label>
  }
  async function prepare(event: React.FormEvent) {
    event.preventDefault()
    invalidate()
    const attempt = revision.current
    setBusy(true)
    try {
      const [it, support] = await Promise.all(roles.map(role => readLocalFile(files[role], 32768)))
      const bundle = mode === 'demo'
        ? await sealForLocalDemo(draft, { it: readDemoCard(it, 'it'), support: readDemoCard(support, 'support') })
        : await sealWithTeamDirectory(draft, it, support)
      if (attempt === revision.current) {
        setOutput({ name: `splitbrief-${bundle.id}.json`, text: serializeBundle(bundle) })
      }
    } catch (err) {
      if (attempt === revision.current) setError(errorText(err))
    } finally {
      if (attempt === revision.current) setBusy(false)
    }
  }
  return <>
    <header className="page-head"><h1>Compose an incident brief</h1>
      <p>Give IT and Support their own instructions in one encrypted file.</p></header>
    <div className="workspace"><form onSubmit={prepare} className="panel">
      <section><h2>Incident details</h2><div className="pair">{field('reference')}{field('nextUpdate')}</div></section>
      <section><h2>IT instructions</h2>{field('system')}{field('recovery', true)}</section>
      <section><h2>Support instructions</h2>{field('customerMessage', true)}</section>
      <section><h2>Recipients</h2>
        <label className="field"><span>Key source</span>
          <select value={mode} onChange={e => setModeAndClear(e.target.value)}>
            <option value="demo">Local demo keys</option><option value="diana">Diana testnet registry</option>
          </select></label>
        {mode === 'demo' ? <p>Use a public card from each recipient. <button type="button" className="link" onClick={showKeys}>Create demo keys</button></p>
          : <p>Each signed card must match its assigned address in the team’s directory and the keys on Diana.</p>}
        <div className="pair" key={mode}>{roles.map(role => <FileField key={role} label={`${roleNames[role]} public card`}
          onFile={file => { invalidate(); setFiles(previous => ({ ...previous, [role]: file })) }} />)}</div>
      </section>
      <div className="actions"><button className="primary" disabled={busy || !preview || !files.it || !files.support}>{busy ? 'Sealing…' : 'Seal both briefs'}</button>
        {output && <button type="button" onClick={() => downloadText(output.name, output.text)}>Download bundle</button>}</div>
      {output && <p role="status">Both briefs are sealed. The same file goes to both recipients.</p>}
      {error && <p role="alert">{error}</p>}
    </form>
    <aside className="preview" aria-label="Recipient previews"><h2>Recipient previews</h2>
      {preview ? <><Brief title="IT preview" values={preview.it} /><Brief title="Support preview" values={preview.support} /></>
        : <p>Complete the five fields to preview both briefs.</p>}</aside></div>
  </>
}

function Reader() {
  const [role, setRole] = useState<Role>('support')
  const [bundleFile, setBundleFile] = useState<File | null>(null)
  const [seedFile, setSeedFile] = useState<File | null>(null)
  const [result, setResult] = useState<Record<string, string> | null>(null)
  const [error, setError] = useState('')
  const revision = useRevision()
  function clear() { revision.current++; setResult(null); setError('') }
  async function read(event: React.FormEvent) {
    event.preventDefault()
    clear()
    const attempt = revision.current
    try {
      const [text, seed] = await Promise.all([readLocalFile(bundleFile, maxBundleBytes), readLocalFile(seedFile, 256)])
      const brief = openBrief(parseBundle(text), role, readDecryptionSeed(seed))
      if (attempt === revision.current) setResult(brief)
    } catch (err) {
      if (attempt === revision.current) setError(errorText(err))
    }
  }
  return <>
    <header className="page-head"><h1>Open a brief</h1><p>Use the shared bundle and your own decryption seed. Both files are read on this device.</p></header>
    <div className="workspace"><form onSubmit={read} className="panel">
      <FileField label="Incident bundle" onFile={file => { clear(); setBundleFile(file) }} />
      <FileField label="Decryption seed" seed onFile={file => { clear(); setSeedFile(file) }} />
      <label className="field"><span>Brief to open</span><select value={role} onChange={e => { clear(); setRole(e.target.value as Role) }}>
        {roles.map(r => <option key={r} value={r}>{roleNames[r]}</option>)}</select></label>
      <button className="primary" disabled={!bundleFile || !seedFile}>Open selected brief</button>
      {error && <p role="alert">{error}</p>}
    </form><aside className="preview"><h2>Decrypted content</h2>
      {result ? <Brief title={`${roleNames[role]} brief`} values={result} /> : <p>Your brief appears here when its key opens the file.</p>}
    </aside></div>
  </>
}

function DemoKeys() {
  const [role, setRole] = useState<Role>('it')
  const [identity, setIdentity] = useState<ReturnType<typeof createDemoIdentity> | null>(null)
  return <>
    <header className="page-head"><h1>Create demo keys</h1><p>Each recipient creates their own keys for a local rehearsal.</p></header>
    <section className="panel compact"><label className="field"><span>Your role</span>
      <select value={role} onChange={e => { setRole(e.target.value as Role); setIdentity(null) }}>
        {roles.map(r => <option key={r} value={r}>{roleNames[r]}</option>)}</select></label>
      <button className="primary" onClick={() => setIdentity(createDemoIdentity(role))}>Generate {roleNames[role]} keys</button>
      {identity && <section><h2>Your two files</h2><p>Share the public card with the incident lead. Keep the decryption seed on your device. Download both before leaving this page.</p>
        <div className="actions"><button onClick={() => downloadText(`splitbrief-${role}.public.json`, identity.publicCard)}>Download public card</button>
        <button onClick={() => downloadText(`splitbrief-${role}.seed`, identity.seed + '\n', 'text/plain')}>Download private seed</button></div></section>}
    </section>
  </>
}


function Rehearsal() {
  const [result, setResult] = useState<Record<Role, Record<string, string>> | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const revision = useRevision()

  async function run() {
    const attempt = ++revision.current
    setBusy(true)
    setResult(null)
    setError('')
    try {
      const it = createDemoIdentity('it')
      const support = createDemoIdentity('support')
      const sealed = await sealForLocalDemo(example, {
        it: readDemoCard(it.publicCard, 'it'), support: readDemoCard(support.publicCard, 'support'),
      })
      const bundle = parseBundle(serializeBundle(sealed))
      const itKey = readDecryptionSeed(it.seed)
      const supportKey = readDecryptionSeed(support.seed)
      const briefs = { it: openBrief(bundle, 'it', itKey), support: openBrief(bundle, 'support', supportKey) }
      function confirmWrongKey(role: Role, key: typeof itKey) {
        try {
          openBrief(bundle, role, key)
        } catch (failure) {
          if (failure instanceof Error && 'code' in failure && failure.code === 'NOT_A_RECIPIENT') return
          throw failure
        }
        throw new Error('A key unexpectedly opened the other brief.')
      }
      confirmWrongKey('it', supportKey)
      confirmWrongKey('support', itKey)
      if (attempt === revision.current) setResult(briefs)
    } catch (failure) {
      if (attempt === revision.current) setError(errorText(failure))
    } finally {
      if (attempt === revision.current) setBusy(false)
    }
  }

  return <>
    <header className="page-head"><h1>Rehearse the handoff</h1>
      <p>Seal a fictional incident and try both recipients’ temporary keys in this browser.</p></header>
    <div className="workspace"><section className="panel">
      <h2>Local rehearsal</h2>
      <p>The rehearsal creates one encrypted file in memory and tries each key against both briefs.</p>
      <button className="primary" disabled={busy} onClick={run}>{busy ? 'Running…' : 'Run sample handoff'}</button>
      {result && <p role="status">Each key opened its own brief. Both attempts to open the other brief were refused.</p>}
      {error && <p role="alert">{error}</p>}
    </section><aside className="preview">
      <h2>Decrypted briefs</h2>
      {result && <><Brief title="IT rehearsal brief" values={result.it} />
        <Brief title="Support rehearsal brief" values={result.support} /></>}
    </aside></div>
  </>
}

function App() {
  const [tab, setTab] = useState<Tab>('Compose')
  const [draft, setDraft] = useState({ ...example })
  return <><header className="bar"><div className="bar-inner">
    <a className="brand" href="./" aria-label="SplitBrief home"><span className="mark" aria-hidden="true" />SplitBrief</a>
    <nav aria-label="Workspace navigation">{tabs.map(name =>
      <button key={name} aria-current={tab === name ? 'page' : undefined} onClick={() => setTab(name)}>{name}</button>)}</nav>
  </div></header><main>{tab === 'Compose' ? <Composer showKeys={() => setTab('Demo keys')} draft={draft} setDraft={setDraft} /> :
    tab === 'Open a brief' ? <Reader /> : tab === 'Demo keys' ? <DemoKeys /> : <Rehearsal />}</main></>
}

createRoot(document.getElementById('root')!).render(<App />)
