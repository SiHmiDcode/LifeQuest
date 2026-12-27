import { createClient } from '@supabase/supabase-js'
import { cloudEntry, merge, type Entry } from './history'
import { reconcile } from './database'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
const client = url && key ? createClient(url, key) : null
export const configured = Boolean(client)

export function cloud() {
  if (!client) throw new Error('Cloud sync needs a configured Supabase project.')
  return client
}

// Page by sequence rather than offset. Re-reading the journal on reconnect
// also catches writes that committed out of order on another device.
export async function download(owner: string): Promise<Entry[]> {
  const log: Entry[] = []
  let after = 0
  while (true) {
    const { data, error } = await cloud().from('lifequest_events')
      .select('sequence_id,payload')
      .eq('owner_id', owner)
      .gt('sequence_id', after)
      .order('sequence_id')
      .limit(250)
    if (error) throw error
    if (!data.length) break
    for (const row of data) {
      log.push(cloudEntry.parse(row.payload))
      after = row.sequence_id
    }
    if (data.length < 250) break
  }
  return merge([], log)
}

export async function synchronize(owner: string) {
  const remote = await download(owner)
  const known = new Set(remote.map(entry => entry.id))
  const log = await reconcile(owner, remote)
  const pending = log.filter(entry => !known.has(entry.id))
  for (let index = 0; index < pending.length; index += 100) {
    const rows = pending.slice(index, index + 100).map(entry => ({
      owner_id: owner,
      event_id: entry.id,
      payload: entry,
    }))
    const { error } = await cloud().from('lifequest_events')
      .upsert(rows, { onConflict: 'owner_id,event_id', ignoreDuplicates: true })
    if (error) throw error
  }
}
