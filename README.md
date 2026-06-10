# Power Mitigation and Restoration Company LLC — Website

Static marketing site and HVAC replacement planner for Power Mitigation and
Restoration Company LLC (metro Atlanta, GA). Plain HTML, CSS, and JavaScript —
no build step, no framework.

## Save locally and push to GitHub

1. **Save locally.** Unzip this archive somewhere on your machine, e.g.
   `~/Sites/power-mitigation-site`. It already contains a Git repository with an
   initial commit on the `main` branch — no `git init` needed.

2. **Push to GitHub.** Open a terminal in the unzipped folder and run the helper:

   ```bash
   # macOS / Linux / Git Bash / WSL
   ./setup-github.sh
   ```

   - With the GitHub CLI installed (`gh`), that creates the repo and pushes in
     one step.
   - Already made an empty repo on github.com? Pass its URL instead:

     ```bash
     ./setup-github.sh https://github.com/<you>/power-mitigation-site.git
     ```

   Prefer to do it by hand (any OS, including plain Windows PowerShell)? The raw
   commands are:

   ```bash
   git branch -M main
   git remote add origin https://github.com/<you>/power-mitigation-site.git
   git push -u origin main
   ```

Then connect it to Vercel (see **Deploy to Vercel** below) for auto-deploy on
every push.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Home: capabilities, vendor profile, past performance, contact, chat assistant |
| `planner.html` | HVAC replacement cost + incentive calculator |
| `styles.css` | Shared design system (all pages) |
| `script.js` | Nav, scroll reveal, and the scripted chat assistant |
| `planner.js` | Calculator engine + all pricing/incentive assumptions |
| `vercel.json` | Clean-URL config (`/planner` instead of `/planner.html`) |
| `setup-github.sh` | One-command helper to push this repo to GitHub |

## Local preview

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Deploy to Vercel via GitHub (auto-deploy on push)

### 1. Create the GitHub repo and push

If you have the GitHub CLI:

```bash
gh repo create power-mitigation-site --public --source=. --remote=origin --push
```

Or manually — create an empty repo at github.com, then:

```bash
git remote add origin https://github.com/<you>/power-mitigation-site.git
git push -u origin main
```

### 2. Import into Vercel

1. Go to vercel.com → **Add New… → Project**.
2. **Import** the `power-mitigation-site` repo.
3. Framework preset: **Other** (it is a static site — no build command, no output dir).
4. Click **Deploy**.

Every push to `main` now redeploys automatically. Pushes to other branches get
preview URLs.

## Things to finish before launch

- **Contact form** (`index.html` + handler in `script.js`) is front-end only.
  Wire it to a form service (Formspree, Vercel Forms, or an API route).
- **Chat assistant email** (`info@powermitigationgov.com`) is a placeholder —
  confirm the real address.
- **Past Performance** cards in `index.html` contain bracketed placeholders.
  Replace with real, client-approved project records or remove the section.
- **Logo and seal images** currently load from `powermitigationgov.com`. To make
  the site self-contained, add the image files here and update the `src` paths.

## Maintaining the data

- **Chat answers** live in the `CHAT_KB` array at the top of `script.js`. Every
  answer is grounded in the company's real registered data — there is no AI/LLM
  call, so it cannot invent credentials. Update the array if the data changes.
- **Planner pricing and incentives** live in the `A = { ... }` ASSUMPTIONS block
  at the top of `planner.js`, with sources and dates in the comments. Notable:
  the federal 25C tax credit expired 2025-12-31; Georgia HEAR/HER rebates are
  income-qualified; install costs are calibrated to metro Atlanta 2026 ranges.
  Drop in the company's real install pricing to make the estimates exact.
