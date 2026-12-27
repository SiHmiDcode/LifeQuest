export type Category = 'Body' | 'Mind' | 'Craft' | 'Wellbeing' | 'Social' | 'Life'

export interface Appearance {
  heroClass: string
  skin: string
  hair: string
  hairColor: string
  outfit: string
  weapon: string
  accessory: string
  companion: string
}

export interface Player {
  name: string
  appearance: Appearance
}

export interface Routine {
  id: string
  title: string
  category: Category
  weekdays: number[] // Sunday = 0
  status: 'active' | 'paused' | 'archived'
}

export type GameAction =
  | { type: 'init'; player: Player; routines: Routine[] }
  | { type: 'player'; player: Player }
  | { type: 'routine'; routine: Routine }
  | { type: 'complete'; id: string; done: boolean }
  | { type: 'surprise'; done: boolean }

export interface GameEvent {
  id: string
  at: string
  date: string
  action: GameAction
}

export interface GameView {
  player: Player
  routines: Routine[]
  today: (Routine & { done: boolean })[]
  surprise: { id: string; title: string; category: Category; done: boolean }
  level: number
  rank: string
  xp: number // lifetime
  streak: number
  bestStreak: number
  completed: number // lifetime routines
  surprises: number // lifetime
  victories: number
  categoryCounts: Record<Category, number>
  activity: { date: string; count: number }[]
  boss: { id: number; name: string; hp: number; maxHp: number }
  achievements: { id: string; name: string; description: string; unlocked: boolean }[]
}
