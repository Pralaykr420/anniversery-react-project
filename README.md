<div align="center">

<img src="https://anniversery-react-project.vercel.app/api/og" alt="14 FEBRUARY — Interactive Anniversary Website" width="860" />

# 💌 14 FEBRUARY

### A cinematic anniversary film you *play*, not scroll.

**12 touch-driven scenes · hidden hearts · a secret 13th page · a real-time 3D constellation finale**

[![Live Demo](https://img.shields.io/badge/▶_LIVE_DEMO-anniversery--react--project.vercel.app-f43f5e?style=for-the-badge)](https://anniversery-react-project.vercel.app)
[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com)

![GitHub stars](https://img.shields.io/github/stars/Pralaykr420/anniversery-react-project?style=flat-square&color=fbbf24)
![GitHub forks](https://img.shields.io/github/forks/Pralaykr420/anniversery-react-project?style=flat-square&color=fb7185)
![Last commit](https://img.shields.io/github/last-commit/Pralaykr420/anniversery-react-project?style=flat-square&color=a78bfa)
![Repo size](https://img.shields.io/github/repo-size/Pralaykr420/anniversery-react-project?style=flat-square&color=38bdf8)

</div>

---

## ✨ Why this project stands out

| | |
|---|---|
| 🎬 **A film, not a page** | Every scene demands a touch: hold to rewind time, drag a spotlight through a crowd, scratch a confession card, press a camera shutter. |
| 🌌 **Real 3D finale** | React Three Fiber renders a beating heart-constellation of 220 points, nine floating memory-orbs with photo textures, starfield, sparkles and **bloom post-processing**. |
| 🫧 **Shader backdrop** | A custom GLSL aurora gradient runs behind the whole film — no video, no image, pure math. |
| 🎼 **Generative audio** | The score and every SFX are synthesised live with the WebAudio API. Zero audio files. |
| 💎 **Cinema-dark glass UI** | Design system built with the [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) approach: *Modern Dark (Cinema Mobile)* + *Glassmorphism*, Fraunces display serif over Inter. |
| ⚡ **Performance-minded** | Manual chunk splitting (React / Motion / Three), lazy 3D scenes, lazy image-data chunks, capped device-pixel-ratio, reduced-motion support. |

## 🎞️ The twelve scenes

| # | Scene | Interaction |
|---|-------|-------------|
| 1 | Prologue — Before We Rewind | Press & hold: time flies 2027 → 2020 |
| 2 | The First Message | Tap through the chat, swipe the missed crossings |
| 3 | The Bench | Drag the distance away |
| 4 | Seen From Afar | Drag a spotlight through the crowd, find him |
| 5 | The Jealousy Test | Choose her answer |
| 6 | 14 February | Scratch-to-reveal confession, then say yes |
| 7 | The City Is Ours | Take the scolding, hold to ride, pit stops |
| 8 | Fights | Tap through storm → melt → patch-up |
| 9 | The Sulk Call | She calls, angry — answer her |
| 10 | Tomorrow | Hold to move time forward |
| 11 | Personal Cameraman | Press the shutter, 3 shots |
| 12 | Finale | 3D memory orbs, the letter, your reply |
| 🔒 | The 13th Page | Collect all 12 hidden hearts to unlock |

## 🧠 Tech stack — and where each piece shines

| Technology | What it does here |
|---|---|
| **React 19 + JavaScript (JSX)** | Component-per-scene architecture, Zustand store, hooks |
| **Vite 7** | Instant dev server, manual chunk splitting, lazy routes of art |
| **Tailwind CSS 3** | Design tokens (ink/rose/gold/lilac), glass utilities, custom keyframes |
| **Framer Motion 12** | Direction-aware scene transitions, spring chat bubbles, layout-animated progress rail, gesture feedback |
| **Three.js + React Three Fiber + drei** | GLSL aurora shader, sparkles, starfield, floating photo orbs, heart constellation, pointer-parallax rig |
| **@react-three/postprocessing** | Bloom + vignette for the cinematic finale glow |
| **GSAP** | Staggered handwriting reveal of the finale letter |
| **Zustand** | Film state — scene, unlocks, hearts, persistence — without prop drilling |
| **Lucide** | Crisp icon system |
| **canvas-confetti** | The yes-moment and finale celebrations |
| **WebAudio API** | Generative score + SFX through a compressor (phone-speaker safe) |
| **Vercel** | Git-linked production deploys, serverless OG-image endpoint |

> **Why Vite instead of Next.js?** This is a single-route, fully client-side interactive film.
> There is nothing to server-render; Vite gives a lighter bundle, faster builds and simpler
> chunk control, while SEO is handled with complete meta/OG/JSON-LD in `index.html` plus a
> serverless `/api/og` preview image. Right tool, right job.

## 🏗️ Architecture

```
src/
├── App.jsx                 # Shell: persistent 3D stage, chrome, spring scene transitions
├── components/ui.jsx       # Editorial design system: full-bleed frames, dock, chapters, hearts
├── scenes/
│   ├── ScenesA.jsx         # Prologue → Confession
│   └── ScenesB.jsx         # City Ride → 3D Finale + secret 13th page
├── three/
│   ├── Stage3D.jsx         # Persistent Three.js stage: heart constellation, floating photo planes
│   └── 
├── store/useFilm.ts        # Zustand store with persistence
├── lib/
│   ├── audio.ts            # Generative WebAudio score + SFX
│   └── images.ts           # Lazy image-data chunks + art direction map
└── assets/imgdata-*.ts     # AI-generated demo imagery (data URIs, code-split)
api/og.js                   # Serverless Open-Graph preview image
```

## 🚀 Run it locally

```bash
git clone https://github.com/Pralaykr420/anniversery-react-project.git
cd anniversery-react-project
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
```

No environment variables are required — see [`.env.example`](.env.example).

## 🎨 Make it yours

1. Swap the story text in `src/scenes/` — every scene is one readable component.
2. Replace the art in `src/assets/imgdata-*.ts` (or point `src/lib/images.ts` at your own files).
3. Retune the palette in `tailwind.config.ts` — the whole film follows the tokens.
4. Deploy: import the repo into Vercel, framework preset **Vite**, done.

## 🛣️ Roadmap

- [ ] WebGPU renderer path with automatic WebGL fallback
- [ ] Gyroscope parallax for the finale rig on mobile
- [ ] Shareable per-scene deep links with dynamic OG cards
- [ ] PWA install + offline replay

## 📝 Notes

The storyline (Aru × Mimi) and all imagery are **fictional and AI-generated** — this is a
portfolio demo of an interactive-anniversary format. No personal photos, no tracking,
no backend, no secrets.

## 👨‍💻 Author

**Pralay Kumar Mahata** — React developer
[GitHub @Pralaykr420](https://github.com/Pralaykr420) · [Live demo](https://anniversery-react-project.vercel.app)

<div align="center">

*Built with React, Three.js and an unreasonable amount of love for detail.* 💖

`interactive anniversary website` · `animated love story` · `couple anniversary theme` · `Valentine interactive website` · `React Three.js` · `Framer Motion`

</div>
