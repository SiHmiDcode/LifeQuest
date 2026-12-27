import 'fake-indexeddb/auto'
import { afterEach, expect, it, vi } from 'vitest'
import { selectView } from '../../game'
import { append, openSave, read } from '../database'
import { newGame, playable, record, type Entry } from '../history'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

it('uses the Supabase client to merge offline edits and retry an interrupted upload', async () => {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://lifequest.test')
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'test-publishable-key')
  const owner = crypto.randomUUID()
  const initial = newGame()
  const phone = record({ type: 'surprise', done: true }, initial)
  const pc = record({ type: 'complete', id: 'walk', done: true }, initial)
  const remote: Entry[] = [initial, phone]
  let uploads = 0

  // Exercise the real client query/serialization path with an in-memory HTTP boundary.
  vi.stubGlobal('fetch', async (input: string | URL, init: RequestInit = {}) => {
    const url = new URL(input)
    expect(url.pathname).toBe('/rest/v1/lifequest_events')
    if (init.method === 'POST') {
      const rows = JSON.parse(String(init.body))
      expect(rows).toEqual([{ owner_id: owner, event_id: pc.id, payload: pc }])
      uploads++
      if (uploads === 1) return Response.json({ message: 'Interrupted' }, { status: 400 })
      remote.push(rows[0].payload)
      return new Response(null, {status: 201})
    }
    expect(url.searchParams.get('owner_id')).toBe('eq.' + owner)
    return Response.json(remote.map((payload, index) => ({ sequence_id: index + 1, payload })))
  })

  const { synchronize } = await import('../cloud')
  await openSave(owner, [initial])
  await append(owner, () => pc)
  await expect(synchronize(owner)).rejects.toBeDefined()
  const local = await read(owner)
  expect(selectView(playable(local!.log), initial.date)).toMatchObject({ surprises: 1, completed: 1 })
  await synchronize(owner)
  await synchronize(owner)
  expect(uploads).toBe(2)
  expect(remote).toHaveLength(3)
})
