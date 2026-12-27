import { liveQuery } from 'dexie'
import { create } from 'zustand'
import type { GameAction, GameEvent, Player, Routine } from '../shared/types'
import { cloud, configured, download, synchronize } from './cloud'
import { append, guest, openSave, read, type Save } from './database'
import { exportSave, playable, readSave, record, restoreEntry, type Entry } from './history'

interface Store {
  events: GameEvent[]
  canChooseStarters: boolean
  ready: boolean
  error: string | null
  email: string | null
  configured: boolean
  syncing: boolean
  initialize(): Promise<void>
  startAdventure(player: Player, routines: Routine[]): Promise<void>
  dispatch(action: GameAction): Promise<void>
  signIn(email: string, password: string): Promise<void>
  signUp(email: string, password: string): Promise<void>
  signOut(): Promise<void>
  sync(): Promise<void>
  exportSave(): string
  restore(json: string): Promise<void>
  clearError(): void
}

type Account = { id: string; email?: string }
let active = guest
let lastVersion = ''
let subscription: { unsubscribe(): void } | undefined
let initialization: Promise<void> | undefined
let switching: { owner: string; job: Promise<void> } | undefined
let syncing: Promise<void> | undefined
let syncRequested = false

function version(save: Save) {
  return save.log.length + '/' + save.log[save.log.length - 1].id
}

function profile(save: Save) {
  return {
    events: playable(save.log),
    canChooseStarters: save.owner === guest && save.log.length === 1,
  }
}

function publish(save: Save | undefined) {
  if (!save || save.owner !== active || version(save) === lastVersion) return
  lastVersion = version(save)
  useGameStore.setState(profile(save))
}

function syncInBackground() {
  if (active !== guest && navigator.onLine) void sync().catch(() => {
    // A later foreground, network or timer event retries the persisted log.
  })
}

async function runSync() {
  useGameStore.setState({ syncing: true })
  try {
    do {
      syncRequested = false
      const owner = active
      if (owner === guest) return
      await synchronize(owner)
      publish(await read(owner))
      if (active === owner) useGameStore.setState({ error: null })
    } while (syncRequested)
  } catch {
    const message = 'Sync interrupted. Progress is saved on this device and will retry.'
    if (active !== guest) useGameStore.setState({ error: message })
    throw new Error(message)
  } finally {
    useGameStore.setState({ syncing: false })
    syncing = undefined
  }
}

function sync(): Promise<void> {
  if (active === guest) return Promise.resolve()
  if (syncing) {
    syncRequested = true
    return syncing
  }
  syncing = runSync()
  return syncing
}

async function openProfile(owner: string, email: string | null) {
  const cached = await read(owner)
  const remote = owner !== guest && !cached ? await download(owner) : []
  const save = cached ?? await openSave(owner, remote)
  if (switching?.owner !== owner) return
  subscription?.unsubscribe()
  active = owner
  lastVersion = version(save)
  useGameStore.setState({ ...profile(save), email, ready: true, error: null })
  subscription = liveQuery(() => read(owner)).subscribe(publish)
  syncInBackground()
}

function activate(user: Account | null) {
  const owner = user?.id ?? guest
  if (switching?.owner === owner) return switching.job
  if (!switching && owner === active && useGameStore.getState().ready) return Promise.resolve()
  const job = openProfile(owner, user?.email ?? null).finally(() => {
    if (switching?.job === job) switching = undefined
  })
  switching = { owner, job }
  return job
}

async function initialize() {
  if (!configured) return activate(null)
  const { data } = await cloud().auth.getSession()
  try {
    await activate(data.session?.user ?? null)
  } catch (error) {
    await activate(null)
    throw error
  }
  // Defer work until Supabase releases its internal auth lock.
  cloud().auth.onAuthStateChange((event, session) => {
    if (event !== 'SIGNED_OUT' && event !== 'SIGNED_IN') return
    setTimeout(() => {
      void activate(session?.user ?? null).catch(() => {
        useGameStore.setState({ error: 'Could not open the account save. Please reconnect and try again.' })
      })
    }, 0)
  })
  window.addEventListener('online', syncInBackground)
  window.addEventListener('focus', syncInBackground)
  window.setInterval(() => {
    if (!document.hidden) syncInBackground()
  }, 60_000)
}

async function saveEntry(build: (last: Entry, count: number) => Entry) {
  if (!useGameStore.getState().ready || switching) throw new Error('Wait for your save to finish loading.')
  const owner = active
  const save = await append(owner, build)
  publish(save)
  syncInBackground()
}

export const useGameStore = create<Store>((set, get) => ({
  events: [],
  canChooseStarters: false,
  ready: false,
  error: null,
  email: null,
  configured,
  syncing: false,
  initialize() {
    initialization ??= initialize().catch(error => {
      initialization = undefined
      set({ error: 'Could not open your save. Check browser storage and try again.' })
      throw error
    })
    return initialization
  },
  async startAdventure(player, routines) {
    if (active !== guest) throw new Error('You already have an account save.')
    await saveEntry((last, count) => {
      if (count !== 1 || !('action' in last) || last.action.type !== 'init') {
        throw new Error('Your adventure has already started.')
      }
      return restoreEntry([record({ type: 'init', player, routines }, last)], last)
    })
  },
  dispatch(action) {
    return saveEntry(last => record(action, last))
  },
  async signIn(email, password) {
    const { data, error } = await cloud().auth.signInWithPassword({ email, password })
    if (error) throw error
    await activate(data.user)
  },
  async signUp(email, password) {
    const { data, error } = await cloud().auth.signUp({
      email, password, options: { emailRedirectTo: window.location.origin },
    })
    if (error) throw error
    if (data.session) await activate(data.session.user)
  },
  async signOut() {
    const { error } = await cloud().auth.signOut({ scope: 'local' })
    if (error) throw error
    await activate(null)
  },
  sync,
  exportSave: () => exportSave(get().events),
  async restore(json) {
    const replacement = readSave(json)
    await saveEntry(last => restoreEntry(replacement, last))
  },
  clearError: () => set({ error: null }),
}))
