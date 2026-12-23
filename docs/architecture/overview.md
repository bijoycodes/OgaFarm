# OgaFarm — Architecture Overview

Part of the technical design pack asked for in the client's PDF (§12 handoff package, v59 §A9 and §A10 design approval gate). It describes the system we will build in Phase 2. **Nothing here is built yet**: today only the clickable prototypes exist (`design/app-prototype`, `design/prototype`).

| Document | What it covers |
|---|---|
| [overview.md](overview.md) (this file) | Apps, backend modules, topology, environments, background jobs, integrations, security |
| [database-schema.md](database-schema.md) | MySQL tables, columns, keys, ERD diagrams, retention |
| [state-machines.md](state-machines.md) | Every status and the allowed changes between them |
| [sequences.md](sequences.md) | Step-by-step flows: sign-up, subscription and trial, checkout, delivery and payout, refunds |
| [api.md](api.md) | REST API v1: endpoints, auth, errors, idempotency |
| [../runbooks/env-variables.md](../runbooks/env-variables.md) | Environment variable inventory (no secrets) |
| [../runbooks/deployment-and-recovery.md](../runbooks/deployment-and-recovery.md) | Release pipeline, migrations, backups, restore |
| [../acceptance/acceptance-tests.md](../acceptance/acceptance-tests.md) | In-scope U, R and AT tests with steps |

Sources: [PRD](../product/prd-summary.md), [business rules](../product/business-rules.md), [roles and permissions](../product/roles-and-permissions.md), [roadmap](../product/roadmap.md). Where this pack and the PRD disagree, the PRD wins and this pack is fixed.

---

## 1. Stack (PRD D1)

| Part | Technology | Notes |
|---|---|---|
| Backend API | Laravel (PHP), REST `/v1`, Sanctum tokens | All business logic, webhooks, scheduled jobs |
| Database | MySQL 8 (InnoDB, `utf8mb4`) | Row locks for stock, unique keys for payment events |
| Queue and cache | Local: Laravel `database` driver. Staging and production: Redis | Notifications, webhooks, reports |
| File storage | Local: private disk. Staging and production: S3-compatible, two buckets (public media, private KYC) | DB stores object keys only |
| Public web and signed-in web | Next.js (App Router, SSR), TypeScript strict, Tailwind | farmoga.com, share pages with Open Graph |
| Admin console | Next.js, separate app and domain | MFA, admin sub-roles |
| Mobile | React Native (Expo, Expo Router), Android and iOS | Push, deep links, native share |
| Contract | OpenAPI 3.1 in `packages/api-contract`, generated TypeScript client in `packages/shared` | CI fails on drift |
| Edge | Cloudflare (DNS proxy, WAF, DDoS, bot management, Turnstile) | Origin accepts Cloudflare traffic only |
| Payments | Flutterwave (D45): charges, card tokens, split settlement, subaccounts, refunds | Marketplace money never in OgaFarm's own balance (D26, D44) |
| Email | Own SMTP server (D20) | Codes, receipts, notices |
| Push | Expo push service (FCM and APNs) | |

Hosting provider and region are **not decided yet** (see §5).

## 2. System context

```mermaid
flowchart LR
  subgraph Users
    V[Visitor] ; B[Buyers] ; F[Farmers / Suppliers / Farm owners] ; T[Transporters] ; J[Job seekers / Consultants] ; A[Admin staff]
  end
  CF[Cloudflare edge<br/>WAF · DDoS · Turnstile · rate limits]
  WEB[Next.js web<br/>farmoga.com]
  ADM[Next.js admin<br/>admin.farmoga.com]
  APP[Expo mobile app]
  API[Laravel API<br/>api.farmoga.com/v1]
  W[Queue workers + scheduler]
  DB[(MySQL 8)]
  R[(Redis)]
  S3P[(Public media bucket)]
  S3K[(Private KYC bucket)]
  FW[Flutterwave]
  SMTP[SMTP server]
  EXPO[Expo push]

  V & B & F & T & J --> CF
  A --> CF
  CF --> WEB & ADM & API
  APP --> CF
  WEB --> API
  ADM --> API
  API --> DB & R & S3P & S3K
  W --> DB & R & SMTP & EXPO & FW
  API --> FW
  FW -- signed webhooks --> CF
```

Rules that shape everything (PDF v59 §A1, PRD §1):
- **The server decides.** Clients never activate a plan, mark a payment, approve verification or release a payout (BR-PAY-01).
- **Hidden UI is not access control.** Every endpoint checks the active role and the object owner on the server (BR-ACC-04).
- **No instant deletion.** Soft delete first, then a scheduled job with legal holds (BR-ACC-12).

## 3. Monorepo layout

```
apps/
  api/        Laravel API, workers, scheduler
  web/        Next.js public site + signed-in web app
  admin/      Next.js admin console
  mobile/     Expo app
packages/
  api-contract/   openapi.yaml (source of truth for the API)
  shared/         generated TS client, shared types, i18n keys
  design-tokens/  colours, type, spacing for web, admin and mobile
infra/scripts/    deploy, backup and restore scripts
tests/e2e/        end-to-end tests (acceptance-tests.md)
harness/          agent loop backlog and scripts
design/           prototypes and Figma export (reference only, not shipped)
docs/             product and technical docs
```

