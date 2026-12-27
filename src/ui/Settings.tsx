import { useState } from 'react'
import { Download, Music, RefreshCw, RotateCcw, Upload, Volume2 } from 'lucide-react'
import { useGameStore } from '../platform'
import { localDate } from './common'
import { getVolume, musicEnabled, playEffect, setMusic, setSound, setVolume, soundEnabled, type Channel } from './sounds'

function VolumeControl({ channel, enabled, toggle }: {
  channel: Channel
  enabled: boolean
  toggle: (enabled: boolean) => void
}) {
  const [level, setLevel] = useState(() => getVolume(channel))
  const title = channel === 'music' ? 'Background music' : 'Sound effects'
  const Icon = channel === 'music' ? Music : Volume2
  return <div className="volume-control">
    <label className="between">
      <span className="flex items-center gap-2"><Icon size={17} aria-hidden="true" />{title}</span>
      <input type="checkbox" checked={enabled} onChange={event => toggle(event.target.checked)} />
    </label>
    <div className="volume-row">
      <input type="range" min="0" max="100" step="1" disabled={!enabled}
        aria-label={title + ' volume'} aria-valuetext={level + '%'} value={level}
        onChange={event => {
          const next = event.target.valueAsNumber
          setLevel(next)
          setVolume(channel, next)
        }} />
      <span aria-hidden="true">{level}%</span>
    </div>
  </div>
}

function downloadBackup(json: string) {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'lifequest-' + localDate() + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Settings({ motion, changeMotion, replayIntro }: {
  motion: string
  changeMotion: (next: string) => void
  replayIntro?: () => void
}) {
  const store = useGameStore()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [sound, changeSound] = useState(soundEnabled)
  const [music, changeMusic] = useState(musicEnabled)
  const [newAccount, setNewAccount] = useState(false)
  const [file, setFile] = useState<File>()
  async function perform(task: () => Promise<void>, success: string) {
    setBusy(true)
    setMessage('')
    store.clearError()
    try {
      await task()
      setMessage(success)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Please try again.')
    } finally {
      setBusy(false)
    }
  }
  return <div className="stack">
    <div className="effect-settings">
      <VolumeControl channel="music" enabled={music} toggle={next => {
        setMusic(next)
        changeMusic(next)
      }} />
      <VolumeControl channel="effects" enabled={sound} toggle={next => {
        setSound(next)
        changeSound(next)
      }} />
      <label className="between">Animations
        <select value={motion} onChange={e => changeMotion(e.target.value)}>
          <option value="on">On</option>
          <option value="off">Off</option>
        </select>
      </label>
      <div className="effect-actions">
        <button className="secondary" disabled={!sound} onClick={() => playEffect('complete')}>
          <Volume2 size={17} />Test sound
        </button>
        <button className="secondary" onClick={replayIntro} disabled={busy || !replayIntro}>
          <RotateCcw size={16} />Replay intro
        </button>
      </div>
    </div>
    <h3>Account & sync</h3>
    {!store.configured ? <p>Guest mode · Saved on this device. Cloud sync needs a configured Supabase project.</p>
      : store.email ? <>
        <p>{store.email}</p>
        <div className="between">
          <button className="secondary" disabled={busy || store.syncing}
            onClick={() => perform(store.sync, 'Sync complete.')}>
            <RefreshCw size={16} />{store.syncing ? 'Syncing…' : 'Sync now'}</button>
          <button className="link" disabled={busy} onClick={() => perform(store.signOut, 'Signed out.')}>Sign out</button>
        </div>
      </> : <form className="stack" onSubmit={e => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const credentials: [string, string] = [String(data.get('email')).trim(), String(data.get('password'))]
        void perform(() => newAccount ? store.signUp(...credentials) : store.signIn(...credentials),
          newAccount ? 'Account created. Check your email if confirmation is required.' : 'Signed in.')
      }}>
        <p>Guest mode · Sign in to sync your progress. A new account starts with this device’s adventure.</p>
        <label>Email<input type="email" required name="email" autoComplete="email" /></label>
        <label>Password<input type="password" required minLength={8} name="password"
          autoComplete={newAccount ? 'new-password' : 'current-password'} /></label>
        <div className="between">
          <button className="primary" disabled={busy}>{newAccount ? 'Create account' : 'Sign in'}</button>
          <button className="link" type="button" onClick={() => setNewAccount(!newAccount)}>
            {newAccount ? 'Sign in instead' : 'Create account'}</button>
        </div>
      </form>}
    <hr />
    <h3>Backup & restore</h3>
    <div className="backup-actions">
      <button className="secondary" onClick={() => downloadBackup(store.exportSave())}><Download size={16} />Export save</button>
      <label className="secondary file"><Upload size={16} />Import save
        <input type="file" accept=".json,application/json" onChange={e => {
          setFile(e.target.files?.[0])
          e.target.value = ''
        }} /></label>
    </div>
    {file && <>
      <p>Replace your current progress with {file.name}? Export your current save first if you want to keep it.</p>
      <div className="between">
        <button className="primary" disabled={busy} onClick={() => perform(async () => {
          await store.restore(await file.text())
          setFile(undefined)
        }, 'Save restored.')}>Restore save</button>
        <button className="link" disabled={busy} onClick={() => setFile(undefined)}>Cancel</button>
      </div>
    </>}
    {(message || store.error) && <p role="status">{message || store.error}</p>}
    <hr />
    <details><summary>Install LifeQuest</summary>
      <p>On iPhone, open the hosted app in Safari and choose Share → Add to Home Screen. On Android or desktop, use Install in your browser menu.</p>
    </details>
  </div>
}
