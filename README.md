# Cheran Rajamanikam — 3D Portfolio

Interactive 3D personal portfolio built with **Vite + React + TypeScript**, **Three.js / React Three Fiber**, **@react-three/drei**, **@react-three/postprocessing**, **GSAP**, and **Zustand**.

## Run & Build

```bash
npm install
npm run dev       # Start local dev server
npm run typecheck # Run TypeScript type checks
npm run build     # Production bundle in dist/
npm run preview   # Preview production build
```

## How to edit your details

All personal content, experience, projects, research publications, achievements, photo captions, skills, and links live in **one single file**:

- [`src/data/profile.ts`](src/data/profile.ts)

### Updating Photos & Project Covers
- Gallery photos live in `public/photos/` (`presenting.jpg`, `poster-session.jpg`, `g-lobby.jpg`, `event.jpg`, `outdoors.jpg`, plus the main hero portrait `hero-iphone.jpg`).
- To confirm unverified gallery event captions, search for `TODO` in `src/data/profile.ts` and replace the placeholder captions.
- Project screenshots live in `public/projects/` (e.g. `hangup-*.png/.jpg`, `bolbahi-*.jpg`). Adding `screenshots` entries in `src/data/profile.ts` automatically replaces the procedural cover for that project.
- Your resume PDF lives at `public/resume.pdf` (displayed as `cheran-rajamanikam-resume.pdf`). Replace `public/resume.pdf` with any updated export without changing any component code.
