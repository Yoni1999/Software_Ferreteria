# FerreBox — Hardware Store Inventory Manager

A local-first desktop app for managing inventory in a hardware store, built with **Tauri (Rust) + React + TypeScript**. All data is stored in a local SQLite database — no backend server required.

## Features

- **Authentication** — session-based login gate; passwords are hashed with **Argon2**, implemented as a native Rust command (not in JS) and called from the frontend via Tauri's `invoke`.
- **Dashboard** — live KPIs computed from inventory data: total products, total stock, and total inventory value.
- **Product management** — create and list products with SKU, price, and stock.
- **Local persistence** — SQLite database via `@tauri-apps/plugin-sql`, with schema migrations run on startup.
- **Form validation** — request/input validation with Zod.

**Roadmap:** stock movement tracking (entries/exits) and configurable settings (categories, units, exports) are scaffolded in the UI and planned next.

## Tech stack

| Layer | Tech |
|---|---|
| Desktop runtime | [Tauri 2](https://tauri.app/) |
| Frontend | React 19, TypeScript, React Router 7 |
| Validation | Zod |
| Backend (native) | Rust — Argon2 password hashing, Tauri commands |
| Database | SQLite (`tauri-plugin-sql`) |
| Build tool | Vite |

## Running locally

Requires [Rust](https://www.rust-lang.org/tools/install) and Node.js.

```bash
npm install
npm run tauri dev
```

First run seeds an admin user: `admin@local` / `admin123` (change it after logging in).
