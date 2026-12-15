# ORDYN

**Sales and inventory, connected.**

ORDYN is a product design concept by [Anas Zitouny](https://github.com/anaszworks) for B2B distributors. This repository contains its responsive, single-page marketing website.

The interactive walkthrough follows an order from quotation through dispatch. It shows how sales and inventory teams work with the same records, including the point where a confirmed order reserves available stock. All product screens use sample data.

## Run locally

Use Node.js 22 or 24 with npm.

```sh
git clone https://github.com/anaszworks/ordyn-web.git
cd ordyn-web
npm ci
npm run dev
```

Open the local URL printed by Vite. The website runs entirely in the browser. No API credentials, database or environment variables are required.

## Production build

```sh
npm run build
npm run preview
```

The build type-checks the project and generates a static site in `dist/`. The preview command serves that build locally.

## Implementation

- **React and TypeScript** render the landing page, FAQ accordion and five-stage walkthrough.
- **GSAP and ScrollTrigger** coordinate section reveals and the pinned desktop walkthrough. Lenis handles wheel scrolling on supported devices.
- **Responsive CSS** adapts the page to smaller screens. Touch devices retain native scrolling. Reduced-motion preferences disable scroll effects and pinning.
- **Geist, Geist Mono and Lucide** provide typography and icons. Fonts and product visuals are served locally.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/App.tsx` | Page sections, navigation and FAQ |
| `src/Workflow.tsx` | Order stages, scroll synchronization and touch controls |
| `src/motion.ts` and `src/scroll.ts` | Animation and scrolling lifecycle |
| `src/*.css` | Layout, responsive rules, navigation and motion styles |
| `public/product/` | Individual product interface images |
| `public/workflow/` | Five full-resolution walkthrough panels |
| `public/*.svg` | Brand marks and geometric backgrounds |

## Reviewing changes

Check the page at 1440, 768 and 390 pixels. Follow the demo links to **How it works**, scroll through the stages in both directions, and try selecting a stage by keyboard or touch. Verify that the FAQ and navigation remain usable with reduced motion enabled.