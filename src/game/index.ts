import { rules } from '../shared/rules'
import type { GameEvent, GameView, Routine } from '../shared/types'
import { dateLabel, dayNumber, monday, weekday } from './calendar'
import { achievementsFor, bosses, defaultPlayer, rankForLevel, starters } from './content'
import { surpriseForDay } from './surprises'

export { defaultPlayer, starters } from './content'
export { categories, surpriseQuests } from './surprises'

function scheduled(routine: Routine, dayOfWeek: number) {
  return routine.status === 'active' && routine.weekdays.includes(dayOfWeek)
}

function remainingTarget(routines: Map<string, Routine>, day: number) {
  let occurrences = 0
  const nextMonday = monday(day) + 7
  for (let cursor = day; cursor < nextMonday; cursor++) {
    const dayOfWeek = weekday(cursor)
    for (const routine of routines.values()) {
      if (scheduled(routine, dayOfWeek)) occurrences++
    }
  }
  return Math.ceil(occurrences * rules.bossRatio)
}

function compareEvents(a: GameEvent, b: GameEvent) {
  // Use a locale-independent ordering for simultaneous edits on two devices.
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  if (a.at !== b.at) return a.at < b.at ? -1 : 1
  if (a.id === b.id) return 0
  return a.id < b.id ? -1 : 1
}

// Rebuild from immutable events so an undo removes its XP, boss reward and
// badges together, including when an offline device syncs a prior day's undo.
export function selectView(events: GameEvent[], date: string): GameView {
  const history = events.filter(event => event.date <= date).sort(compareEvents)
  const first = history.find(event => event.action.type === 'init')
  const initial = first?.action.type === 'init'
    ? first.action
    : { player: defaultPlayer, routines: starters }
  let player = initial.player
  const routines = new Map(initial.routines.map(routine => [routine.id, routine]))
  const start = dayNumber(history[0]?.date ?? date)
  const end = dayNumber(date)
  const counts = new Map<number, number>()
  const categoryCounts: GameView['categoryCounts'] = {
    Body: 0, Mind: 0, Craft: 0, Wellbeing: 0, Social: 0, Life: 0,
  }

  let today: GameView['today'] = []
  let surpriseDone = false
  let streak = 0
  let bestStreak = 0
  let completed = 0
  let surprises = 0
  let victories = 0
  let maxHp = 0
  let damage = 0
  let cursor = 0

  for (let day = start; day <= end; day++) {
    const label = dateLabel(day)
    const dayOfWeek = weekday(day)
    if (day === start || dayOfWeek === 1) {
      maxHp = remainingTarget(routines, day)
      damage = 0
    }

    // Keep the routine as it looked when completed. Later edits must not
    // move earned progress between categories or take away the undo button.
    const done = new Map<string, Routine>()
    surpriseDone = false
    while (history[cursor]?.date === label) {
      const action = history[cursor++].action
      switch (action.type) {
        case 'player':
          player = action.player
          break
        case 'routine':
          routines.set(action.routine.id, action.routine)
          if (maxHp === 0) maxHp = remainingTarget(routines, day)
          break
        case 'complete': {
          const routine = routines.get(action.id)
          if (!action.done) done.delete(action.id)
          else if (routine && scheduled(routine, dayOfWeek) && !done.has(action.id)) {
            done.set(action.id, routine)
          }
          break
        }
        case 'surprise':
          surpriseDone = action.done
          break
      }
    }

    const scheduledToday = [...routines.values()].filter(routine =>
      scheduled(routine, dayOfWeek) || done.has(routine.id),
    )
    if (day === end) {
      today = scheduledToday.map(routine => ({
        ...(done.get(routine.id) ?? routine),
        done: done.has(routine.id),
      }))
    }
    if (done.size > 0) {
      streak++
      bestStreak = Math.max(bestStreak, streak)
    } else if (day < end && scheduledToday.length > 0) {
      streak = 0
    }

    for (const routine of done.values()) categoryCounts[routine.category]++
    completed += done.size
    if (surpriseDone) surprises++
    if (day > end - 7) counts.set(day, done.size + Number(surpriseDone))
    if (damage < maxHp && damage + done.size >= maxHp) victories++
    damage += done.size
  }

  const xp = completed * rules.routineXP + surprises * rules.surpriseXP + victories * rules.victoryXP
  const level = Math.floor(xp / rules.levelXP) + 1
  const id = ((monday(end) - monday(start)) / 7) % bosses.length
  const progress = { completed, bestStreak, level, victories, surprises, categoryCounts }
  return {
    ...progress,
    player,
    routines: [...routines.values()],
    today,
    surprise: { ...surpriseForDay(end), done: surpriseDone },
    rank: rankForLevel(level),
    xp,
    streak,
    activity: Array.from({ length: 7 }, (_, index) => {
      const day = end - 6 + index
      return { date: dateLabel(day), count: counts.get(day) ?? 0 }
    }),
    boss: { id, name: bosses[id], hp: Math.max(0, maxHp - damage), maxHp },
    achievements: achievementsFor(progress),
  }
}
