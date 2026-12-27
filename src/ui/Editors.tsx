import { useState } from 'react'
import { Archive, Check, ChevronRight, Pause, Play, Plus } from 'lucide-react'
import { categories, starters } from '../game'
import type { Appearance, GameView, Player, Routine } from '../shared/types'
import { CompanionSprite, HeroSprite } from './art'
import { CategoryIcon, dayOrder, weekdays } from './common'

const options = {
  heroClass: ['Ranger', 'Warrior', 'Mage', 'Rogue'],
  hair: ['Wavy', 'Short', 'Long', 'Spiky'],
  weapon: ['Bow', 'Sword', 'Staff', 'Daggers', 'None'],
  accessory: ['Scarf', 'Hood', 'Hat', 'None'],
  companion: ['Fox', 'Cat', 'Owl', 'None'],
}

const colors = {
  skin: ['#ffe1c1', '#efb381', '#c8865c', '#945638', '#663a2d', '#402729'],
  hairColor: ['#302331', '#78422f', '#bf5a33', '#f5bd62', '#a786ef', '#d6e4f6'],
  outfit: ['#448c62', '#4e83cb', '#9a5cdf', '#b9434d', '#e88e42', '#444457'],
}

export function HeroEditor({ view, onboarding, save }: {
  view: GameView; onboarding: boolean; save: (hero: Player, routines?: Routine[]) => void
}) {
  const [name, setName] = useState(view.player.name)
  const [appearance, setAppearance] = useState(view.player.appearance)
  const [selected, setSelected] = useState(starters.map(q => q.id))
  function update(key: keyof Appearance, value: string) {
    setAppearance({ ...appearance, [key]: value })
  }
  function select(key: keyof typeof options, label: string) {
    return <label>{label}
      <select value={appearance[key]} onChange={e => update(key, e.target.value)}>
        {options[key].map(option => <option key={option}>{option}</option>)}
      </select>
    </label>
  }
  function palette(key: keyof typeof colors, label: string) {
    return <fieldset className="palette">
      <legend>{label}</legend>
      {colors[key].map(hex => <button type="button" key={hex} style={{background:hex}}
        aria-pressed={appearance[key] === hex} aria-label={label + ' ' + hex}
        onClick={() => update(key, hex)}>
        {hex === appearance[key] && <Check size={17} strokeWidth={3} />}
      </button>)}
      <input type="color" aria-label={'Custom ' + label} value={appearance[key]}
        onChange={e => update(key, e.target.value)} />
    </fieldset>
  }
  return <form className="stack" onSubmit={e => {
    e.preventDefault()
    if (name.trim()) save({ name:name.trim(), appearance }, onboarding
      ? starters.filter(q => selected.includes(q.id)) : undefined)
  }}>
    <div className="preview">
      <HeroSprite appearance={appearance} level={view.level} className="preview-hero" />
      <CompanionSprite companion={appearance.companion} className="preview-pet" />
    </div>
    <div className="form-grid">
      <label>Hero name<input required value={name} maxLength={20} onChange={e => setName(e.target.value)} /></label>
      {select('heroClass', 'Class')}
      {select('hair', 'Hairstyle')}
      {select('weapon', 'Weapon')}
      {select('accessory', 'Accessory')}
      {select('companion', 'Companion')}
    </div>
    {palette('skin', 'Skin tone')}
    {palette('hairColor', 'Hair color')}
    {palette('outfit', 'Outfit')}
    {onboarding && <fieldset className="starters">
      <legend>Starter routines</legend>
      {starters.map(q => <label key={q.id}>
        <input type="checkbox" checked={selected.includes(q.id)}
          onChange={e => setSelected(e.target.checked ? [...selected, q.id] : selected.filter(id => id !== q.id))} />
        {q.title}
      </label>)}
    </fieldset>}
    <button className="primary" disabled={!name.trim()}>{onboarding ? 'Start adventure' : 'Save hero'}</button>
  </form>
}

export function RoutineEditor({ initial, save }: { initial?: Routine; save: (routine: Routine) => void }) {
  const [routine, setRoutine] = useState<Routine>(() => initial ?? {
    id: crypto.randomUUID(), title: '', category: 'Body', weekdays: dayOrder, status: 'active',
  })
  const { title, category, weekdays: days, status } = routine
  function setDays(next: number[]) { setRoutine({ ...routine, weekdays: next }) }
  return <form className="stack" onSubmit={e => {
    e.preventDefault()
    if (title.trim() && days.length) save({ ...routine, title: title.trim() })
  }}>
    <label>Quest name<input required maxLength={80} value={title} placeholder="e.g. Stretch for five minutes"
      onChange={e => setRoutine({ ...routine, title: e.target.value })} /></label>
    <fieldset>
      <legend>Category</legend>
      <div className="category-grid">
        {categories.map(c => <button type="button" key={c} aria-pressed={c === category}
          onClick={() => setRoutine({ ...routine, category: c })}><CategoryIcon category={c} />{c}</button>)}
      </div>
    </fieldset>
    <fieldset>
      <legend>Repeat on</legend>
      <div className="days">
        {dayOrder.map(day => <button key={day} type="button" aria-pressed={days.includes(day)}
          onClick={() => setDays(days.includes(day) ? days.filter(d => d !== day) : [...days, day])}>
          {weekdays[day]}</button>)}
      </div>
      <div className="flex gap-4 mt-2">
        <button type="button" className="link" onClick={() => setDays(dayOrder)}>Every day</button>
        <button type="button" className="link" onClick={() => setDays(dayOrder.slice(0, 5))}>Weekdays</button>
      </div>
      {!days.length && <p>Select at least one day.</p>}
    </fieldset>
    <button className="primary" disabled={!title.trim() || !days.length}>{initial ? 'Save changes' : 'Create quest'}</button>
    {initial && <div className="between">
      <button type="button" className="text-btn" onClick={() => save({ ...initial, status: status === 'active' ? 'paused' : 'active' })}>
        {status === 'active' ? <><Pause size={16} />Pause</> : <><Play size={16} />Resume</>}
      </button>
      {status !== 'archived' && <button type="button" className="text-btn danger"
        onClick={() => save({ ...initial, status: 'archived' })}><Archive size={16} />Archive</button>}
    </div>}
  </form>
}

export function Routines({ view, edit }: { view: GameView; edit: (q?: Routine) => void }) {
  const [archived, setArchived] = useState(false)
  const filtered = view.routines.filter(q => (q.status === 'archived') === archived)
  return <section className="panel routine-page stack">
    <div className="between">
      <h2>Routines</h2>
      <button className="primary" onClick={() => edit()}><Plus size={18} />Add quest</button>
    </div>
    <div className="flex gap-4">
      <button className="link" aria-pressed={!archived} onClick={() => setArchived(false)}>My routines</button>
      <button className="link" aria-pressed={archived} onClick={() => setArchived(true)}>Archived</button>
    </div>
    {!filtered.length && <p>{archived ? 'No archived routines.' : 'Add a routine to begin.'}</p>}
    <div className="quest-list">
      {filtered.map(q => <button key={q.id} className="quest" onClick={() => edit(q)}>
        <CategoryIcon category={q.category} />
        <span className="quest-title"><strong>{q.title}</strong>
          <small>{q.status === 'paused' && 'Paused · '}{q.weekdays.length === 7 ? 'Every day'
            : dayOrder.filter(d => q.weekdays.includes(d)).map(d => weekdays[d]).join(' · ')}</small>
        </span>
        <ChevronRight size={18} />
      </button>)}
    </div>
  </section>
}
