import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, ArrowUp, ArrowUpRight, Menu, Minus, Plus, X } from 'lucide-react'
import './navigation.css'
import { usePageMotion } from './motion'
import { scrollPage, usePageScroll } from './scroll'
import './motion.css'
import Workflow from './Workflow'
import { ProductImage } from './ProductImage'

const navigation = [
  ['Product', '#product'],
  ['Solutions', '#solutions'],
  ['How it works', '#how-it-works'],
  ['FAQ', '#faq'],
]

function Logo() {
  return <a className="logo" href="#top" aria-label="ORDYN home"><img src="/ordyn.svg" width="116" height="34" alt="ORDYN" /></a>
}

function ProductLink({ children = 'Explore the product', variant = 'primary' }: { children?: ReactNode, variant?: 'primary' | 'compact' | 'text' }) {
  return (
    <a className={variant === 'text' ? 'demo-link' : 'button ' + variant} href="#how-it-works">
      {children}
      {variant === 'compact' && <ArrowUpRight size={18} aria-hidden />}
      {variant === 'primary' && <ArrowRight size={21} aria-hidden />}
    </a>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  return (
    <header className="wrap masthead" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }} onKeyDown={event => {
      if (open && event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }}>
      <Logo />
      <button className="menu-toggle" ref={toggle} type="button" aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'} aria-controls="site-nav" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <nav id="site-nav" aria-label="Main" className={open ? 'open' : ''}>
        {navigation.map(([name, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{name}</a>)}
      </nav>
      <ProductLink variant="compact">Explore demo</ProductLink>
    </header>
  )
}

function PageNavigation() {
  const bar = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const hero = document.querySelector<HTMLElement>('.hero')!
    const header = bar.current!
    const button = back.current!
    const edge = document.querySelector<HTMLElement>('.viewport-edge')!
    // At narrow widths, park in the nearest gap above a right-edge
    // control or product detail once scrolling settles.
    const obstacles = document.querySelectorAll(
      'main img:not(#stage-panel img), #stage-panel, .questions svg, footer a, footer small, .handoff figcaption'
    )
    let settle = 0
    const park = () => {
      let lift = 0
      if (window.innerWidth <= 1100) {
        const left = button.getBoundingClientRect().left
        const bottom = window.innerHeight - parseFloat(getComputedStyle(button).bottom)
        const boxes = Array.from(obstacles, el => el.getBoundingClientRect())
          .filter(box => box.right > left - 4 && box.top < bottom + 4 && box.height)
          .sort((a, b) => b.top - a.top)
        for (const box of boxes) {
          if (box.bottom < bottom - lift - 48) break
          if (box.top > bottom - Math.min(160, innerHeight * .2)) lift = bottom - box.top + 6
        }
      }
      button.style.translate = '0 ' + -lift + 'px'
    }
    const update = () => {
      const visible = hero.getBoundingClientRect().bottom <= header.offsetHeight
      const remaining = document.documentElement.scrollHeight - window.innerHeight - window.scrollY
      edge.style.setProperty('--edge-opacity', String(Math.min(1, Math.max(0, remaining / 100))))
      header.classList.toggle('scrolled', window.scrollY > 0)
      button.classList.toggle('visible', visible)
      if (button.disabled === visible) button.disabled = !visible
      clearTimeout(settle)
      if (visible) settle = window.setTimeout(park, 100)
    }
    const observer = new ResizeObserver(update)
    observer.observe(hero)
    observer.observe(header)
    observer.observe(document.querySelector('.questions')!)
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      window.removeEventListener('scroll', update)
      clearTimeout(settle)
      observer.disconnect()
    }
  }, [])

  function returnToTop() {
    bar.current?.querySelector<HTMLAnchorElement>('.logo')?.focus({ preventScroll: true })
    scrollPage(0)
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
  }

  return (
    <>
      <div ref={bar} className="site-bar"><Header /></div>
      <button ref={back} type="button" className="back-top" aria-label="Back to top" onClick={returnToTop}>
        <ArrowUp aria-hidden size={20} />
      </button>
    </>
  )
}

