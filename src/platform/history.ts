import { z } from 'zod'
import { categories, defaultPlayer, starters } from '../game'
import type { GameAction, GameEvent } from '../shared/types'

const hexColor = z.string().regex(/^#[a-f0-9]{6}$/i)
const player = z.strictObject({
  name: z.string().trim().min(1).max(100),
  appearance: z.strictObject({
    heroClass: z.enum(['Ranger', 'Warrior', 'Mage', 'Rogue']),
    skin: hexColor,
    hair: z.enum(['Short', 'Wavy', 'Long', 'Spiky']),
    hairColor: hexColor,
    outfit: hexColor,
    weapon: z.enum(['Bow', 'Sword', 'Staff', 'Daggers', 'None']),
    accessory: z.enum(['Scarf', 'Hood', 'Hat', 'None']),
    companion: z.enum(['Fox', 'Cat', 'Owl', 'None']),
  }),
})

const routineId = z.string().min(1).max(128)
const routine = z.strictObject({
  id: routineId,
  title: z.string().trim().min(1).max(500),
  category: z.enum(categories),
  weekdays: z.array(z.int().min(0).max(6)).min(1).max(7)
    .refine(days => new Set(days).size === days.length),
  status: z.enum(['active', 'paused', 'archived']),
})

const actionSchema: z.ZodType<GameAction> = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('init'), player, routines: z.array(routine)
    .refine(list => new Set(list.map(item => item.id)).size === list.length) }),
  z.strictObject({ type: z.literal('player'), player }),
  z.strictObject({ type: z.literal('routine'), routine }),
  z.strictObject({ type: z.literal('complete'), id: routineId, done: z.boolean() }),
  z.strictObject({ type: z.literal('surprise'), done: z.boolean() }),
])

const stamp = { id: z.uuid(), at: z.iso.datetime({ precision: 3 }) }
const gameEvent: z.ZodType<GameEvent> = z.strictObject({
  ...stamp,
  date: z.iso.date(),
  action: actionSchema,
})

// A restore supersedes the preceding log. Keep its contents flat when exporting
// again so repeated round trips never produce nested backup files.
type Restore = { id: string; at: string; replacement: GameEvent[] }
export type Entry = GameEvent | Restore

function chronological(a: Entry, b: Entry) {
  if (a.at !== b.at) return a.at < b.at ? -1 : 1
  return a.id < b.id ? -1 : a.id === b.id ? 0 : 1
}

export function merge(local: Entry[], remote: Entry[]): Entry[] {
  const events = new Map(local.map(entry => [entry.id, entry]))
  for (const entry of remote) events.set(entry.id, entry)
  return Array.from(events.values()).sort(chronological)
}

export function playable(log: Entry[]): GameEvent[] {
  let events: GameEvent[] = []
  for (const entry of log) {
    if ('replacement' in entry) events = [...entry.replacement]
    else events.push(entry)
  }
  return events
}

const historySchema = z.array(gameEvent).min(1).refine(events => {
  if (events[0].action.type !== 'init') return false
  const ids = new Set<string>()
  const routines = new Set<string>()
  for (const [index, event] of events.entries()) {
    if (ids.has(event.id) || (index && chronological(events[index - 1], event) > 0)) return false
    ids.add(event.id)
    const { action } = event
    if (action.type === 'init') action.routines.forEach(item => routines.add(item.id))
    if (action.type === 'routine') routines.add(action.routine.id)
    if (action.type === 'complete' && !routines.has(action.id)) return false
  }
  return true
})

export const cloudEntry: z.ZodType<Entry> = z.union([
  gameEvent,
  z.strictObject({ ...stamp, replacement: historySchema }),
])

const backup = z.strictObject({ format: z.literal('LifeQuest'), version: z.literal(1), events: historySchema })

export function exportSave(events: GameEvent[]) {
  return JSON.stringify({ format: 'LifeQuest', version: 1, events }, null, 2)
}

export function readSave(json: string): GameEvent[] {
  try {
    return backup.parse(JSON.parse(json)).events
  } catch {
    throw new Error('Invalid or unsupported LifeQuest backup. Your current save is intact.')
  }
}

function nextStamp(last?: Entry) {
  const time = Math.max(Date.now(), last ? Date.parse(last.at) + 1 : 0)
  return { id: crypto.randomUUID(), at: new Date(time).toISOString() }
}

function localDate() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

export function newGame(): GameEvent {
  return record({ type: 'init', player: defaultPlayer, routines: starters })
}

export function record(action: GameAction, last?: Entry): GameEvent {
  return { ...nextStamp(last), date: localDate(), action: actionSchema.parse(action) }
}

export function restoreEntry(replacement: GameEvent[], last: Entry): Restore {
  const tail = replacement[replacement.length - 1]
  return { ...nextStamp(chronological(last, tail) >= 0 ? last : tail), replacement }
}
