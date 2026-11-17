# Mutasim Abbas — Portfolio

High-end single-page portfolio, designed and built as a working proof of skill.

**▶ Live: https://mutasim-abbas-portfolio.vercel.app**
(blocked on your network? Same site: https://mutasim-abbas.github.io/mutasim-abbas-portfolio/)

## Stack

Next.js 14 (App Router, static export) · TypeScript (strict) · Tailwind CSS ·
Framer Motion · lucide-react · three.js / React Three Fiber (entrance only).
Self-hosted fonts via `@fontsource` (Plus Jakarta
Sans, Inter Variable, Instrument Serif, JetBrains Mono). Single dark theme,
code-green accent, liquid-glass surfaces, canvas particle field, reduced-motion
fallbacks throughout.

## Entrance

On a desktop the site opens on a 3D desk scene (`/`): a terminal boot screen, a
bright studio with a real desk, chair, lamp and plant, and one click that flies
the camera into the monitor. What is on that screen is a real page — an iframe
of `/desktop`, a small desktop "operating system" with a windowed Showcase,
project windows, a terminal and a taskbar — sized so that, seated, one frame
pixel is one screen pixel.

- **Plain site:** `/site` is the whole portfolio with no WebGL. Viewports under
  900px, touch devices, `prefers-reduced-motion` and browsers without WebGL are
  sent there before first paint, and the entrance always shows a link to it.
- **Keys:** Enter starts and sits down; Esc stands back up, also from inside
  the site.
- **Cost:** three.js is a lazy chunk, so it is not in the bundle that paints
  the boot screen. Once the camera settles the canvas renders on demand.
- **Objects:** the desk, chair, lamp and plant are CC0 models from Poly Haven
  (`public/models/README.md`, 1.4 MB in total). The monitor, keyboard, three
  books and boxing gloves are built in code. The framed F-15 over the monitor
  is a public-domain U.S. Air Force photo (`public/wall/README.md`).
- **Look:** a coded studio lighting rig, soft shadows and ambient occlusion —
  no HDRI or other runtime download.
- **Sound:** soft music from START on, and a click for every mouse press and
  key, in the room and on the monitor. All of it is generated with the Web
  Audio API (`lib/sound/`), so there is no audio file to download. The "Music"
  switch in the top bar turns the music off and remembers that — the clicks,
  which only answer the visitor's own presses, stay. A hidden tab is silent.

Spec: `docs/DESIGN.md` §13. Code: `components/entrance/`, `lib/scene.ts`,
`lib/entrance.ts`, `lib/sound/`.

## Commands

```bash
npm install       # install dependencies
npm run dev       # dev server → http://localhost:3000
npm run build     # type-check + static export to out/
npm run lint      # ESLint
npm run typecheck # tsc --noEmit
```

## Deployment

Pushes to `main` deploy automatically to Vercel, which type-checks and builds
from `next.config.mjs`'s static export. No environment variables, no server, no
secrets.

### GitHub Pages mirror

Some networks block every `*.vercel.app` address: the TLS handshake is cut off
whenever the browser asks for a `vercel.app` name, while the same Vercel server
answers for other names and `github.io` gets through. Visitors on those networks
get the same build from GitHub Pages instead:
https://mutasim-abbas.github.io/mutasim-abbas-portfolio/

`.github/workflows/pages.yml` builds every push to `main` again with
`PAGES_BASE_PATH=/mutasim-abbas-portfolio` and force-pushes the result to the
`gh-pages` branch, which Pages serves (Settings → Pages → Deploy from a branch →
`gh-pages` / root). Vercel builds with the prefix empty.

The prefix is why asset paths go through `withBase()` in `lib/content.ts`, why
CSS textures are imported rather than written as `/…` URLs, and why Next's
`<Link>` gets routes (`/site`) rather than prefixed paths: it adds the prefix
itself.

An earlier Pages copy was retired on 2026-08-07 after its
`actions/deploy-pages` job timed out for two weeks and it silently served a
stale build. Publishing to a branch does not use that job. To check the mirror
is current, compare the `gh-pages` head's message (`Publish <sha>`) with `main`.

## Structure

- `app/` — layout (fonts + metadata + OG image), page, globals.css (design
  tokens + glass recipe), 404, favicon.
- `components/` — Nav (focus-trapped mobile overlay), Hero (+ HeroField
  particles), Magnet, Marquee, About, Skills, Projects (sticky-stack), Footer.
- `lib/content.ts` — single source of truth for all content and links.
- `lib/motion.ts` — shared Framer Motion tokens.
- `docs/` — project brief and design system the site was built from.