function Hero() {
  return (
    <section className="hero centered" aria-labelledby="hero-title">
      <span className="tag">Sales &amp; inventory software for distributors</span>
      <h1 id="hero-title"><span className="lead-line">Sell with confidence.</span> <span className="accent">Operate in sync.</span></h1>
      <p>Create quotations, reserve stock, and manage sales orders in one <br />connected workspace.</p>
      <div className="actions">
        <ProductLink>Explore the demo</ProductLink>
        <a className="button" href="#how-it-works">See how it works</a>
      </div>
      <div className="dashboard">
        <picture>
          <source media="(max-width: 620px)" srcSet="/product/overview-detail.webp" width="640" height="266" />
          <img src="/product/dashboard.webp" width="1152" height="523" alt="ORDYN sales overview with open quotations and pending stock orders." />
        </picture>
        <img className="mobile-chart" src="/product/chart.webp" alt="Quotation activity" width="568" height="229" />
      </div>
    </section>
  )
}

const problems = [
  ['Stock uncertainty.', 'Sales sees the stock count. How much is already reserved for other orders?'],
  ['Fragmented workflows.', 'Someone has to copy the same order from one team’s records to the other’s.'],
  ['Operational delays.', 'The warehouse waits for confirmation. The customer waits for a dispatch date.'],
]

function Problem() {
  return (
    <section className="wrap problem">
      <div className="intro">
        <h2><span className="lead-line">Disconnected teams.</span> <span>Disconnected operations.</span></h2>
        <p>When sales and inventory work separately, <br />stock uncertainty, manual processes, and <br />order errors slow everything down.</p>
      </div>
      <ol>{problems.map(([title, text], i) =>
        <li key={title}>
          <span className="mono" aria-hidden>0{i+1}</span>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      )}</ol>
    </section>
  )
}

function Workspace() {
  return (
    <section className="workspace centered">
      <div className="wrap">
        <span className="tag">Connected workspace</span>
        <h2>Everything connected. <span className="accent">Everyone aligned.</span></h2>
        <p>Bring sales and inventory together through one shared <br />operational workflow, from quotation to dispatch.</p>
        <div className="handoff">
          <figure>
            <figcaption className="mono">Sales workspace</figcaption>
            <ProductImage asset="order" alt="Sales order SO-0018 confirmed and reserved for Atlas Conditionnement SARL." />
          </figure>
          <div className="connector"><span className="mono">SO-0018 <ArrowRight size={20} aria-hidden /></span></div>
          <figure>
            <figcaption className="mono">Inventory workspace</figcaption>
            <ProductImage asset="reservation" alt="Active reservation RSV-0018 linked to the same sales order SO-0018." />
          </figure>
        </div>
      </div>
    </section>
  )
}

function Product() {
  return (
    <section className="wrap product" id="product">
      <span className="tag">Product</span>
      <h2>Everything your operations need. <span>Nothing they don't.</span></h2>
      <div className="features">
        <article className="stock">
          <h3>Know your stock. Instantly.</h3>
          <p>See what’s on hand, reserved and available to sell.</p>
          <ProductImage asset="physical" alt="28 cartons in physical stock, 4 non-sellable." />
          <ProductImage asset="available" alt="12 cartons reserved, 12 available." />
        </article>
        <article className="pricing">
          <h3>Quote with confidence.</h3>
          <p>Check discounts, tax and the final total <br />before you issue a quotation.</p>
          <ProductImage asset="totals" alt="Financial summary with a total of 4,680.00 MAD including tax." />
        </article>
        <article className="conversion">
          <h3>From quote to order.</h3>
          <p>Convert an accepted quotation into a draft <br />sales order. Stock stays available.</p>
          <ProductImage asset="converted" alt="Quotation QUO-0024 converted." />
          <ProductImage asset="linked" alt="Linked sales order SO-0018." />
        </article>
        <article className="reserve">
          <h3>Reserve what you sell.</h3>
          <p>Confirm the sales order when every line has enough stock. <br />Confirmation and reservation happen together.</p>
          <ProductImage asset="verification" alt="Full reservation succeeded. Available stock fell and physical stock stayed unchanged." />
        </article>
        <article className="dispatch">
          <div>
            <h3>Dispatch with clarity.</h3>
            <p>See who dispatched the order, when it left and <br />which reservation was released.</p>
          </div>
          <ProductImage asset="dispatch" alt="Dispatch DSP-0008 released reservation RSV-0018." />
        </article>
      </div>
    </section>
  )
}

