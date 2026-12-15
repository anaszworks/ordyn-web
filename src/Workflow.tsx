import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollPage } from './scroll'

gsap.registerPlugin(ScrollTrigger)

const stages = [
  ['Create a quotation.', 'Choose a customer, add products and set prices. A quotation holds no stock.', 'Customer and quotation information with financial summary.'],
  ['Convert to a sales order.', 'Convert the accepted quotation into a draft. No stock is reserved at this stage.', 'Converted quotation QUO-0024 linked to draft sales order SO-0018.'],
  ['Confirm and reserve stock.', 'Confirm only when every line has enough stock. ORDYN reserves it on confirmation.', 'SO-0018 confirmed and fully reserved after stock verification.'],
  ['Prepare the order.', 'Check each prepared quantity against the order before reviewing dispatch.', 'SO-0018 in preparation with required and reserved quantities.'],
  ['Dispatch.', 'Dispatch reduces physical stock and uses the reservation in the same step.', 'SO-0018 dispatched. Dispatch DSP-0008 released reservation RSV-0018.'],
]

export default function Workflow() {
  const [active, setActive] = useState(0)
  const section = useRef<HTMLElement>(null)
  const pin = useRef<ScrollTrigger | null>(null)
  const touch = useRef<[number, number] | null>(null)

  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    // Only pin where both columns fit in the viewport together.
    media.add('(min-width: 901px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)', () => {
      const sync = (self: ScrollTrigger) => {
        setActive(Math.min(stages.length - 1, Math.floor(self.progress * stages.length)))
      }
      const trigger = ScrollTrigger.create({
        id: 'order-workflow',
        trigger: section.current,
        // Center the composition in the visible area below the sticky header.
        start: () => {
          const header = document.querySelector('.site-bar')!.clientHeight
          const center = (innerHeight + header) / 2
          const panel = section.current!.querySelector('#stage-panel')!.getBoundingClientRect()
          const belowCenter = panel.bottom - section.current!.getBoundingClientRect().top - section.current!.offsetHeight / 2
          return 'center ' + Math.min(center, innerHeight - belowCenter - 8) + 'px'
        },
        end: () => '+=' + Math.round(Math.min(innerHeight * .56, 540) * stages.length),
        pin: true,
        anticipatePin: 1,
        refreshPriority: 1,
        onUpdate: sync,
        onRefresh: sync,
      })
      pin.current = trigger
      return () => { pin.current = null }
    })
    return () => media.revert()
  }, [])

  function select(index: number) {
    if (index < 0 || index >= stages.length) return
    const track = pin.current
    if (track) {
      // Jump within the stationary pin to avoid flashing intermediate panels.
      const target = track.start + (track.end - track.start) * (index + .5) / stages.length
      scrollPage(target, true)
      ScrollTrigger.update()
    }
    setActive(index)
  }

  return (
    <section className="workflow" ref={section} aria-labelledby="workflow-title">
      <div className="wrap">
        <span className="mono">How it works</span>
        <h2 id="workflow-title">From first quote to final dispatch.</h2>
        <div className="process">
          <ol aria-label="Order stages">
            {stages.map(([title, description], i) => (
              <li key={title} aria-current={active === i ? 'step' : undefined}>
                <h3>
                  <button type="button" aria-pressed={active === i} aria-controls="stage-panel"
                    aria-describedby={active === i ? 'stage-' + i : undefined}
                    onClick={() => select(i)}>
                    <span className="mono" aria-hidden>0{i + 1}</span>
                    {title}
                  </button>
                </h3>
                <div className="stage-detail" aria-hidden={active !== i}>
                  <div><p id={'stage-' + i}>{description}</p></div>
                </div>
              </li>
            ))}
          </ol>
          <figure id="stage-panel" aria-live="polite" aria-atomic="true"
            onTouchStart={e => {
              const finger = e.touches[0]
              touch.current = e.touches.length === 1 ? [finger.clientX, finger.clientY] : null
            }}
            onTouchEnd={e => {
              if (!touch.current) return
              const dx = e.changedTouches[0].clientX - touch.current[0]
              const dy = e.changedTouches[0].clientY - touch.current[1]
              touch.current = null
              if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 2)) select(active - Math.sign(dx))
            }}>
            {stages.map(([title, , alt], i) =>
              <img key={title} src={'/workflow/0' + (i + 1) + '.webp'} width="1570" height="1184"
                decoding="async" loading="lazy" aria-hidden={active !== i}
                alt={'Step ' + (i + 1) + ' of 5. ' + alt} />
            )}
          </figure>
        </div>
      </div>
    </section>
  )
}
