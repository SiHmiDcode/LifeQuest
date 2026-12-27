import { ArrowRight, CalendarDays, Check, ChevronRight, Clock3, Pencil, Plus, Sparkles, Swords, Heart } from 'lucide-react'
import { motion } from 'motion/react'
import type { GameView } from '../shared/types'
import { rules } from '../shared/rules'
import { BossSprite, Campfire, CompanionSprite, HeroSprite } from './art'
import { CategoryIcon, clockLabel, Meter, Star, XP } from './common'
import { playEffect } from './sounds'
import './chest.css'

export function Camp({ view, customize }: { view: GameView; customize: () => void }) {
  const { player, level, xp } = view
  const progress = xp % rules.levelXP
  return <section className="camp">
    <div className="camp-text">
      <div className="flex items-center gap-3">
        <span className="level">Lv. {level}</span>
        <span className="role">{player.appearance.heroClass}</span>
      </div>
      <h1 title={player.name}>{player.name}</h1>
      <div className="xp-details between">
        <span className="flex items-center gap-2"><Star /> XP</span>
        <span>{progress} / {rules.levelXP}</span>
      </div>
      <div className="xp-track">
        <Meter current={progress} max={rules.levelXP} label="Experience" />
        {xp > 0 && <span key={xp} className="particles" aria-hidden="true" style={{left: progress / rules.levelXP * 100 + '%'}}>
          <Star /><Star /><Star />
        </span>}
      </div>
      <button className="customize" onClick={customize}><Pencil size={15} /> Customize</button>
    </div>
    <div className="actors">
      {player.appearance.companion !== 'None' && <button className="pet" aria-label="Greet companion"
        onClick={() => playEffect('companion')}>
        <CompanionSprite companion={player.appearance.companion} />
      </button>}
      <button className="hero" aria-label="Cheer for hero" onClick={() => playEffect('hero')}>
        <HeroSprite appearance={player.appearance} level={level} />
      </button>
      <Campfire className="fire" />
    </div>
  </section>
}

function Tick({ done }: { done: boolean }) {
  return <span className="tick">{done && <motion.span initial={{ scale: .5 }} animate={{ scale: 1 }}>
    <Check size={17} strokeWidth={3.5} /></motion.span>}</span>
}

export function Quests({ view, date, add, toggle }: {
  view: GameView; date: string; add: () => void; toggle: (id: string, done: boolean) => void
}) {
  const count = view.today.filter(q => q.done).length
  return <section className="panel quests">
    <div className="between quest-heading">
      <div>
        <div className="flex items-center gap-3">
          <h2>Today’s quests</h2>
          <span className="count">{count}/{view.today.length}</span>
        </div>
        <span className="date"><CalendarDays size={15} />{clockLabel(date)}</span>
      </div>
      <button className="primary" onClick={add}><Plus size={18} /> Add quest</button>
    </div>
    {view.today.length === 0 && <p className="empty">A day of rest. Add a quest or try today’s surprise.</p>}
    <div className="quest-list">
      {view.today.map(q => <button className={'quest' + (q.done ? ' done' : '')}
        aria-pressed={q.done} onClick={() => toggle(q.id, !q.done)} key={q.id}>
        <CategoryIcon category={q.category} />
        <span className="quest-title"><strong>{q.title}</strong><small>{q.category}</small></span>
        <XP amount={rules.routineXP} />
        <Tick done={q.done} />
      </button>)}
    </div>
  </section>
}

