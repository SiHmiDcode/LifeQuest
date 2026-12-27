import { useEffect, useRef, type ReactNode } from 'react'
import { BookOpen, CodeXml, Dumbbell, HeartHandshake, Leaf, ListChecks, X } from 'lucide-react'
import type { Category } from '../shared/types'

export function CategoryIcon({ category }: { category: Category }) {
  const Icon = {
    Mind: BookOpen, Craft: CodeXml, Body: Dumbbell,
    Life: ListChecks, Wellbeing: Leaf, Social: HeartHandshake,
  }[category]
  return <span className={'category ' + category}><Icon size={23} /></span>
}

export function Star() {
  return <span aria-hidden="true" className="star" />
}

export function XP({ amount }: { amount: number }) {
  return <span className="reward"><Star />+{amount} XP</span>
}

export function Meter({ current, max, label }: { current: number; max: number; label: string }) {
  return <div className="meter" role="progressbar" aria-label={label} aria-valuemin={0}
    aria-valuemax={max || 1} aria-valuenow={current}>
    <div style={{ width: (max ? current / max * 100 : 0) + '%' }} />
  </div>
}

export function Modal({ title, close, children }: {
  title: string; close: () => void; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} aria-labelledby="modal-title" onCancel={close}
    onClick={e => { if (e.target === ref.current) close() }}>
    <div className="modal-body">
      <div className="between modal-heading">
        <h2 id="modal-title">{title}</h2>
        <button aria-label="Close" type="button" className="icon-btn" onClick={close}><X size={21} /></button>
      </div>
      {children}
    </div>
  </dialog>
}

export function localDate() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const dayOrder = [1, 2, 3, 4, 5, 6, 0]

export function clockLabel(date: string) {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-US',
    {weekday: 'long', month: 'long', day: 'numeric'})
}
