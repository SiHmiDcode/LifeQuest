import { describe, expect, it } from 'vitest'
import type { GameAction, GameEvent, Routine } from '../../shared/types'
import { dateLabel, dayNumber } from '../calendar'
import { rankForLevel } from '../content'
import { categories, defaultPlayer, selectView, starters, surpriseQuests } from '..'

const monday = dayNumber('2026-01-05')
const date = (offset: number) => dateLabel(monday + offset)
const walk = starters[0]

function journal(routines: Routine[] = starters, start = 0) {
  const events: GameEvent[] = []
  function add(day: number, action: GameAction) {
    const at = new Date((monday + day) * 86_400_000 + events.length).toISOString()
    events.push({ id: String(events.length), at, date: date(day), action })
  }
  function complete(day: number, id = walk.id, done = true) {
    add(day, { type: 'complete', id, done })
  }
  add(start, { type: 'init', player: defaultPlayer, routines })
  return { events, add, complete, view: (day: number) => selectView(events, date(day)) }
}

describe('quest history', () => {
  it('deduplicates completions and recalculates every reward on undo', () => {
    const log = journal([walk], 6)
    log.complete(6)
    log.complete(6)
    const won = log.view(6)
    expect(won).toMatchObject({ xp: 400, victories: 1, completed: 1, streak: 1, bestStreak: 1 })
    expect(won.achievements.filter(badge => badge.unlocked).map(badge => badge.name))
      .toEqual(['First Steps', 'Dragon Slayer'])
    log.complete(6, walk.id, false)
    const undone = log.view(6)
    expect(undone).toMatchObject({ xp: 0, victories: 0, streak: 0, bestStreak: 0, boss: { hp: 1 } })
    expect(undone.achievements.some(badge => badge.unlocked)).toBe(false)
  })

  it('keeps the original completion category, label and undo through edits and archiving', () => {
    const log = journal([walk])
    log.complete(0)
    log.add(0, { type: 'routine', routine: { ...walk, title: 'Read', category: 'Mind', status: 'archived' } })
    expect(log.view(0).today).toEqual([{ ...walk, done: true }])
    expect(log.view(1)).toMatchObject({ categoryCounts: { Body: 1, Mind: 0 }, today: [], completed: 1 })
    log.complete(0, walk.id, false)
    expect(log.view(0).today).toEqual([])
    expect(log.view(1).xp).toBe(0)
  })

  it('does not award unknown, unscheduled or paused routines', () => {
    const log = journal([{ ...walk, weekdays: [0] }, { ...starters[1], status: 'paused' }])
    log.complete(0)
    log.complete(0, 'missing')
    log.complete(0, starters[1].id)
    expect(log.view(0)).toMatchObject({ completed: 0, xp: 0, today: [] })
  })

  it('merges init, edits and duplicate offline events deterministically', () => {
    const log = journal([walk])
    log.add(0, { type: 'init', player: defaultPlayer, routines: starters })
    log.complete(0)
    log.add(1, { type: 'player', player: { ...defaultPlayer, name: 'Aster' } })
    log.complete(1)
    const merged = [...log.events, ...log.events].reverse()
    const result = selectView(merged, date(1))
    expect(result).toEqual(log.view(1))
    expect(result).toMatchObject({ completed: 2, xp: 200, player: { name: 'Aster' }, routines: [walk] })
    expect(log.view(0).player.name).toEqual(defaultPlayer.name)
  })
})

