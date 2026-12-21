# OgaFarm — Environment Variables

The inventory the client's PDF asks for (v59 §A9): **names only, never values**. Real values live in each environment's secret store and in a local `.env` that is never committed. `apps/*/.env.example` files (roadmap I0-05) list the same names with safe placeholders.

Legend: **S** secret (never in repo, docs, logs or client bundles) · **L** local · **St** staging · **P** production.

## API (`apps/api`, Laravel)

| Variable | Purpose | S | L | St | P |
|---|---|---|---|---|---|
| `APP_NAME` | "OgaFarm" | | ✓ | ✓ | ✓ |
| `APP_ENV` | `local`, `staging`, `production` | | ✓ | ✓ | ✓ |
| `APP_KEY` | Laravel encryption key (encrypted columns, cookies) | S | ✓ | ✓ | ✓ |
| `APP_DEBUG` | `false` outside local | | ✓ | ✓ | ✓ |
| `APP_URL` | API base URL | | ✓ | ✓ | ✓ |
| `APP_TIMEZONE` | `UTC` (display in Africa/Lagos) | | ✓ | ✓ | ✓ |
| `FRONTEND_URL` | Web app URL, for links in emails and CORS | | ✓ | ✓ | ✓ |
| `ADMIN_URL` | Admin console URL, for CORS | | ✓ | ✓ | ✓ |
| `SANCTUM_STATEFUL_DOMAINS` | Domains allowed to use cookie sessions | | ✓ | ✓ | ✓ |
| `SESSION_DOMAIN`, `SESSION_SECURE_COOKIE` | Cookie scope and HTTPS-only | | ✓ | ✓ | ✓ |
| `DB_CONNECTION` | `mysql` | | ✓ | ✓ | ✓ |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE` | MySQL location | | ✓ | ✓ | ✓ |
| `DB_USERNAME`, `DB_PASSWORD` | App database user | S | ✓ | ✓ | ✓ |
| `QUEUE_CONNECTION` | `database` locally, `redis` elsewhere | | ✓ | ✓ | ✓ |
| `CACHE_STORE` | `database` locally, `redis` elsewhere | | ✓ | ✓ | ✓ |
| `REDIS_HOST`, `REDIS_PORT` | Redis location | | | ✓ | ✓ |
| `REDIS_PASSWORD` | Redis auth | S | | ✓ | ✓ |
| `FILESYSTEM_DISK` | `local` locally, `s3` elsewhere | | ✓ | ✓ | ✓ |
| `MEDIA_BUCKET`, `MEDIA_URL` | Public media bucket and CDN URL | | | ✓ | ✓ |
| `KYC_BUCKET` | Private encrypted bucket for ID documents | | | ✓ | ✓ |
| `AWS_ENDPOINT`, `AWS_DEFAULT_REGION` | S3-compatible endpoint (provider not chosen yet) | | | ✓ | ✓ |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Storage credentials | S | | ✓ | ✓ |
| `KYC_URL_TTL_SECONDS` | Signed link life for documents (300) | | ✓ | ✓ | ✓ |
| `MAIL_MAILER` | `log` locally, `smtp` elsewhere (D20) | | ✓ | ✓ | ✓ |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_ENCRYPTION` | Own SMTP server | | | ✓ | ✓ |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | SMTP auth | S | | ✓ | ✓ |
| `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | e.g. support@farmoga.com, "OgaFarm" | | ✓ | ✓ | ✓ |
| `PAYMENT_GATEWAY` | `fake` locally and in CI, `flutterwave` elsewhere | | ✓ | ✓ | ✓ |
| `FLUTTERWAVE_PUBLIC_KEY` | Public key (test key in staging) | | | ✓ | ✓ |
| `FLUTTERWAVE_SECRET_KEY` | Secret key | S | | ✓ | ✓ |
| `FLUTTERWAVE_ENCRYPTION_KEY` | Encryption key | S | | ✓ | ✓ |
| `FLUTTERWAVE_WEBHOOK_HASH` | Value checked in the `verif-hash` header | S | | ✓ | ✓ |
| `MARKETPLACE_PAYMENTS_ENABLED` | `false` until the legal check (Q18, BR-PAY-08) | | ✓ | ✓ | ✓ |
| `EXPO_ACCESS_TOKEN` | Expo push service token | S | | ✓ | ✓ |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile server check | S | | ✓ | ✓ |
| `LOG_CHANNEL`, `LOG_LEVEL` | Structured JSON logs outside local | | ✓ | ✓ | ✓ |
| `ERROR_TRACKING_DSN` | Error tracking (tool to be chosen) | S | | ✓ | ✓ |
| `BACKUP_TARGET_URL` | Off-server backup location (different provider or region) | | | ✓ | ✓ |
| `BACKUP_ACCESS_KEY`, `BACKUP_SECRET_KEY` | Backup storage credentials | S | | ✓ | ✓ |
| `BACKUP_ENCRYPTION_KEY` | Encrypts dumps before upload | S | | ✓ | ✓ |

## Web (`apps/web`) and admin (`apps/admin`), Next.js

Only `NEXT_PUBLIC_*` values reach the browser, so they must never be secrets.

| Variable | Purpose | S | App |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | API base URL | | web, admin |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for share links and Open Graph | | web |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile widget | | web |
| `NEXT_PUBLIC_IOS_APP_ID`, `NEXT_PUBLIC_ANDROID_PACKAGE` | Universal and app link files | | web |
| `ANDROID_SHA256_CERT` | `assetlinks.json` fingerprint | | web |
| `REVALIDATE_TOKEN` | Lets the API refresh cached share pages | S | web |

## Mobile (`apps/mobile`), Expo

| Variable | Purpose | S |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | API base URL | |
| `EXPO_PUBLIC_SITE_URL` | Share link domain | |
| `EXPO_PUBLIC_TURNSTILE_SITE_KEY` | Bot check on sign-up | |
| EAS project ID and credentials | Kept in Expo (EAS), owned by the client account (Q8) | S |

## Rules
- No secret in the repo, docs, prototypes, tickets, chat or the Obsidian vault (BR-PAY-06).
- Staging uses Flutterwave **test** keys only; production keys exist only in production.
- Rotating a secret: add the new value, deploy, remove the old one; rotate at once if one leaks.
