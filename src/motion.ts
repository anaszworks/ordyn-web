import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const rise = { y: 20, opacity: 0, duration: .66, ease: 'power3.out' }
const masked = { yPercent: 24, clipPath: 'inset(0% -2% 100% -2%)' }
const line = {
  yPercent: 0, clipPath: 'inset(0% -2% 0% -2%)', duration: .88, ease: 'power4.out',
  clearProps: 'clipPath,transform',
}
const entrance = (trigger: string | Element, start = 'top 86%') =>
  gsap.timeline({ scrollTrigger: { trigger, start, toggleActions: 'play none none none' } })

export function usePageMotion() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.hero .tag', { y: 8, opacity: 0, duration: .55 })
        .fromTo('.hero h1 span', masked, { ...line, stagger: .115 }, .07)
        .from('.hero p', { ...rise, y: 12 }, .34)
        .from('.actions a', { ...rise, y: 12, stagger: .065 }, .45)
        .from('.dashboard', {
          y: 52, scale: .978, transformOrigin: '50% 0%', opacity: 0,
          duration: 1.14, ease: 'power4.out', clearProps: 'transform,opacity,transformOrigin',
        }, .44)

      entrance('.intro')
        .fromTo('.intro h2 span', masked, { ...line, stagger: .095 })
        .from('.intro p', rise, .19)

      gsap.utils.toArray<HTMLElement>('.problem li').forEach((item, i) => {
        const lead = item.querySelectorAll('.mono')
        const offset = matchMedia('(min-width: 621px)').matches ? i * .11 : 0
        entrance(item, 'top 89%')
          .fromTo(lead, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .7, ease: 'power3.inOut', clearProps: 'clipPath' }, offset)
          .fromTo(item.querySelectorAll('h3'), masked, line, offset + .12)
          .from(item.querySelectorAll('p'), { ...rise, y: 12 }, offset + .24)
      })

      // Trace the same order number from Sales to Inventory, also on the vertical layout.
      entrance('.handoff', 'top 80%')
        .from('.handoff figure:first-child', { ...rise, y: 16, duration: .76 })
        .fromTo('.connector', { '--trace': 0 }, { '--trace': 1, duration: .72, ease: 'power2.inOut' }, .22)
        .from('.connector span', { scale: .9, opacity: 0, duration: .42, ease: 'power2.out' }, .46)
        .from('.connector svg', { x: -4, opacity: 0, duration: .26 }, .61)
        .from('.handoff figure:last-child', { ...rise, duration: .78 }, .72)

      gsap.utils.toArray<HTMLElement>('.features article').forEach((tile, i) => {
        const delay = tile.getBoundingClientRect().left > innerWidth / 3 && i > 0 ? .08 : 0
        entrance(tile, 'top 91%')
          .from(tile, { ...rise, y: 18, duration: .72, clearProps: 'opacity,transform' }, delay)
          .from(tile.querySelectorAll('img'), { y: 14, duration: .84, stagger: .07, ease: 'power3.out', clearProps: 'transform' }, delay + .04)
      })

      gsap.utils.toArray<HTMLElement>('.solution').forEach((row, i) => {
        const plate = row.querySelector('.plate')!
        entrance(plate, 'top 83%')
          .fromTo(plate, {
            clipPath: i ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)',
          }, {
            clipPath: 'inset(0% 0% 0% 0%)', duration: .88, ease: 'power3.inOut', clearProps: 'clipPath',
          })
          .fromTo(plate, { '--return': i ? '-44px' : '44px' }, { '--return': '0px', duration: 1.28, ease: 'power3.out' }, .18)
          .from(row.querySelectorAll('.plate img'), {
            y: 25, x: i ? -14 : 14, opacity: 0, duration: .84,
            stagger: .095, ease: 'power3.out', clearProps: 'opacity,transform',
          }, .35)
      })

      entrance('.closing', 'clamp(top 82%)')
        .fromTo('.closing', { '--plane': .88 }, { '--plane': 1, duration: 1.45, ease: 'power3.out' })
        .fromTo('.closing h2 span', masked, { ...line, stagger: .11 }, .05)
        .from('.closing p, .closing .button', { ...rise, stagger: .085 }, .34)
    })
    media.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.hero', { '--drift': '0px' }, {
        '--drift': '42px', ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .45 },
      })
    })

    const refresh = () => ScrollTrigger.refresh()
    const timer = requestAnimationFrame(refresh)
    document.fonts.addEventListener('loadingdone', refresh)
    return () => {
      cancelAnimationFrame(timer)
      document.fonts.removeEventListener('loadingdone', refresh)
      media.revert()
    }
  }, [])
}