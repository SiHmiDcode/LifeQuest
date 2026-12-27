import { useEffect, useRef } from 'react'
import { Volume2 } from 'lucide-react'
import type { GameView } from '../shared/types'
import { HeroSprite, CompanionSprite, Campfire } from './art'
import { musicEnabled, playEffect, soundEnabled } from './sounds'
import './welcome.css'

export function Welcome({ view, autoAdvance, onFinish }: {
  view: GameView; autoAdvance: boolean; onFinish: () => void
}) {
  // An installed app can reopen over an editor. Keep the draft and put
  // the welcome above it, then return focus to the same field.
  const screen = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = screen.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  useEffect(() => {
    if (!autoAdvance) return
    const timer = window.setTimeout(onFinish, 2800)
    return () => window.clearTimeout(timer)
  }, [autoAdvance, onFinish])

  const { name, appearance } = view.player
  return <dialog ref={screen} className="welcome-screen" aria-label="Welcome to LifeQuest" onCancel={onFinish}>
    <button className="welcome" data-auto={autoAdvance} onClick={() => {
      playEffect('welcome')
      onFinish()
    }} aria-label="Enter camp">
      <span className="intro-title">
        <span className="brand"><img src="/icons/blade.png" alt="" /><span>Life<span>Quest</span></span></span>
        <span>{view.xp ? 'Welcome back' : 'Welcome'}, {name}!</span>
      </span>
      <span className="travelers" aria-hidden="true">
        <CompanionSprite companion={appearance.companion} className="travel-pet" />
        <HeroSprite appearance={appearance} level={view.level} className="travel-hero" />
      </span>
      <span className="intro-fire" aria-hidden="true">
        <Campfire />
        <i /><i /><i />
      </span>
      <span className="skip">{(soundEnabled() || musicEnabled()) && <Volume2 size={17} />}Enter camp</span>
    </button>
  </dialog>
}