function Solutions() {
  return (
    <section id="solutions" className="wrap solutions centered">
      <span className="tag">Solutions</span>
      <h2>Two teams. One shared workflow.</h2>
      <article className="solution sales">
        <div className="team">
          <span className="mono">For Sales teams</span>
          <h3>Focus on selling.</h3>
          <p>Manage customers, create quotations, <br />check stock availability, and follow <br />sales orders.</p>
        </div>
        <div className="plate">
          <ProductImage asset="sales-heading" alt="ORDYN Sales workspace overview." />
          <ProductImage asset="chart" alt="Quotation activity chart for the first ten days of December." />
        </div>
      </article>
      <article className="solution inventory">
        <div className="team">
          <span className="mono">For Inventory teams</span>
          <h3>Stay in control.</h3>
          <p>Manage stock movements, reservations, <br />discrepancies, and order preparation.</p>
        </div>
        <div className="plate">
          <ProductImage asset="stock-status" alt="Stock status breakdown for eight SKUs, including four available." />
          <ProductImage asset="active-reservations" alt="Three active reservations." />
          <ProductImage asset="orders-to-prepare" alt="One fully reserved order to prepare." />
        </div>
      </article>
    </section>
  )
}

const questions = [
 ['What is ORDYN?','ORDYN is a portfolio product concept for distributors. It connects quotations, sales orders, stock reservations and dispatch in one workspace.'],
 ['Who is ORDYN designed for?','It’s designed for sales and inventory teams at B2B distributors who need to coordinate customer orders with available stock.'],
 ['How does ORDYN handle stock availability?','Available stock excludes non-sellable and reserved units. Quotations hold no stock. Confirmation reserves stock only when every order line can be filled.'],
 ['Can I explore the product?','Yes. The interactive Figma demo lets you explore the Sales and Inventory workspaces using sample records.'],
 ['Is ORDYN commercially available?','No. ORDYN is a portfolio product design concept by Anas Zitouny. It isn’t available for purchase or production use.']
]

function FAQ() {
  const [active, setActive] = useState<number | null>(0)
  return (
    <section id="faq" className="wrap faq">
      <div>
        <span className="tag">FAQ</span>
        <h2>Frequently <br />asked questions.</h2>
      </div>
      <div className="questions">
        {questions.map(([question, answer], i) => (
          <div key={question}>
            <h3>
              <button type="button" aria-expanded={active === i} aria-controls={'answer-' + i}
                onClick={() => setActive(active === i ? null : i)}>
                {question}{active === i ? <Minus aria-hidden /> : <Plus aria-hidden />}
              </button>
            </h3>
            <div id={'answer-' + i} className="answer" aria-hidden={active !== i}>
              <div><p>{answer}</p></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Closing() {
  return (
    <section className="closing">
      <div className="wrap">
        <h2><span className="lead-line">Better connected.</span> <span className="accent">Better in control.</span></h2>
        <p>Discover a more connected way to manage sales and inventory.</p>
        <ProductLink>Explore ORDYN</ProductLink>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="wrap">
      <div>
        <Logo />
        <p>Sales and inventory, connected.</p>
      </div>
      <nav aria-label="Footer">
        {navigation.map(([name, href]) => <a href={href} key={href}>{name}</a>)}
        <ProductLink variant="text" />
      </nav>
      <small>© 2026 ORDYN. A product design concept by Anas Zitouny.</small>
    </footer>
  )
}

export default function App() {
  usePageMotion()
  usePageScroll()
  return (
    <>
      <PageNavigation />
      <main>
        <Hero />
        <Problem />
        <Workspace />
        <Product />
        <Solutions />
        <div id="how-it-works"><Workflow /></div>
        <FAQ />
        <Closing />
      </main>
      <Footer />
      <div className="viewport-edge" aria-hidden="true" />
    </>
  )
}
