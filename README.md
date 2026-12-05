# San Nicolas, Batangas 2026 Market Demand & Business Execution Guide

Offline-first PWA: 50 business ideas, 150 how-to guides in 10 pillars, per-guide checklists saved on the device, bookmarks, an AI plan-prompt builder, dark and light themes.

Live URL after setup: https://esp046-cyber.github.io/sannicolasmarketdemand/

## Publish on GitHub Pages
1. Create a new empty repository named `sannicolasmarketdemand` under the `esp046-cyber` account (public).
2. Unzip `sannicolasmarketdemand-pwa.zip`. Upload the **contents** (not the outer folder) to the repo root: on GitHub choose *Add file → Upload files*, drag in everything including the hidden `.nojekyll` and `.well-known` folder, then *Commit changes*.
   Or with git: `git init && git add -A && git commit -m "Initial PWA" && git branch -M main && git remote add origin https://github.com/esp046-cyber/sannicolasmarketdemand.git && git push -u origin main`
3. Open *Settings → Pages*. Under *Build and deployment* set Source to **Deploy from a branch**, Branch **main**, folder **/ (root)**, then Save.
4. Wait 1–3 minutes, then open the live URL. Visit once while online so the service worker caches everything, then test with airplane mode.

## Run locally
`python3 -m http.server 8000` in this folder, then open http://localhost:8000/ (service workers need http://localhost or https).

## Updating
Edit `js/data-products.js` or `js/data-guides.js`, then bump `VERSION` in `sw.js`. Users see a "new version ready" toast and refresh.

## Before Play Store (TWA) packaging
`.well-known/assetlinks.json` is a template. Replace `package_name` and the SHA-256 signing fingerprint with your real values. Note: GitHub Pages serves this file at `esp046-cyber.github.io/.well-known/`, which only works for a user-site root, so for a TWA you will likely need a custom domain.

## Notes
- All paths are relative, so the app runs under the `/sannicolasmarketdemand/` subpath and on localhost.
- Business figures are planning estimates. Confirm permits and fees with the San Nicolas BPLO, DTI Negosyo Center and BIR.
- Checklist progress and bookmarks live in the browser's localStorage on each device.
