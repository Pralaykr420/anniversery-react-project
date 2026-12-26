<div align="center">

<img src="https://anniversery-react-project.vercel.app/api/og" alt="THE MUSEUM OF US — a scroll-driven 3D anniversary museum" width="860" />

# 🏛️ THE MUSEUM OF US

### A love story you walk through — twelve rooms, one travelling 3D camera, a secret thirteenth room, and a live guestbook.

[![Live](https://img.shields.io/badge/Live-anniversery--react--project.vercel.app-C9A227?style=for-the-badge)](https://anniversery-react-project.vercel.app/)
![React](https://img.shields.io/badge/React_19-JavaScript-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-R3F_9-000000?style=for-the-badge&logo=threedotjs)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-0055FF?style=for-the-badge&logo=framer)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-API-000000?style=for-the-badge&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-ready-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white)

</div>

---

## ✨ The concept

Most anniversary sites are a page. This one is a **building**.

**The Museum of Us** is a night museum for a fictional couple, Aru × Mimi. Scrolling is walking: a fixed
React Three Fiber canvas renders a corridor of twelve glowing room portals, framed photographs floating at
depth, and a thousand coloured dust motes — and the camera physically travels down that corridor as you
scroll, the fog melting from each room's palette into the next. In front of the 3D world, twelve
full-screen chapters hang like exhibits, each with its own accent colour, kinetic typography, parallax
framed artwork, and a small interaction you play with your thumb.

Hidden in every room is a **spark** ✦. Collect all twelve and a thirteenth room — not on any map — opens.
The final hall holds a **live guestbook** backed by a real API.

## 🗺️ The twelve rooms

| # | Room | The exhibit you play with |
|---|------|---------------------------|
| 01 | The First Message | Tap the phone to replay the first “hi” exchange |
| 02 | Missed Crossings | Drag two daily routines until their paths finally meet |
| 03 | The Bench | Slide two nervous people closer along one bench |
| 04 | Watching From Afar | Sweep a spotlight across a festival crowd to find her |
| 05 | A Little Jealousy | Tease him and watch the jealousy meter climb |
| 06 | The Confession | Try pressing “No”. It dodges. (The “Yes” grows.) |
| 07 | City Rides | Press-and-hold throttle with speed lines and a km/h readout |
| 08 | Small Storms | Tap each fight-cloud to clear the weather |
| 09 | The Sulk Call | Choose his reply to the silent treatment — one works |
| 10 | Building Tomorrow | Light the windows of the skyline they are building |
| 11 | The Cameraman | Press the shutter for exactly three frames of her |
| 12 | The Anniversary Hall | Sign the live guestbook; share the museum |
| 13 | 🤫 The Secret Room | Opens only for visitors who collected all 12 sparks |

## 🛠️ How it's built

**Frontend** — scaffolded with `npm create vite@latest` (React + **JavaScript**, no TypeScript):

- **React 19 + Vite 7** — component architecture split into chrome, room sections, interactions and the 3D layer; the corridor is `lazy()`-loaded so the entrance paints before Three.js arrives.
- **Three.js 0.180 via React Three Fiber 9** — one persistent fixed canvas for the whole journey (no WebGL remounts). Scroll progress lives in a mutable ref read inside `useFrame`, so the camera, fog and palette blending never trigger React re-renders. DPR is capped at 1.6 for phones; particles are a single `points` buffer with vertex colours; photo planes are texture-mapped with brass frames and per-room point lights.
- **Framer Motion 12** — `useScroll`/`useTransform` parallax on every framed artwork, spring-based kinetic titles, `whileInView` reveals, gesture interactions, and a spring-smoothed journey rail that doubles as room navigation.
- **Tailwind CSS 3** — night-museum design tokens (ink, brass, ivory), Fraunces display serif + Space Grotesk labels, frosted “plaque” glass cards.
- **Zustand** — tiny store for discrete state only (collected sparks, secret room); per-frame values stay in refs/motion values.
- **Mobile-first** — designed at 390px, verified at 390×844, 390×620 (short in-app height) and 1440×900; `prefers-reduced-motion` disables parallax, camera sway and ambient animation.

**Backend (MERN-ready)** — classic shape: Vite/React client + Node/Express API + optional MongoDB.

- `server/index.js` — Express app: `GET /api/health`, `GET /api/guestbook`, `POST /api/guestbook` with server-side validation (length, no links/HTML), a per-IP rate-limit guard, JSON error envelope and localhost-only CORS for dev.
- `server/guestbookCore.js` — the shared core. Storage is **in-memory by default** (zero setup); set `MONGODB_URI` and wishes persist in **MongoDB via Mongoose** (optional dependency, lazy-loaded, cached connection, automatic fallback to memory on any failure).
- `api/health.js` + `api/guestbook.js` — the same core as **Vercel serverless functions**, so the live guestbook works in production. Without `MONGODB_URI`, wishes live per function instance and reset on cold start — disclosed, not hidden.
- The finale guestbook handles all four states (loading / live / offline-on-device via `localStorage` / error) and never loses a wish you typed.

**Assets & SEO** — all artwork is AI-generated (fictional couple; no real photos), inlined as data URIs in five lazy chunks so the shell paints first. Full Open Graph/Twitter meta, JSON-LD, canonical URL, `robots.txt`, `sitemap.xml`, and a generated 1200×630 OG card served from `/api/og`.

## 🚀 Run it

```bash
npm install

# frontend only (guestbook falls back to on-device storage)
npm run dev            # http://localhost:5173

# full stack: Express API on :4000 + Vite client
npm run server         # terminal 1 — API
npm run dev            # terminal 2 — client (point fetches at :4000 via a proxy if you like)

npm run build          # production build → dist/
npm run preview        # preview the build
```

Optional persistence: copy `.env.example` to `.env` and set `MONGODB_URI` (never commit a real one).
On Vercel, set the same variable in project settings and redeploy.

## 📁 Project shape

```
src/
  App.jsx            entrance, topbar (spark counter), journey rail, footer
  rooms.jsx          room shell, 12 interactions, guestbook, secret room
  rooms-data.js      the twelve rooms: palette, exhibit copy, art direction
  three/Corridor.jsx fixed R3F world — arches, photo planes, particles, camera rig
  store.js           Zustand store + shared journey ref for the 3D camera
  lib/images.js      lazy AI-art loader + named art map
server/
  index.js           Express API (local / classic MERN)
  guestbookCore.js   validation, rate limit, memory + optional Mongo storage
api/
  health.js · guestbook.js · og.js   Vercel serverless equivalents + OG card
```

## 🎨 Design notes

- **Anti-template by construction:** no hero-features-footer grammar — the page *is* a corridor, navigation *is* a journey line, progress *is* distance walked, and the collectible system replaces the usual “scroll for more”.
- Every room owns a palette; the 3D fog, arch glow, particles and DOM accents all shift together, so colour tells you where you are before the title does.
- Text never floats over faces: copy sits on frosted plaques beside the framed art, readable at short phone heights.

---

<div align="center">

Built by **Pralay Kumar Mahata** · [GitHub](https://github.com/Pralaykr420) · Aru × Mimi are fictional; the feelings are load-bearing.

</div>
