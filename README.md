# Tic Tac Toe — Next.js

A polished Tic Tac Toe game with sound and animations, built with
[Next.js](https://nextjs.org) (App Router), React 19, TypeScript, Framer Motion,
and the Web Audio API.

## Getting started

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

## Scripts

- `npm run dev` — start the Next.js dev server
- `npm run build` — create a production build
- `npm run start` — run the production build
- `npm run lint` — run ESLint

## Project structure

```
app/
  layout.tsx      # Root layout (fonts, metadata)
  page.tsx        # Tic Tac Toe game (client component)
  sound.ts        # Web Audio sound engine
  globals.css     # Global styles
public/
  favicon.svg
  icons.svg
next.config.ts
tsconfig.json
```

## Docker

Build and run with Docker:

```bash
docker build -t tic-tac-toe .
docker run -p 3000:3000 tic-tac-toe
```