`docker-compose.yml` is empty and will be removed by roadmap story I0-05 (local development is native, D1).

## 4. Backend modules

The Laravel app is one deployable, split into modules under `app/Modules/<Name>` with their own models, policies, actions and routes. A module talks to another only through its public actions or events, never by writing another module's tables.

| Module | Owns (tables in [database-schema.md](database-schema.md)) | Main rules |
|---|---|---|
| Identity | users, user_roles, profiles, email codes, consents, sessions, deletion and privacy requests, restrictions | BR-ACC, BR-NOT-06…08 |
| Verification | verifications, documents, document access logs | F03, BR-NOT-05 |
| Billing | plan settings, plans, prices, subscriptions, free trials, entitlement ledger | BR-SUB |
| Payments | payments, splits, gateway events, refunds, payout accounts, payouts, reconciliation | BR-PAY |
| Catalogue | storefronts, tabs, products, images, inventory, reservations, rescue, promotions, waiting list, calendar, reports | BR-LST, BR-RSC, BR-PRM |
| Orders | carts, orders, items, handover codes, status history | BR-ORD |
| Procurement | RFQs, enquiries, quotes, matches, saved requirements | BR-ORD-04…06, F09 |
| Groups | group orders, members | BR-GRP |
| Logistics | transporter profiles, vehicles, delivery requests, bids, jobs, evidence | BR-TRN |
| Trust | inspections, disputes, reviews, appeals | F20, F21, BR-REV |
| Jobs | jobs, applications, seeker profiles, worker matches, consultants | BR-JOB |
| Markets | markets, reports, alerts | BR-MKT |
| Messaging | notifications, deliveries, preferences, push tokens, conversations, broadcasts | F16, BR-NOT-01…02 |
| Records | farm records, report schedules, generated reports (P1) | F26, F27 |
| Admin | admin users, admin roles, settings, advisory links, feedback, audit events | F19, BR-ACC-08 |

Every state change that involves money, verification, moderation or an admin writes an `audit_events` row in the same database transaction (PRD §7 Auditability).

## 5. Deployment topology

```mermaid
flowchart TB
  CF[Cloudflare: DNS, WAF, TLS, Turnstile]
  subgraph Prod[Production — provider and region to be decided]
    LB[Load balancer / reverse proxy]
    APIa[API app servers x2]
    WK[Queue workers]
    SCH[Scheduler, single instance]
    WEBs[Next.js web]
    ADMs[Next.js admin]
    DBp[(MySQL 8 primary)]
    RDS[(Redis)]
  end
  OBJ[(S3-compatible storage<br/>public media + private KYC)]
  BK[(Encrypted backups<br/>different provider or region)]
  CF --> LB --> APIa & WEBs & ADMs
  APIa --> DBp & RDS & OBJ
  WK --> DBp & RDS
  SCH --> RDS
  DBp -. nightly encrypted dump + binlogs .-> BK
```

| Environment | Purpose | Data | Payments |
|---|---|---|---|
| Local | Developer machine, native (no Docker) | Seed data | Fake gateway driver |
| CI | Lint, types, tests, build | Fresh test database per run | Fake |
| Staging | Client demos, UAT, restore tests | Seed data only, never real users | Flutterwave test mode |
| Production | Live | Real data | Flutterwave live, switched on only after the legal check (Q18) |

**Still to decide before Phase 2 sign-off** (PDF v59 §A9 asks for them):
- Cloud provider and region for app servers, database and storage.
- Backup storage provider (must be different from production, BR-RET).
- Monthly hosting estimate (depends on the provider).
- Who owns the cloud, domain, Flutterwave, SMTP and app-store accounts (Q4, Q8, Q11). The PDF requires them to be customer-controlled.

## 6. Background jobs and schedule

All times WAT (Africa/Lagos); timestamps stored in UTC.

