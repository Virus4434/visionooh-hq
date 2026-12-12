# VisionOOH HQ · Deep

Deep's mission control for learning Claude at VisionOOH: a 9-level course with XP and ranks,
eleven ready-made skills, an Obsidian "second brain", and a private lead vault.

Live site: `https://Virus4434.github.io/visionooh-hq/` · Playbook: `https://Virus4434.github.io/visionooh-hq/kit/`

It is a static Next.js site. Every push to `main` rebuilds it and publishes it to GitHub Pages
(see `.github/workflows/pages.yml`). Progress is saved in each browser, nothing is sent anywhere.

## Where to change things

| What | File |
|---|---|
| Your name and role | `lib/content.ts` → `PERSON` |
| Business profile Claude reads | `lib/content.ts` → `PROFILE`, and `public/kit/profile/VisionOOH-Business-Profile.md` |
| Levels, missions, quizzes | `lib/content.ts` → `LEVELS` |
| The prompt sent to Claude | `lib/prompt.ts` |
| Skills | `public/kit/skills/*/SKILL.md`, then run `bash scripts/build-kit.sh` to rebuild the zips |
| Obsidian Brain | `public/kit/vault/VisionOOH-Brain`, then `bash scripts/build-kit.sh` |
| Playbook page | `public/kit/index.html` |

## Add your lead list

The vault holds the 7,522-lead list from Nov 2026 (encrypted; unlock it with your access code). To replace it with a new list (CSV or JSON with columns like
`Tier, Sector, Company, Name, Title, Email, LinkedIn, City, State, Domain`):

```bash
node scripts/encrypt-leads.mjs ~/Downloads/my-leads.csv public/vault MY-ACCESS-CODE
```

This writes `public/vault/leads.bin` and `meta.json` (encrypted with AES-256). Put the numbers it
prints into `LEADS` in `lib/content.ts`, then commit and push. **Never commit the original CSV**:
the repo is public, only the encrypted files belong here. Pick a long access code and keep it to yourself.

## Run it locally

```bash
npm ci
npm run dev        # http://localhost:3000
```

## Install the skills in Claude Code

```bash
curl -fsSL https://raw.githubusercontent.com/Virus4434/visionooh-hq/main/public/kit/install.sh | bash
```
