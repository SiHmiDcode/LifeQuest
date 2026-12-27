<p align="center">
  <img src="public/icons/icon-192.png" width="86" alt="LifeQuest sword">
</p>

# LifeQuest

LifeQuest turns everyday routines into a pixel-art RPG. Take a walk, read five pages or practice coding, then check off the quest to earn XP and deal damage to the week's boss. Even one completed routine keeps your streak going.

**[Play LifeQuest](https://lifequest-ten-theta.vercel.app)** · [Mobile preview](docs/mobile.gif) · [Run locally](#run-locally) · [Enable cloud sync](#enable-cloud-sync) · [Deploy](#deploy)

![LifeQuest dashboard showing Rowan and a fox at camp, four daily quests, the Slime King and an optional challenge](docs/dashboard.png)

LifeQuest is an installable progressive web app for phones and computers. Guest play works without an account. Once the app has loaded and cached its files, you can keep playing offline. Sign in to share progress across devices.

## Start playing

1. Open [LifeQuest](https://lifequest-ten-theta.vercel.app) and tap **Enter camp**. Your first hero is Rowan, a Ranger with a fox.
2. Before checking off your first quest, choose **Customize** to name your hero and pick starter routines. Choose a Ranger, Warrior, Mage or Rogue and bring a fox, cat, owl or no companion.
3. Open **Routines → Add quest** to choose a category and weekdays. You can edit, pause, resume or archive routines without erasing past completions.
4. Check off a quest on **Today**. Tap it again to undo. The **Hero** tab shows your rank, badges, best streak, category totals and seven days of activity. **Boss** shows how many hits remain this week.

<details>
<summary>Watch the mobile dashboard in action</summary>

<img src="docs/mobile.gif" width="340" alt="Animated mobile view of the campsite, quest list, Slime King and surprise chest">

</details>

## How progress works

| Action | XP | Effect |
| --- | ---: | --- |
| Finish a scheduled routine | 100 | Deals one hit and counts toward your streak |
| Finish the optional surprise | 150 | Leaves your streak, daily routine count and boss HP unchanged |
| Defeat the weekly boss | 300 | Records one victory for the week |
| Miss a day | 0 | Keeps earned XP and your best streak |

**Daily quests.** The board follows the device's local date. You can earn each quest's reward once per day. One of 42 surprise quests appears each day on a fixed rotation through Body, Mind, Craft, Wellbeing, Social and Life. The same date gives the same challenge across devices, including offline.

**Streaks.** Complete at least one scheduled routine to extend your streak. A day with no scheduled routines is neutral. Missing every scheduled routine for a day resets the current streak when that day ends.

**Weekly bosses.** Slime King, Forest Guardian, Stone Golem and Shadow Dragon rotate on Mondays. The target is 70% of scheduled occurrences for the week, rounded up. Your first week counts only the remaining days, including today. A resting boss wakes when you schedule a routine. Once set, the week's target stays fixed.

> Three routines every day give you 21 opportunities in a full week. The boss has 15 HP. Your fifteenth completion earns 100 XP for the quest and 300 XP for the victory. Undoing that hit also reverses the victory if it puts you below the target.

**Hero progression.** Start at level 1 and gain a level every 1,000 XP. Your chosen class and earned rank are separate. Ranks advance from Rookie to Ranger (5), Knight (10), Champion (20), Master (35) and Legend (50). Ten achievements reward milestones such as completing a routine in every category.

## Install and personalize

- **Android or desktop** — Open the live app in a supported browser and choose **Install** from the address bar or browser menu.
- **iPhone** — In Safari, choose **Share → Add to Home Screen**.
- **Offline use** — Let the first online load finish. When a new version is ready, choose **Update LifeQuest**. Export your save before clearing site data.
- **Animation** — The welcome plays on launch, reload and return to the installed app. The hero, companion, campfire, boss and chest animate continuously. Animations default to **On** even with device motion reduction enabled. Choose **Settings → Animations → Off** to disable them.
- **Audio** — Tap or press a key to start audio. Music and effects have separate switches and volume sliders. The original 80-second instrumental loop pauses in the background. **Test sound** previews the effects level. Each device remembers its own audio and motion settings.

## Saves, accounts and backups

Guest saves live in IndexedDB in the current browser profile and site origin. Different devices, browser profiles and local development ports have separate storage.

### Bring an existing save to another device

1. On the device with the progress you want, open **Settings → Export save** and keep the JSON file somewhere safe.
2. Under **Account & sync**, create an account or sign in. If email confirmation is enabled, open the confirmation link on this same device.
3. An empty cloud account adopts the guest save from the first device that initializes it. If the account already has progress, signing in opens that save and keeps your guest history separate.
4. Choose **Sync now**. Sign in with the same account on your second device and check the hero and XP. Signing out returns to guest mode.

**Manual transfer** also works without an account. Choose **Import save**, select the exported JSON and confirm **Restore save**. LifeQuest validates the backup before replacing progress.

> **Restore replaces progress.** On a signed-in account the replacement syncs to other devices. Export any progress you want to keep first. A restore marks the previous history as superseded and retains the older events in cloud storage. Keep backups private because they include your routines and activity.

## Run locally

Use Node.js 24 and npm. The default guest build needs no backend or environment variables.

```sh
git clone https://github.com/SiHmiDcode/LifeQuest.git
cd LifeQuest
npm ci
npm run dev
```

Open the URL printed by Vite. In Windows PowerShell, use `npm.cmd` if the PowerShell script wrapper is disabled.

### Enable cloud sync

For a self-hosted copy, use a dedicated Supabase project. See the [backend setup guide](supabase/README.md) for the migration, account behavior and a two-device test.

1. Run [001_lifequest.sql](supabase/migrations/001_lifequest.sql) once in the project's SQL editor. It creates the event table, owner-specific access policies and a uniqueness constraint for event IDs.
2. Enable email/password authentication. Configure the Site URL and allowed redirects for your development and deployed origins.
3. Copy [.env.example](.env.example) to `.env.local`. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using your project URL and publishable or legacy anonymous key.
4. Restart the development server or rebuild the app. Confirm that **Settings** shows the sign-in form.

Vite embeds every `VITE_` value in the browser build. Keep service-role keys, database passwords and deployment credentials out of these variables and out of Git.

## Architecture

The interface sends actions to the store. The store commits them locally, and the engine derives the current view from the saved history and local date.

| Area | Implementation | Where to make changes |
| --- | --- | --- |
| Interface | React, TypeScript, Tailwind CSS, Motion and Lucide | [App shell](src/App.tsx), [screens](src/ui/), [styles](src/ui/styles.css) |
| Game engine | Pure TypeScript event replay, scheduling, streaks and progression | [Engine](src/game/index.ts), [calendar](src/game/calendar.ts), [reward values](src/shared/rules.ts) |
| Game content | Starter quests, bosses, ranks, achievements and daily challenges | [Content](src/game/content.ts), [surprises](src/game/surprises.ts) |
| Storage and accounts | Zustand, Dexie, IndexedDB, Zod and optional Supabase | [Store](src/platform/index.ts), [database](src/platform/database.ts), [history](src/platform/history.ts), [sync](src/platform/cloud.ts) |
| Shared contracts | Player, routine, action, event and view types | [Types](src/shared/types.ts) |
| Art and audio | Layered SVG sprites, CSS animations, Web Audio and a cached MP3 | [Pixel art](src/ui/art/), [scenery notes](docs/art.md), [audio mixer](src/ui/sounds.ts), [assets](public/assets/) |
| Installation and offline cache | Vite, Vite PWA plugin and Workbox | [Build configuration](vite.config.ts) |

### Why actions are stored

A completion records a checked or unchecked state. Replaying the same event twice cannot grant a second reward. The engine recalculates XP, boss health and achievements together, including after an offline undo. Changing reward values can therefore change existing totals. Preserve stable IDs when changing content and update validation alongside save-format changes.

The local history doubles as the retry queue. Signed-in devices reconcile on changes, sign-in, reconnect, focus and once per minute while visible. Event IDs break timing ties. The latest ordered edit wins for conflicting changes to a routine or profile. Sync currently reads the full account history in pages, so measuring bandwidth and compacting long histories are important before scaling up.

## Tests and production builds

| Command | Purpose |
| --- | --- |
| `npm test` | Run Vitest game, persistence and synchronization tests |
| `npm run typecheck` | Check application and test types |
| `npm run build` | Type-check and generate the production PWA in `dist/` |
| `npm run preview` | Serve the built app locally, normally at [localhost:4173](http://localhost:4173) |
| `npm run test:e2e` | Run Playwright against the production build with installed Google Chrome |

Run `npm run build` before the browser suite. Playwright starts or reuses a preview server on port 4173. It checks onboarding, completion and undo, backups, installation eligibility, offline reloads, responsive layouts, animations and audio controls.

For a real-device check, install the HTTPS build on a phone, finish a quest offline, reopen the app and reconnect. Verify the same XP on a second signed-in device. Browser emulation alone cannot verify installation on a physical phone.

## Deploy

The live version runs on Vercel. To deploy your own copy, import the repository as a Vite project, set the build command to `npm run build` and use `dist` as the output directory. Set the two optional Supabase variables before building and add the final origin to Supabase Auth redirects. Other static hosts can serve the same directory at the root of an HTTPS origin.

### Troubleshooting

| Symptom | What to check |
| --- | --- |
| Old interface after an update | Reopen online and select **Update LifeQuest** when offered. |
| No sign-in form | Check both Supabase build variables, then rebuild. |
| Two devices disagree | Confirm the same account and local date, reconnect and choose **Sync now**. Guest histories stay separate. |
| No audio or motion | Tap the app, check the separate volume switches and open **Settings → Animations**. |
| Missing local progress | Check the browser profile, site address and sign-in state before importing a backup. |