| Job | When | What it does | Rule |
|---|---|---|---|
| `reservations:expire` | Every minute | Releases stock held by unpaid checkouts | BR-ORD-03 |
| `orders:close-cancel-window` | Every minute | Ends the 30-minute free cancellation window, so the seller can start preparing | BR-ORD-10 |
| `payouts:release` | Every 5 minutes | Marks payouts eligible after 48 h with no dispute, then releases through Flutterwave | BR-PAY-09 |
| `deliveries:running-late` | Every 5 minutes | Flags jobs past their delivery-by time, asks the driver for a reason | BR-TRN-07 |
| `groups:check-deadlines` | Every 5 minutes | Funds or cancels groups at the deadline, starts refunds | BR-GRP-04 |
| `quotes:expire`, `rfqs:expire` | Hourly | Expires quotes and RFQs past their date | BR-ORD-05 |
| `rescue:expire` | Hourly | Ends rescue listings at the sell-by date | BR-RSC-03 |
| `subscriptions:advance` | Hourly | `active → expiring → grace → expired`, hides storefronts after the grace days | BR-SUB-06, 07 |
| `subscriptions:charge-due` | Daily 08:00 | Charges trial ends and auto-renewals with the saved card token | BR-SUB-10, 12 |
| `subscriptions:reminders` | Daily 09:00 | Reminders 7 days and 1 day before `paid_until` or trial end | BR-SUB-06, 12 |
| `prices:notify-changes` | Daily | Sends the 30-day notice for scheduled price changes | BR-SUB-13 |
| `stock:flag-stale` | Daily | Flags stock not confirmed for 7 days | BR-LST-05 |
| `jobs:expire` | Daily | Closes jobs past their deadline | BR-JOB-04 |
| `reconciliation:daily` | Daily 02:00 | Compares Flutterwave transactions with `payments`, flags mismatches to `admin.finance` | BR-PAY-05 |
| `kyc:purge-documents` | Daily | Deletes raw ID files 90 days after the verification decision | BR-RET |
| `accounts:process-deletions` | Daily | Anonymises accounts 30 days after a deletion request, unless on hold | BR-ACC-12 |
| `logs:prune` | Weekly | Security logs older than 12 months; chat history older than 12 months (P1) | BR-RET |
| `reports:send` | Hourly | Weekly and monthly summaries at the user's chosen time (P1) | F27 |
| `backups:verify` | Weekly | Restores the latest backup into a scratch database and runs checks | AT10 |

The scheduler runs on **one** instance. Every job is idempotent and uses row locks, so a retry or an overlap can't double-charge, double-release or oversell (AT05).

## 7. Integrations

| Integration | Used for | Interface in code | Local / CI driver |
|---|---|---|---|
| Flutterwave | Card charges, saved card tokens (trial and renewals), split settlement to seller and transporter subaccounts, refunds, bank name lookup, webhooks | `PaymentGateway` | `FakeGateway` |
| SMTP (own server, D20) | Email codes, receipts, notices | Laravel mailer | `log` mailer |
| Expo push | Push notifications | `PushSender` | Log |
| Cloudflare Turnstile | Bot check on sign-up, password reset, public forms | `BotCheck` | Always pass |
| S3-compatible storage | Media and KYC files | Laravel filesystem | Local disks |
| SMS, WhatsApp | Later, opt-in only, never for codes (Q4) | `MessageChannel` | Not built |
| Maps / geocoding | Later; text location in v1 | — | — |
| AI provider (F22, P1) | Not in current scope | — | — |

**Flutterwave checks before launch** (PRD §8, D44, Q18): split settlement to subaccounts, delayed settlement or hold for 48 hours, card tokenisation for the free trial, partial refunds, and the legal check of the marketplace payment setup.

## 8. Security controls

| Area | Control | Where |
|---|---|---|
| Edge | Cloudflare WAF managed rules, DDoS, bot management; origin firewall allows Cloudflare IPs only | Infra |
| Bots | Turnstile on sign-up, password reset, market suggestion, feedback | API + web/app |
| Rate limits | Per IP **and** per account: sign-in failures per account, reset per email and per IP, codes per IP | Cloudflare + Laravel `RateLimiter` (BR-NOT-10) |
| Passwords | Argon2id hash, 8+ chars with letters and numbers, short pause after repeated failures | Identity |
| Sessions | Sanctum tokens (mobile), HTTP-only secure cookies (web); password reset signs out other sessions | Identity |
| Admin | Separate `admin_users` table, TOTP MFA, sub-roles | Admin |
| Authorisation | Laravel policies on every endpoint: active role + object ownership | All modules |
| KYC files | Private encrypted bucket, 5-minute signed URLs, every view logged, purge after 90 days | Verification |
| Secrets | Environment variables only, never in repo, docs or clients; payout account numbers encrypted at rest | All |
| Input/output | Form requests validate every field; output escaped; rich text sanitised by allowlist; CSP, HSTS, CSRF | API + web |
| Payments | Webhook signature check, amount/currency/owner check, unique provider event ID, idempotency keys | Payments |
| Audit | Append-only `audit_events` (actor, action, target, before/after, IP) | All modules |
| Privacy | Consent records, minimal data, no personal data in Open Graph metadata | Identity, web |

## 9. Public links and deep links (F18)

| Route | Rendered by | Mobile |
|---|---|---|
| `/farm/{slug}`, `/supplier/{slug}` | Next.js SSR with Open Graph tags | Universal link / app link opens the app if installed |
| `/product/{publicId}` | SSR, unavailable page if hidden or removed (U14) | Same |
| `/group/{publicId}`, `/jobs/{publicId}` | SSR | Same |

`apple-app-site-association` and `assetlinks.json` are served from farmoga.com. The original destination is kept through sign-up and sign-in (R12) by a `next` parameter that only accepts internal paths.

## 10. Not in this design

Invite & Share, referrals and Membership Rewards (PRD §14), shipping company fleet management (drivers and vehicles), team members (F40), AI assistants (F22), listing import (F35) and P2 features. They will get their own tables and endpoints if the client adds them.
