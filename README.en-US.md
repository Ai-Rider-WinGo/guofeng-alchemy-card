

# Guofeng Alchemy Cards

> A vertical-screen, Chinese-style historical card collection project targeting the Douyin Mini Game platform. Centered around card pools themed on Chinese historical figures, events, weapons, texts, and dynasties, it builds a lightweight card loop of "gacha + crafting + collection + star-upgrading + cyclical operations."

<p align="center">
  <img src="docs/showcase/readme-hero.png" alt="Guofeng Alchemy Cards Project Cover" width="100%" />
</p>

<p align="center">
  <strong>Transform the Chu-Han Contention into a gacha, collectible, and craftable historical card experience.</strong>
  <br />
  Web/H5 Official Client · NestJS Backend · Vue Admin Panel · Douyin Mini Game H5 Adaptation
</p>

[![Engine](https://img.shields.io/badge/Next.js-16-000000)](https://nextjs.org/)
[![Server](https://img.shields.io/badge/NestJS-10-e0234e)](https://nestjs.com/)
[![Admin](https://img.shields.io/badge/Vue-3-42b883)](https://vuejs.org/)
[![Status](https://img.shields.io/badge/Stage-Pre--Alpha%20%2F%20Early%20Alpha-c28b27)](#project-status-2026-06)

## Project Positioning

Guofeng Alchemy Cards is not a cultivation/alchemy simulator, but a Chinese-style mini-game driven by historical knowledge and card collection. "Alchemy" serves as a branding term in this project, concretely implemented through card crafting, fragment conversion, duplicate card star-upgrading, low-tier card smelting, and collection progress growth.

The first version focuses on a clear, verifiable, and operational MVP loop:

```text
Enter Game
  -> View this week's dynasty-themed card pool
  -> Free Gacha / Standard Gacha / Premium Gacha
  -> Obtain character cards, event cards, fragments, or low-tier cards
  -> Light up new cards in the collection
  -> Convert duplicate cards into fragments or star-upgrade materials
  -> Craft designated cards when enough fragments are collected
  -> Advance this week's theme collection progress
  -> Claim cyclical collection rewards
  -> Enter a new dynasty card pool next week
```

## Project Status (2026-06)

Current Development Stage: **Pre-Alpha / Early Alpha**.

MVP Completion Status:

- Product planning, MVP scope, and core gameplay configuration are established.
- `web/` includes core pages such as home, gacha, crafting, collection, card details, missions, daily check-in, and login.
- `server/` implements NestJS APIs, TypeORM entities, JWT authentication, player gacha/crafting/check-in endpoints, admin management endpoints, and Swagger documentation.
- `admin-light/` implements a lightweight Vue 3 + Ant Design admin panel, enabling management of cards, card pools, configurations, crafting rules, users, and dashboard modules.
- `config/` provides shared configurations for cards, card pools, crafting, daily limits, dynasty tags, duplicate card conversion, and cyclical rewards.
- `client/cocos-client/` is marked as an Archived Prototype, retained only for historical reference, and will no longer receive development as an official client route.
- AI asset generation scripts, Colab Notebooks, reference images, and preview pages are integrated into the project directory.

Current Risks:

- The backend still uses TypeORM `synchronize: true`; this must be replaced with formal migrations before production deployment.
- The development environment uses SQLite, while PostgreSQL is planned for production; production connection, migration, and backup workflows are not yet validated.
- Redis appears in production configuration and Docker orchestration, but the current NestJS code has not yet integrated caching, rate limiting, or locking mechanisms.
- Douyin platform login, payment, ad reward verification, risk control, monitoring, and data tracking are still incomplete.
- Some historical design documents outside the README may still contain early references to "local JSON / parallel multi-client" setups and require ongoing synchronization.
- `.env` management, production secrets, object storage/CDN, and deployment pipelines still need standardization.

Next Phase Development Focus:

- Perform end-to-end regression testing on the player loop covering gacha, inventory, fragments, crafting, check-ins, and missions.
- Establish PostgreSQL migration, seed, backup, and environment isolation workflows.
- Complete Douyin login binding, ad reward verification, and server-side payment order validation.
- Supplement the core economy system with automated tests: probabilities, pity mechanics, consumption, failure rollbacks, and reward claiming.
- Complete object storage/CDN integration and card asset publishing workflows.
- Finalize production deployment, CI, logging, monitoring, rate limiting, and admin audit trails.

## Architecture Overview

```text
web/ Official Web/H5 Client (Next.js 16 + React 19)
  -> /api proxy
  -> server/ NestJS + TypeORM
  -> SQLite (Development) / PostgreSQL (Production Planned)

admin-light/ Vue 3 + Ant Design
  -> /api proxy
  -> server/ Admin Management API

config/
  -> Shared game configurations for cards, pools, crafting, daily limits, dynasty tags, rewards, etc.

client/cocos-client/
  -> Archived Prototype, retained for historical reference only
```

API Documentation URL:

```text
http://localhost:3002/api/docs
```

## H5 / Douyin Mini Game Adaptation

The official client route is a **single Web/H5 client**. Development for Douyin Mini Games will no longer continue based on Cocos Creator, but will instead be handled via an H5 adaptation approach.

Adaptation Focus:

- Maintain `web/` as the sole official player-facing codebase.
- Optimize home, gacha, crafting, collection, missions, check-in, and profile pages for mobile vertical screens.
- Abstract platform capability boundaries: login, sharing, ad rewards, payments, tracking, and review constraints.
- Maintain server authority: economic actions such as gacha, inventory, fragments, crafting, and reward claiming are validated and recorded by `server/`.
- Treat `client/cocos-client/` as an Archived Prototype, disconnecting it from official server integration or subsequent feature iterations.

## Startup Instructions

Backend Service:

```bash
cd server
npm install
npm run seed
npm run start:dev
```

Player Frontend:

```bash
cd web
npm install
npm run dev
```

Lightweight Admin Panel:

```bash
cd admin-light
npm install
npm run dev
```

Default Development Ports:

| Module | Default Port | Description |
| --- | --- | --- |
| `server` | `3002` | NestJS API, `/api/docs` is Swagger |
| `web` | Next.js default port | `/api/*` proxies to `API_TARGET`, defaults to `http://localhost:3002` |
| `admin-light` | `5173` | `/api` proxies to `http://localhost:3002` |
| `card_server.py` | `8888` | Optional asset service, for `admin-light` to proxy `/assets-output` |

## Environment Variables

Backend Development Environment Example:

```text
NODE_ENV=development
PORT=3002
DATABASE_TYPE=sqlite
DATABASE_URL=./data2.db
JWT_SECRET=dev-secret-key-change-in-production
JWT_EXPIRES_IN=7d
UPLOAD_DIR=./uploads
```

Backend Production Environment Plan:

```text
NODE_ENV=production
PORT=3000
DATABASE_TYPE=postgres
DATABASE_HOST=your-pg-host
DATABASE_PORT=5432
DATABASE_USER=your-user
DATABASE_PASSWORD=your-password
DATABASE_NAME=guofeng_alchemy
REDIS_HOST=your-redis-host
REDIS_PORT=6379
JWT_SECRET=your-secure-random-secret
JWT_EXPIRES_IN=7d
UPLOAD_DIR=/data/uploads
```

Optional Frontend Variables:

```text
API_TARGET=http://localhost:3002
```

## Database Notes

- The development environment defaults to SQLite, with the database file located at `server/data2.db`.
- PostgreSQL is planned for the production environment.
- `server/src/database/entities/` contains current TypeORM entities: admins, players, cards, card pools, configurations, inventory, fragments, gacha logs, crafting logs, check-ins, asset tasks, audit logs, etc.
- `server/src/seed/seed.ts` imports admin accounts, `import_cards.json`, `config/cards.json`, `draw_pools.json`, `merge_rules.json`, and other configurations.
- Currently uses TypeORM `synchronize: true`; this must be switched to versioned migrations before production launch.

## Current Progress

| Module | Status | Description |
| --- | --- | --- |
| Product Planning | Established | Overall design document, MVP scope, data models, roadmap |
| Player Frontend `web` | Pre-Alpha Implemented | Next.js 16 + React 19, core pages and API client integrated |
| Backend `server` | Pre-Alpha Implemented | NestJS + TypeORM, player APIs, admin APIs, Swagger, and seed ready |
| Admin Panel `admin-light` | Pre-Alpha Implemented | Vue 3 + Ant Design, supports card, pool, config, rule, and user management |
| Configuration Data `config` | Established | JSON configs for cards, pools, crafting, daily limits, dynasties, rewards, etc. |
| `client/cocos-client` | Archived Prototype | Historical Cocos prototype, retained for reference only, no further official client development |
| Database | Dev Ready | SQLite ready for development, PostgreSQL planned for production |
| AI Assets | Toolchain Prototype | ComfyUI/Colab/batch generation scripts and preview pages exist |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Player Frontend | Next.js 16 + React 19 + TypeScript + Tailwind CSS |
| Backend API | NestJS + TypeORM + JWT + Swagger |
| Admin Panel | Vue 3 + Ant Design Vue + Vite |
| Official Client | Web/H5: Next.js 16 + React 19 + TypeScript + Tailwind CSS |
| Douyin Mini Game Adaptation | H5 container adaptation, platform login, ads, payments, sharing, and review constraints |
| Development Database | SQLite |
| Production Database Plan | PostgreSQL |
| Production Infrastructure Plan | Redis, object storage, CDN, logging & monitoring |
| AI Asset Generation | ComfyUI, Python scripts, Colab notebooks |

## Repository Structure

```text
.
├── README.md
├── CONTRIBUTING.md
├── config/                    # Shared gameplay configuration JSON
├── docs/                      # Product, technical, architecture, asset, and development plan documents
├── 策划案/                    # Overall project design document
├── web/                       # Next.js 16 player frontend
├── server/                    # NestJS + TypeORM backend API
├── admin-light/               # Vue 3 + Ant Design lightweight admin panel
├── client/cocos-client/       # Archived Prototype, historical Cocos prototype
├── db/                        # Database drafts and migration sketches
├── assets-source/             # AI asset prompts and reference images
├── prototype/                 # Prototype screenshots and visual validation assets
└── *.py / *.ipynb             # AI card generation, monitoring, and batch processing tools
```

## Completed Modules

- Next.js player frontend core pages.
- NestJS API base framework, Swagger, unified responses, CORS, and parameter validation.
- Admin JWT login and player JWT login/registration.
- Backend endpoints for cards, card pools, crafting rules, configurations, users, dashboard, assets, and audit logs.
- Runtime endpoints for player gacha, daily limits, inventory, collection, fragments, crafting, and check-ins.
- Vue lightweight admin panel.
- TypeORM entities and SQLite development database.
- Seed data import scripts.
- AI asset generation scripts and preview assets.

## Pending Modules

- Douyin platform login binding.
- Server-side validation for payment orders and ad reward claims.
- Redis caching, rate limiting, card pool state locking, and gacha anti-fraud measures.
- PostgreSQL migrations and production data migration.
- Object storage/CDN file upload, compression, and publishing.
- Production-grade monitoring, logging, alerting, and operational data dashboards.
- H5 Douyin Mini Game adaptation: platform login, ad rewards, payments, sharing, tracking, and review packaging.
- Automated testing, CI, deployment scripts, and rollback procedures.

## Pre-Production Gaps

- Disable TypeORM `synchronize: true` and switch to migrations.
- Provide `.env.example`, clean up local dev secrets, and standardize production secret management.
- Establish database backup, recovery, permission, and data isolation strategies.
- Complete payment, ad, login, risk control, and platform compliance.
- Establish testing baselines for gacha probabilities, pity mechanics, rewards, consumption, and crafting failure rollbacks.
- Integrate object storage/CDN to avoid production reliance on local image paths.
- Finalize security audits, API rate limiting, admin operation audits, and anomaly alerting.

## Documentation Entrances

- [MVP Scope](./docs/mvp-scope.md)
- [Tech Stack & Project Modules](./docs/technical-stack.md)
- [System Architecture](./docs/architecture.md)
- [Next Development Steps](./docs/next-steps.md)

## Deferred Scope

- Complex PVP / Guilds / Trading Market / Equipment Systems
- Large Map Exploration / Cultivation Cave System
- Heavy Lore & Long Animations

## License

This project is currently in the product prototype and MVP engineering phase. No open-source license is declared yet. Do not use assets, design documents, or configuration data for commercial distribution without explicit permission from the project maintainers.
