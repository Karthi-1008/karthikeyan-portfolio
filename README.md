# Karthikeyan portfolio
Test locally (double-clicking index.html will not work): `node build.mjs` then `python -m http.server 8000 --directory dist`, then open http://localhost:8000
Deploy: push this folder to GitHub and import it in Vercel (picks up `vercel.json` automatically: `buildCommand: "node build.mjs"`, `outputDirectory: "dist"`).
Private contacts (kept out of GitHub): set `CONTACT_EMAIL`, `CONTACT_PHONE`, and `CONTACT_WHATSAPP` in Vercel Environment Variables (or locally in gitignored `profile.local.json`).
Edit: `profile.json` (public profile/links), `data/skills.json`, `data/projects.json`, `data/certificates.json` (kind: physical, digital, badge).