function Chest() {
  return <svg viewBox="0 0 36 30" aria-hidden="true" className="chest" shapeRendering="crispEdges">
    <path fill="#241437" d="M3 10h31v15h-2v2H5v-2H3z"/>
    <path fill="#ffa833" d="M5 9h27v7H5z"/>
    <path fill="#fff78b" d="M7 10h23v5H7z"/>
    <path fill="#ffffdc" d="M10 11h16v3H10z"/>
    <g className="chest-lid">
      <path fill="#241437" d="M3 10h2V7h3V5h21v2h3v3h2v6H3z"/>
      <path fill="#dd8539" d="M5 10h2V8h2V7h19v1h2v2h2v5H5z"/>
      <path fill="#823756" d="M5 12h27v2H5z"/>
      <path fill="#c05744" d="M5 13h20v1H5z"/>
      <path fill="#ffc145" d="M5 10h2V8h2V7h3v2h-2v3H8v2H5zm16-3h4v2h-2v3h-1v2h-3v-4h2zm7 0v2h2v3h2v-2h-2V8zM5 14h27v2H5z"/>
      <path fill="#fff497" d="M5 14h17v1H5zM7 9h2v2H7zm14 0h2v2h-2z"/>
    </g>
    <g className="chest-light">
      <path fill="#ffcd48" opacity=".6" d="M5 16V8h2v2h2v2h3V5h2v3h2v2h5V8h2V5h2v7h2v-2h2V8h2v8z"/>
      <path fill="#fffcd3" d="M7 14h4v-2h3v-2h8v2h4v2h4v2H7z"/>
    </g>
    <g className="chest-coin">
      <path fill="#a7482d" d="M16 1h5v1h1v1h1v5h-1v1h-1v1h-5V9h-1V8h-1V3h1V2h1z"/>
      <path fill="#ffd539" d="M16 1h5v1h1v1h1v4h-1v1h-1v1h-5V8h-1V7h-1V3h1V2h1z"/>
      <path fill="#ec8c1d" d="M17 3h3v1h1v2h-1v1h-3V6h-1V4h1z"/>
      <path fill="#ffffb4" d="M16 1h5v1h-5zM15 2h2v1h-2zM18 3h1v4h-1z"/>
    </g>
    <path fill="#823756" d="M5 16h27v7H5z"/>
    <path fill="#c05744" d="M5 18h20v2H5z"/>
    <path fill="#612749" d="M25 16h7v8h-7z"/>
    <path fill="#ffc145" d="M5 16h3v6H5zm14 0h3v6h-3zM5 22h27v2H5z"/>
    <path fill="#fff497" d="M5 22h17v1H5z"/>
    <path fill="#45244c" d="M10 12h8v7h-8z"/>
    <path fill="#ffda54" d="M11 13h6v5h-6z"/>
    <path fill="#653453" d="M13 14h2v3h-2z"/>
    <path className="chest-gleam" fill="#fffee0" d="M5 14h5v1H5zm0 8h4v1H5z"/>
    <g fill="#fff198">
      <path className="chest-spark" d="M0 3h2V1h1v2h2v1H3v2H2V4H0z"/>
      <path className="chest-spark" d="M30 2h2V0h1v2h2v1h-2v2h-1V3h-2z"/>
      <path className="chest-spark" d="M0 18h1v-1h1v1h1v1H2v1H1v-1H0z"/>
      <path className="chest-spark" d="M30 21h2v-2h1v2h2v1h-2v2h-1v-2h-2z"/>
    </g>
  </svg>
}

export function Surprise({ view, toggle }: { view: GameView; toggle: () => void }) {
  const { done, title } = view.surprise
  return <button className={'surprise panel' + (done ? ' done' : '')} onClick={toggle} aria-pressed={done}>
    <div className="between">
      <h3><Sparkles size={20} /> Surprise quest</h3>
      <span className="optional">Optional</span>
    </div>
    <div className="bonus-row">
      <Chest />
      <span className="quest-title"><strong>{title}</strong><XP amount={rules.surpriseXP} /></span>
      <Tick done={done} />
    </div>
  </button>
}

export function BossCard({ view, date, open }: { view: GameView; date: string; open?: () => void }) {
  const { id, name, hp, maxHp } = view.boss
  const days = 7 - (new Date(date + 'T12:00:00').getDay() + 6) % 7
  const contents = <>
    <div className="between">
      <h3><Swords size={21} />Weekly boss</h3>
      {open && <ChevronRight size={20} />}
    </div>
    <div className="arena">
      <BossSprite key={hp} bossId={id} className={'monster' + (hp < maxHp ? ' hit' : '')} />
      <div>
        <h2>{name}</h2>
        <div className="deadline"><Clock3 size={14} />{days === 1 ? 'Last day' : days + ' days left'}</div>
      </div>
    </div>
    <div className="boss-bottom">
      <div className="between">
        <span className="health"><Heart size={16} fill="currentColor" />
          {maxHp === 0 ? 'Resting' : hp === 0 ? 'Defeated' : hp + ' / ' + maxHp + ' HP'}
        </span>
        <XP amount={rules.victoryXP} />
      </div>
      <Meter current={hp} max={maxHp} label="Boss health" />
    </div>
  </>
  return open ? <button className="panel boss" onClick={open}>{contents}</button>
    : <section className="panel boss">{contents}</section>
}

export function BossPage({ view, date, back }: { view: GameView; date: string; back: () => void }) {
  return <div className="boss-page">
    <BossCard view={view} date={date} />
    <section className="panel stack">
      <h2>Weekly battle</h2>
      <p>Each completed routine deals 1 damage. Defeat the boss to earn {rules.victoryXP} XP.
        A new challenger appears every Monday.</p>
      <p>Health is set to {Math.round(rules.bossRatio * 100)}% of scheduled quests at the start of the week,
        rounded up. Your first week only counts the days left when you begin.</p>
      <div className="between"><strong>Damage dealt</strong>{view.boss.maxHp - view.boss.hp}</div>
      <div className="between"><strong>Lifetime victories</strong>{view.victories}</div>
      <button onClick={back} className="primary">Today's quests <ArrowRight size={16} /></button>
    </section>
  </div>
}