describe('calendar and streaks', () => {
  it('resets only after a missed scheduled day, preserving XP and the record', () => {
    const log = journal([{ ...walk, weekdays: [1, 3, 5] }])
    log.complete(0)
    log.complete(2)
    expect(log.view(4)).toMatchObject({ streak: 2, bestStreak: 2 })
    log.add(4, { type: 'surprise', done: true })
    expect(log.view(5)).toMatchObject({ streak: 0, bestStreak: 2, xp: 350 })
    expect(log.view(7).activity.map(entry => entry.count)).toEqual([0, 1, 0, 1, 0, 0, 0])
    expect(log.view(7).today[0].done).toBe(false)
  })

  it('uses local date labels across leap days and daylight-saving transitions', () => {
    const start = dayNumber('2024-02-28') - monday
    const log = journal([walk], start)
    for (let index = 0; index < 13; index++) log.complete(start + index)
    expect(date(start + 1)).toBe('2024-02-29')
    expect(date(start + 12)).toBe('2024-03-11')
    expect(log.view(start + 12)).toMatchObject({ streak: 13, bestStreak: 13 })
  })

  it('cycles all 42 challenges without a repeat and keeps rewards optional', () => {
    const log = journal([walk])
    expect(surpriseQuests).toHaveLength(42)
    const titles = Array.from({ length: 42 }, (_, day) => log.view(day).surprise.title)
    expect(new Set(titles).size).toBe(42)
    log.add(0, { type: 'surprise', done: true })
    log.add(0, { type: 'surprise', done: true })
    expect(log.view(0)).toMatchObject({
      surprise: { done: true, title: titles[0] }, surprises: 1, xp: 150,
      completed: 0, streak: 0, boss: { maxHp: 5, hp: 5 },
    })
    expect(log.view(1).surprise.done).toBe(false)
    log.add(0, { type: 'surprise', done: false })
    expect(log.view(0)).toMatchObject({ xp: 0, surprises: 0 })
  })
})

describe('weekly bosses', () => {
  it('uses a partial first week, keeps the target fixed, then rotates on Mondays', () => {
    const log = journal(starters.slice(0, 3), 4)
    expect(log.view(4).boss).toMatchObject({ name: 'Slime King', maxHp: 7 })
    log.add(5, { type: 'routine', routine: starters[3] })
    expect(log.view(6).boss.maxHp).toBe(7)
    expect(log.view(7).boss).toMatchObject({ name: 'Forest Guardian', maxHp: 20 })
    expect(log.view(14).boss.name).toBe('Stone Golem')
    expect(log.view(21).boss.name).toBe('Shadow Dragon')
    expect(log.view(28).boss.name).toBe('Slime King')
  })

  it('rests without scheduled routines and wakes on the first eligible edit', () => {
    const log = journal([])
    expect(log.view(8).boss).toMatchObject({ maxHp: 0, hp: 0 })
    log.add(8, { type: 'routine', routine: { ...walk, weekdays: [1] } })
    expect(log.view(8).boss.maxHp).toBe(0)
    log.add(10, { type: 'routine', routine: walk })
    expect(log.view(10).boss).toMatchObject({ maxHp: 3, hp: 3 })
    expect(log.view(14).victories).toBe(0)
  })

  it('awards exactly one victory at 70% and applies a late undo to the original week', () => {
    const routines = starters.slice(0, 3)
    const log = journal(routines)
    for (let day = 0; day < 6; day++) {
      for (const routine of routines) log.complete(day, routine.id)
    }
    expect(log.view(3).boss).toMatchObject({ hp: 3, maxHp: 15 })
    expect(log.view(4)).toMatchObject({ completed: 15, xp: 1800, victories: 1 })
    expect(log.view(5)).toMatchObject({ completed: 18, xp: 2100, victories: 1 })
    expect(log.view(7)).toMatchObject({ victories: 1, boss: { hp: 15 } })
    for (const routine of routines) log.complete(5, routine.id, false)
    log.complete(4, walk.id, false)
    expect(log.view(7)).toMatchObject({ xp: 1400, victories: 0, boss: { hp: 15 } })
  })
})

describe('progression', () => {
  it('applies every hero rank boundary', () => {
    expect([1, 4, 5, 9, 10, 19, 20, 34, 35, 49, 50].map(rankForLevel))
      .toEqual(['Rookie', 'Rookie', 'Ranger', 'Ranger', 'Knight', 'Knight', 'Champion', 'Champion', 'Master', 'Master', 'Legend'])
  })

  it('unlocks all ten badges without granting bonus XP', () => {
    const routines = categories.map(category => ({ ...walk, id: category, category }))
    const log = journal(routines)
    for (let day = 0; day < 70; day++) {
      for (const routine of routines) log.complete(day, routine.id)
      log.add(day, { type: 'surprise', done: true })
    }
    const progress = log.view(69)
    expect(progress).toMatchObject({ completed: 420, surprises: 70, victories: 10, xp: 55500, level: 56, rank: 'Legend' })
    expect(progress.achievements.filter(badge => badge.unlocked)).toHaveLength(10)
  })
})
