import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { defaultPlayer, starters } from '../../game'
import { append, guest, openSave, read, reconcile } from '../database'
import { exportSave, merge, newGame, playable, readSave, record, restoreEntry } from '../history'
import { useGameStore } from '../index'

// Exercise guest persistence independently of any local production credentials.
vi.mock('../cloud', () => ({ configured: false }))

describe('offline saves', () => {
  it('starts once, survives concurrent edits and rejects a malformed backup atomically', async () => {
    const { initialize, dispatch, restore, startAdventure } = useGameStore.getState()
    await Promise.all([initialize(), initialize()])
    const player = { ...defaultPlayer, name: 'Kai' }
    await startAdventure(player, starters.slice(0, 2))
    expect(useGameStore.getState().events).toMatchObject([
      { action: { type: 'init', player, routines: starters.slice(0, 2) } },
    ])
    await Promise.all([
      dispatch({ type: 'complete', id: starters[0].id, done: true }),
      dispatch({ type: 'surprise', done: true }),
    ])
    const copy = useGameStore.getState().exportSave()
    const events = readSave(copy)
    expect(events).toHaveLength(3)
    expect(new Set(events.map(event => event.at)).size).toBe(3)
    expect(playable((await read(guest))!.log)).toEqual(events)
    await expect(startAdventure(defaultPlayer, [])).rejects.toThrow()
    await expect(restore('{"events":[]}')).rejects.toThrow()
    await expect(restore(copy.replace('"done": true', '"done": "yes"'))).rejects.toThrow()
    await expect(restore(exportSave([...events, events[2]]))).rejects.toThrow()
    expect(playable((await read(guest))!.log)).toEqual(events)
    await dispatch({ type: 'player', player: defaultPlayer })
    await restore(copy)
    expect(useGameStore.getState().events).toEqual(events)
    expect(playable((await read(guest))!.log)).toEqual(events)
  })
})

describe('hybrid saves', () => {
  it('isolates existing accounts and transfers a guest save only to an empty account', async () => {
    const local = await openSave(guest)
    const cloud = [newGame()]
    expect((await openSave('existing', cloud)).log).toEqual(cloud)
    expect(await read(guest)).toEqual(local)
    const moved = await openSave('new')
    expect(moved.log).toEqual(local.log)
    expect((await read(guest))!.log).not.toEqual(local.log)
    expect((await read('existing'))!.log).toEqual(cloud)
  })

  it('merges independent edits and deduplicates messages after a retry', async () => {
    const first = newGame()
    const phone = record({ type: 'surprise', done: true }, first)
    const pc = record({ type: 'complete', id: starters[0].id, done: true }, first)
    const remote = [first, phone]
    await openSave('two-devices', [first])
    await append('two-devices', () => pc)
    const combined = await reconcile('two-devices', remote)
    expect(combined).toHaveLength(3)
    expect(await reconcile('two-devices', remote)).toEqual(combined)
    expect(merge(remote, [first, pc])).toEqual(combined)
    expect(readSave(exportSave(playable(combined)))).toEqual(combined)
  })

  it('applies a restore once, retaining subsequent offline edits', () => {
    const initial = newGame()
    const first = record({ type: 'surprise', done: true }, initial)
    const reset = restoreEntry([initial], first)
    const later = record({ type: 'player', player: defaultPlayer }, reset)
    const merged = merge([initial, first, later], [initial, reset])
    expect(playable(merged)).toEqual([initial, later])
    expect(playable(merge(merged, [first, reset]))).toEqual([initial, later])
  })
})
