import type { GameView, Player, Routine } from '../shared/types'
import { categories } from './surprises'

export const defaultPlayer: Player = {
  name: 'Rowan',
  appearance: {
    heroClass: 'Ranger',
    skin: '#efb381',
    hair: 'Wavy',
    hairColor: '#78422f',
    outfit: '#448c62',
    weapon: 'Bow',
    accessory: 'Scarf',
    companion: 'Fox',
  },
}

function daily(id: string, title: string, category: Routine['category']): Routine {
  return { id, title, category, weekdays: [0, 1, 2, 3, 4, 5, 6], status: 'active' }
}

export const starters: Routine[] = [
  daily('walk', 'Walk for 10 minutes', 'Body'),
  daily('read', 'Read 5 pages', 'Mind'),
  daily('code', 'Practice coding', 'Craft'),
  daily('plan', 'Plan tomorrow', 'Life'),
]

export const bosses = ['Slime King', 'Forest Guardian', 'Stone Golem', 'Shadow Dragon']

const ranks = [
  { minLevel: 50, name: 'Legend' },
  { minLevel: 35, name: 'Master' },
  { minLevel: 20, name: 'Champion' },
  { minLevel: 10, name: 'Knight' },
  { minLevel: 5, name: 'Ranger' },
]

export function rankForLevel(level: number) {
  return ranks.find(rank => level >= rank.minLevel)?.name ?? 'Rookie'
}

type Progress = Pick<GameView, 'completed' | 'bestStreak' | 'level' | 'victories' | 'surprises' | 'categoryCounts'>

export function achievementsFor(progress: Progress): GameView['achievements'] {
  const { completed, bestStreak, level, victories, surprises, categoryCounts } = progress
  const allCategories = categories.every(category => categoryCounts[category] > 0)
  return [
    { id: 'first', name: 'First Steps', description: 'Complete your first routine', unlocked: completed >= 1 },
    { id: 'fire', name: 'On Fire', description: 'Reach a three-day streak', unlocked: bestStreak >= 3 },
    { id: 'unstoppable', name: 'Unstoppable', description: 'Reach a seven-day streak', unlocked: bestStreak >= 7 },
    { id: 'adventurer', name: 'Adventurer', description: 'Reach level 5', unlocked: level >= 5 },
    { id: 'hunter', name: 'Quest Hunter', description: 'Complete 50 routines', unlocked: completed >= 50 },
    { id: 'dragon', name: 'Dragon Slayer', description: 'Defeat a weekly boss', unlocked: victories >= 1 },
    { id: 'explorer', name: 'Explorer', description: 'Complete 10 surprise quests', unlocked: surprises >= 10 },
    { id: 'renaissance', name: 'Renaissance Hero', description: 'Complete a routine in every category', unlocked: allCategories },
    { id: 'centurion', name: 'Centurion', description: 'Complete 100 routines', unlocked: completed >= 100 },
    { id: 'legendary', name: 'Legendary', description: 'Reach level 50', unlocked: level >= 50 },
  ]
}
