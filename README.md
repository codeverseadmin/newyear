# A Little Universe

A private, mobile-first New Year 2027 digital experience built with React, Vite, TypeScript, and custom CSS.

## Prerequisites

- Node.js 20+ and npm

## Installation & Local Development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (by default `http://localhost:5173`).

## Type Checking & Production Build

```bash
npm run typecheck
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```

The compiled static assets are output to `dist/` with self-hosted fonts and zero external runtime API dependencies.

## Deployment (GitHub + Vercel)

1. Commit and push the repository to GitHub:
   ```bash
   git add .
   git commit -m "Release A Little Universe 2027"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
2. Import the GitHub repository in Vercel (or deploy directly with Vercel CLI):
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
