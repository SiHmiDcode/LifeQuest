import { useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, Check, Flame, House, Settings as Gear, Shield, Swords, X } from 'lucide-react'
import { MotionConfig } from 'motion/react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { selectView } from './game'
import { useGameStore } from './platform'
import type { GameAction, Routine } from './shared/types'
import { BossCard, BossPage, Camp, Quests, Surprise } from './ui/Board'
import { HeroEditor, RoutineEditor, Routines } from './ui/Editors'
import { Progress } from './ui/Progress'
import { Settings } from './ui/Settings'
import { localDate, Modal } from './ui/common'
import { Welcome } from './ui/Welcome'
import { useWelcome } from './ui/useWelcome'
import { playEffect, unlockSound, watchAudioVisibility } from './ui/sounds'

const pages = { Today: House, Routines: BookOpen, Hero: Shield, Boss: Swords }
type Page = keyof typeof pages
type Dialog = { type: 'Settings' | 'Customize hero' } | { type: 'Edit quest' | 'Add quest'; routine?: Routine }

function useToday() {
  const [date, setDate] = useState(localDate)
  useEffect(() => {
    const refresh = () => setDate(localDate())
    const timer = window.setInterval(refresh, 1000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return date
}

export default function App() {
  const store = useGameStore()
  const date = useToday()
  const view = useMemo(() => selectView(store.events, date), [store.events, date])
  const [page, setPage] = useState<Page>('Today')
  const [dialog, setDialog] = useState<Dialog>()
  const [motion, setMotion] = useState(() => localStorage.getItem('motion') === 'off' ? 'off' : 'on')
  const reduced = motion === 'off'
  const { intro, finishIntro, replayIntro } = useWelcome(reduced)
  useEffect(watchAudioVisibility, [])
  const [toast, setToast] = useState('')
  const [problem, setProblem] = useState('')
  const { needRefresh: [update, setUpdate], updateServiceWorker } = useRegisterSW()
  const timer = useRef<number>(0)
  const busy = useRef(false)
  const recent = useRef({ key: '', time: 0 })

  function navigate(next: Page) {
    if (next !== page) playEffect('tap')
    setPage(next)
    window.scrollTo(0, 0)
  }
  function close() {
    setDialog(undefined)
    setProblem('')
  }
  function notify(text: string) {
    window.clearTimeout(timer.current)
    setToast(text)
    timer.current = window.setTimeout(() => setToast(''), 2300)
  }
  async function save(action: GameAction) {
    if (busy.current) return
    const key = action.type === 'complete' ? action.id : action.type
    if ((action.type === 'complete' || action.type === 'surprise') &&
      key === recent.current.key && Date.now() - recent.current.time < 320) return
    recent.current = { key, time: Date.now() }
    busy.current = true
    try {
      if (action.type === 'init') await store.startAdventure(action.player, action.routines)
      else await store.dispatch(action)
      close()
      const next = selectView(useGameStore.getState().events, localDate())
      const change = next.xp - view.xp
      const unlocked = next.achievements.find(a => a.unlocked && !view.achievements.some(old => old.id === a.id && old.unlocked))
      const messages: string[] = []
      if (change) messages.push((change > 0 ? '+' : '') + change + ' XP')
      if (next.level > view.level) messages.push('Level ' + next.level + '!')
      if (next.victories > view.victories) messages.push('Boss defeated!')
      if (unlocked) messages.push(unlocked.name)
      if (action.type === 'routine') messages.push('Routine saved')
      if (action.type === 'player' || action.type === 'init') messages.push('Hero saved')
      if (messages.length) notify(messages.join(' · '))
      if (next.level > view.level || next.victories > view.victories) playEffect('victory')
      else if (change > 0) playEffect(action.type === 'surprise' ? 'surprise' : 'complete')
      else playEffect(change < 0 ? 'undo' : 'save')
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'Unable to save. Please try again.')
    } finally {
      busy.current = false
    }
  }
  function edit(routine?: Routine) {
    setDialog(routine ? { type: 'Edit quest', routine } : { type: 'Add quest' })
  }
  const error = problem || store.error
  if (!store.ready) return <main className="loading"><img width={48} src="/icons/blade.png" alt="" />
    {error || 'Opening LifeQuest…'}{error && <button className="primary" onClick={() => location.reload()}>Retry</button>}</main>
  return <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
    <div data-motion={reduced ? 'off' : 'on'} onClickCapture={unlockSound} onKeyDownCapture={unlockSound}>
      {intro && <Welcome view={view} autoAdvance={intro === 'auto'} onFinish={finishIntro} />}
      <div inert={!!intro}>
      <header>
        <div className="wrap top">
          <button className="brand" onClick={() => navigate('Today')} aria-label="LifeQuest home">
            <img src="/icons/blade.png" alt="" /><span>Life<span>Quest</span></span>
          </button>
          <nav aria-label="Main">
            {Object.entries(pages).map(([name, Icon]) =>
              <button key={name} aria-current={page === name ? 'page' : undefined}
                onClick={() => navigate(name as Page)}><Icon size={19} />{name}</button>)}
          </nav>
          <div className="top-actions">
            <button className="streak" onClick={() => navigate('Hero')} title="Complete a scheduled routine to build your streak">
              <Flame size={20} fill="#ff912d" stroke="#ffbe55" />{view.streak} day streak
            </button>
            <button className="icon-btn" aria-label="Settings" onClick={() => setDialog({type:'Settings'})}><Gear size={21} /></button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {(page === 'Today' || page === 'Hero') &&
          <Camp view={view} customize={() => setDialog({ type:'Customize hero' })} />}
        {page === 'Today' && <div className="board">
          <Quests date={date} view={view} add={() => edit()} toggle={(id, done) => save({ type: 'complete', id, done })} />
          <aside>
            <BossCard view={view} date={date} open={() => navigate('Boss')} />
            <Surprise view={view} toggle={() => save({ type:'surprise', done: !view.surprise.done })} />
          </aside>
        </div>}
        {page === 'Routines' && <Routines view={view} edit={edit} />}
        {page === 'Hero' && <Progress view={view} />}
        {page === 'Boss' && <BossPage view={view} date={date} back={() => navigate('Today')} />}
      </main>
      {dialog && <Modal title={dialog.type} close={close}>
        {dialog.type === 'Customize hero' && <HeroEditor view={view} onboarding={store.canChooseStarters}
          save={(player, routines) => save(routines ? { type:'init', player, routines } : { type:'player', player })} />}
        {(dialog.type === 'Edit quest' || dialog.type === 'Add quest') &&
          <RoutineEditor initial={dialog.routine} save={routine => save({ type:'routine', routine })} />}
        {dialog.type === 'Settings' && <Settings motion={motion}
          changeMotion={next => {
            setMotion(next)
            localStorage.setItem('motion', next)
          }}
          replayIntro={reduced ? undefined : () => {
            close()
            playEffect('welcome')
            replayIntro()
          }} />}
        {problem && <p role="alert">{problem}</p>}
      </Modal>}
      {!dialog && (error || toast || update) && <div className="toast" role="status">
        {error ? <>{error}<button aria-label="Dismiss" onClick={() => {setProblem(''); store.clearError()}}><X size={17} /></button></>
          : toast ? <><Check size={18} />{toast}</> : <>
            <button onClick={() => updateServiceWorker(true)}>Update LifeQuest</button>
            <button aria-label="Later" onClick={() => setUpdate(false)}><X size={17} /></button>
          </>}
      </div>}
      </div>
    </div>
  </MotionConfig>
}
