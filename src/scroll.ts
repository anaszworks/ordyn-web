import { useLayoutEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let scroller: Lenis | undefined

// Workflow selections must also replace any pending wheel destination.
export function scrollPage(top: number, immediate = false) {
  if (scroller) scroller.scrollTo(top, { immediate })
  else window.scrollTo({ top, behavior: immediate ? 'instant' : 'auto' })
}

export function usePageScroll() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
      const lenis = new Lenis({
        autoRaf: false,
        smoothWheel: true,
        syncTouch: false,
        lerp: 0.115,
        wheelMultiplier: 0.95,
      })
      scroller = lenis

      // Keep native window coordinates for ScrollTrigger's fixed pin.
      const tick = (seconds: number) => lenis.raf(seconds * 1000)
      const update = () => ScrollTrigger.update()
      const resize = () => lenis.resize()
      lenis.on('scroll', update)
      gsap.ticker.add(tick, false, true)
      ScrollTrigger.addEventListener('refresh', resize)

      function navigate(event: MouseEvent) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
            event.ctrlKey || event.shiftKey || event.altKey) return
        const link = event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null
        if (!link || link.target || !link.hash) return
        const target = document.getElementById(link.hash.slice(1))
        if (!target) return
        event.preventDefault()
        if (location.hash !== link.hash) history.pushState(null, '', link.hash)
        // Lenis reads the existing scroll-padding-top for the fixed header.
        lenis.scrollTo(target, { lerp: 0.14 })
      }

      const reset = () => lenis.reset()
      document.addEventListener('click', navigate)
      window.addEventListener('popstate', reset)
      return () => {
        document.removeEventListener('click', navigate)
        window.removeEventListener('popstate', reset)
        ScrollTrigger.removeEventListener('refresh', resize)
        gsap.ticker.remove(tick)
        lenis.off('scroll', update)
        lenis.destroy()
        scroller = undefined
      }
    })
    return () => media.revert()
  }, [])
}
