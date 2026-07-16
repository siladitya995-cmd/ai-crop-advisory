# AI Crop Advisory Website

A fully working Next.js website for AI-style crop advisory.

## Features
- Crop selection
- Growth stage selection
- Soil and weather inputs
- Symptom-based advisory logic
- Health score output
- Weekly risk trend chart
- Ready for Vercel deployment

## Run locally

```bash
npm install
npm run dev
```

Open: http://localhost:3000

## Build for production

```bash
npm run build
npm run start
```

## Deploy on Vercel

1. Push this folder to GitHub
2. Import the repo into Vercel
3. Vercel will auto-detect Next.js and deploy

## Notes
This is a frontend-first prototype with rule-based advisory logic. You can later connect:
- Weather API
- Soil API
- Satellite data
- Plant disease image model
- LLM-based assistant for stronger AI advice
