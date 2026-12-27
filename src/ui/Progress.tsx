import { Award, Crown, Footprints, Flame, Shield, Sparkles, Star, Swords, Trophy, Zap } from 'lucide-react'
import type { GameView } from '../shared/types'
import { categories } from '../game'
import { CategoryIcon, weekdays } from './common'

const badges = [Footprints, Flame, Zap, Star, Swords, Shield, Sparkles, Award, Trophy, Crown]

export function Progress({ view }: { view: GameView }) {
  const max = Math.max(1, ...view.activity.map(day => day.count))
  return <div className="progress-grid">
    <section className="panel stack">
      <div className="between"><h2>Hero stats</h2><span className="level">{view.rank}</span></div>
      <div className="stats">
        {[
          ['Lifetime XP',view.xp], ['Best streak',view.bestStreak], ['Routines',view.completed],
          ['Surprises',view.surprises], ['Victories',view.victories], ['Quests',view.completed + view.surprises],
        ].map(([name, number]) => <div key={name}><strong>{number}</strong><small>{name}</small></div>)}
      </div>
      <h3>Last seven days</h3>
      <div className="activity">
        {view.activity.map(day => <div key={day.date}>
          {day.count}<span style={{height: 5 + (day.count / max) * 60}} />
          {weekdays[new Date(day.date + 'T12:00:00').getDay()]}
        </div>)}
      </div>
      <h3>Routines by category</h3>
      <div className="category-grid">
        {categories.map(c => <div className="flex items-center gap-2" key={c}>
          <CategoryIcon category={c} />{c} · {view.categoryCounts[c]}
        </div>)}
      </div>
    </section>
    <section className="panel stack">
      <div className="between"><h2>Achievements</h2>
        <span className="count">{view.achievements.filter(a => a.unlocked).length}/{view.achievements.length}</span>
      </div>
      {view.achievements.map((a,i) => {
        const Icon = badges[i % badges.length]
        return <div className="flex gap-3 items-center" key={a.id}>
          <span className={'badge ' + (a.unlocked ? 'earned' : '')}
            aria-label={a.unlocked ? 'Unlocked' : 'Locked'} role="img"><Icon size={20} /></span>
          <div><strong>{a.name}</strong><small>{a.description}</small></div>
        </div>
      })}
    </section>
  </div>
}
