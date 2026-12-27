import { useCallback, useEffect, useState } from 'react'

type Intro = 'first' | 'auto' | null

function entryMode(): Intro {
  return localStorage.getItem('enteredCamp') ? 'auto' : 'first'
}

function isStandalone() {
  const ios = navigator as Navigator & { standalone?: boolean }
  return ios.standalone || window.matchMedia('(display-mode: standalone)').matches
}

export function useWelcome(reduced: boolean) {
  const [intro, setIntro] = useState<Intro>(() => reduced ? null : entryMode())

  useEffect(() => {
    if (reduced) {
      setIntro(null)
      return
    }

    // Unmount Welcome while suspended so its animation and timer restart
    // together. Browser tabs only replay after an actual history restore.
    let pending = false
    function suspend() {
      pending = true
      setIntro(null)
    }
    function resume() {
      if (!pending || document.hidden) return
      pending = false
      setIntro(entryMode())
    }
    function visibilityChanged() {
      if (document.hidden) {
        if (isStandalone()) suspend()
      } else {
        resume()
      }
    }
    function pageHidden(event: PageTransitionEvent) {
      if (event.persisted) suspend()
    }
    function pageShown(event: PageTransitionEvent) {
      if (!event.persisted) return
      pending = true
      resume()
    }

    if (document.hidden && isStandalone()) suspend()
    document.addEventListener('visibilitychange', visibilityChanged)
    window.addEventListener('pagehide', pageHidden)
    window.addEventListener('pageshow', pageShown)
    return () => {
      document.removeEventListener('visibilitychange', visibilityChanged)
      window.removeEventListener('pagehide', pageHidden)
      window.removeEventListener('pageshow', pageShown)
    }
  }, [reduced])

  const finishIntro = useCallback(() => {
    localStorage.setItem('enteredCamp', '1')
    setIntro(null)
  }, [])

  const replayIntro = useCallback(() => {
    if (!reduced) setIntro('auto')
  }, [reduced])

  return { intro: reduced ? null : intro, finishIntro, replayIntro }
}
