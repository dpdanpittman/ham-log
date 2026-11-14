# AGENTS.md

Instructions for AI coding agents working in this repository.

## What this is

Ham Log is a self-hosted amateur radio logbook and station tool. It has a React + Vite + Tailwind frontend and an Express backend with SQLite (better-sqlite3) and JWT auth. Features: QSO logging, ADIF import and export, stats, map by grid square, DXCC and WAS awards, plus reference pages (band plan, repeaters, propagation, ISS tracker, contests, news feeds). The repo has a single commit ("ham-log v0.1 + security hardening"); there are no tests and no CI. Whether it is deployed anywhere is not shown by the repo.

## Layout

- `server/src/index.js` Express app: helmet, CORS allow-list, rate limits, route mounting, serves `client/dist` in production.
- `server/src/routes/` API routes (`auth`, `qso`, `adif`, `stats`, `settings`, `admin`, `callsign`, `repeaters`, `propagation`, `iss`, `feeds`).
- `server/src/middleware/auth.js` JWT sign and verify; refuses to boot without a strong `JWT_SECRET`.
- `server/src/db/init.js` SQLite schema and setup. Database file is `server/data/hamlog.db` or `DB_PATH`.
- `server/src/utils/ham.js` band and grid helpers.
- `client/src/pages/`, `client/src/components/` React UI. `client/src/data/` static reference data.
- `Dockerfile`, `docker-compose.yml`, `ecosystem.config.cjs` (PM2) deployment options.
- `PLAN.md` the original implementation plan.

## Commands

From the `package.json` files (dependencies are not installed in this clone; none of these were run when this file was written):

```sh
npm install            # root: installs concurrently
npm run install:all    # installs server/ and client/
npm run dev            # server (node --watch, port 3105) + Vite (port 3106, proxies /api to 3105)
npm run build          # builds client/dist
npm start              # starts the server
```

Syntax check for a server file: `node --check server/src/index.js`.

There is no test suite, no linter and no type checker. Say so when you report a change, and describe what you checked by hand.

Environment (`server/.env.example` lists only `PORT` and `N2YO_API_KEY`; the rest are read in `server/src`):

- `JWT_SECRET` is **required**: at least 32 characters and not a known default, or the server exits on boot. The README calls it optional; it is not.
- `PORT` (default 3105), `DB_PATH`, `NODE_ENV`, `N2YO_API_KEY` (optional, for ISS pass predictions).

## Deployment

The repo offers Docker Compose (port 3105, named volume for the database) and PM2 behind a Caddy reverse proxy. An agent does not deploy, restart services or run Docker or PM2 against a live system. A change to a running system is a reviewed script the owner runs.

## Rules for agents

- Ask before large changes. Explain the problem and the proposed fix first. Keep diffs small and surgical.
- Never commit secrets: keys, tokens, passwords, `.env` files. Secrets live in a password manager and are read at run time.
- Never delete this repository or rewrite published history.
- Do not change `Dockerfile`, `docker-compose.yml`, `ecosystem.config.cjs` or other deployment files unless that is the task.
- Keep the security hardening: the `JWT_SECRET` boot check, helmet, rate limits, the CORS allow-list and `trust proxy` set to one hop. Do not weaken them to make local dev easier.
- The production CORS allow-list is hard-coded in `server/src/index.js`. The dev list allows `localhost:5173` and `localhost:3105`, but Vite runs on 3106.
- `server/data/` holds the live logbook database. Never commit `*.db` files or real QSO logs.
- Run `npm run build` and `node --check` on changed server files before saying a change is done. Say plainly what was not run.
- Commit messages: short, imperative, say what changed.

## Never commit or publish

This repository is public.

- Secrets of any kind, including a real `JWT_SECRET` or `N2YO_API_KEY`.
- Database files and real logs or ADIF exports (they hold callsigns, names and locations).
- Personal details about the owner: real name beyond what the repo shows, home location or grid square, callsign, employer, health or family.
- Internal hostnames, IP addresses, tailnet names, machine usernames or paths under `/home`. Describe infrastructure generically ("the reverse proxy").
