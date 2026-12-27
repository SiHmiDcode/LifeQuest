import Dexie, { type Table } from 'dexie'
import { merge, newGame, type Entry } from './history'

export const guest = 'guest'
export interface Save {
  owner: string
  log: Entry[]
}

const db = new Dexie('LifeQuest') as Dexie & { saves: Table<Save, string> }
db.version(1).stores({ saves: 'owner' })

export function read(owner: string) {
  return db.saves.get(owner)
}

// Reads and writes share one transaction, including across tabs. A signed-in
// user takes ownership of the guest log only when the cloud account is empty.
export function openSave(owner: string, remote: Entry[] = []) {
  return db.transaction('rw', db.saves, async () => {
    const cached = await read(owner)
    if (cached) return cached
    let log = remote
    if (owner !== guest && !remote.length) {
      const localGuest = await read(guest)
      if (localGuest) {
        log = localGuest.log
        await db.saves.put({ owner: guest, log: [newGame()] })
      }
    }
    const save = { owner, log: log.length ? log : [newGame()] }
    await db.saves.add(save)
    return save
  })
}

export function append(owner: string, build: (last: Entry, count: number) => Entry) {
  return db.transaction('rw', db.saves, async () => {
    const save = await read(owner)
    if (!save) throw new Error('Your save is unavailable. Reopen LifeQuest to try again.')
    save.log.push(build(save.log[save.log.length - 1], save.log.length))
    await db.saves.put(save)
    return save
  })
}

export function reconcile(owner: string, remote: Entry[]) {
  return db.transaction('rw', db.saves, async () => {
    const saved = await read(owner)
    if (!saved) throw new Error('Open a local save before synchronizing.')
    const log = merge(saved.log, remote)
    if (log.length !== saved.log.length) await db.saves.put({ owner, log })
    return log
  })
}
