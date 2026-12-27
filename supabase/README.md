# Enable LifeQuest accounts

Guest play, local saves, and JSON backups work immediately. To enable email accounts
and automatic synchronization, use a dedicated Supabase project.

1. Run [001_lifequest.sql](migrations/001_lifequest.sql) once in its SQL editor.
2. Enable email and password sign-in in Authentication. Set Site URL and allowed
   redirect URLs to your app's origin. Confirm new accounts by email if enabled.
3. Put the project's URL and publishable key into a local `.env.local` file
   in the LifeQuest root or your build environment.

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PROJECT_PUBLISHABLE_KEY
   ```

   The legacy anonymous key also works. Everything prefixed with `VITE_` is
   public in the browser. Keep server and service-role credentials private.
4. Restart Vite or rebuild. Sign in on two devices with the same email.
   Complete a quest on one device offline, reconnect and focus the other
   device. Both devices should agree on XP, including after a repeated sync.

## Save behavior

- A new account takes over the current guest save. Opening an existing cloud
  save leaves the guest save separate. Signing out returns to guest mode.
- Each action commits to IndexedDB before upload. The local history is also
  the retry queue. The app reconciles on sign-in, changes, returning online,
  window focus, and every minute while visible.
- Each action has a unique ID. Clients replay actions in timestamp order,
  breaking ties by ID. Competing edits to the same routine or profile use the
  last edit. Completion records use explicit checked or unchecked values.
- Restoring a JSON file supersedes earlier progress on all synced devices.
  It records a replacement marker, so previously uploaded history remains
  in the cloud until the account is deleted. Removing the Supabase Auth user
  cascades to that user's cloud records.
- This first version reads the full account log during synchronization. For a
  public rollout, measure bandwidth with long histories and plan log compaction.

See Supabase's [row-level security guide](https://supabase.com/docs/guides/database/postgres/row-level-security)
and [JavaScript upsert reference](https://supabase.com/docs/reference/javascript/upsert).
