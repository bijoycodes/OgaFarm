# OgaFarm — API Specification (v1)

Part of the [architecture pack](overview.md). This is the planned endpoint list. The machine-readable contract will be `packages/api-contract/openapi.yaml` (roadmap I0-06); when the two differ, update both in the same pull request.

## 1. Basics

| Topic | Rule |
|---|---|
| Base URL | `https://api.farmoga.com/v1` (staging: `api.staging.farmoga.com/v1`) |
| Format | JSON, `snake_case` fields, UTF-8. Money in kobo (`amount_kobo`) plus a display string. Times in ISO 8601 UTC |
| IDs | Only `public_id` (ULID) or `ref` (e.g. `OGF-10461`) are exposed |
| Auth | Mobile: `Authorization: Bearer <Sanctum token>`. Web: HTTP-only secure cookie with CSRF token. Admin: separate tokens with MFA |
| Active role | `X-Active-Role: farmer` header; the server checks the user holds it and that it is active (BR-ACC-04) |
| Idempotency | `Idempotency-Key` header required on every POST that creates money movement (payments, orders, subscriptions, refunds, payouts) |
| Pagination | Cursor: `?cursor=…&limit=20` (max 100), response `meta.next_cursor` |
| Language | `Accept-Language: en`, `fr`, `yo`, `ig`, `ha` or `zh`, from the user's `locale` (D57). Text not translated yet is returned in English |
| Rate limits | 429 with `Retry-After`. Per IP and per account (BR-NOT-10) |

**Errors**
```json
{ "error": { "code": "insufficient_stock", "message": "Only 12 kg left.", "fields": { "quantity": ["Max 12"] } } }
```
| HTTP | When |
|---|---|
| 400 | Malformed request |
| 401 | Not signed in |
| 403 | Signed in but not allowed (wrong role, not owner, not verified, no active plan). `code` says which, so the UI can show the next step (U12) |
| 404 | Not found **or** not visible to this user |
| 409 | State conflict (stock, expired quote, already paid, duplicate) |
| 410 | Shared content removed or expired (public pages show the unavailable state, U14) |
| 422 | Validation failed |
| 429 | Rate limited |

## 2. Public (no sign-in)

| Method | Path | Purpose |
|---|---|---|
| GET | `/public/farms/{slug}` | Storefront with tabs and active products (R01, AT01) |
| GET | `/public/suppliers/{slug}` | Supplier storefront |
| GET | `/public/products/{public_id}` | Product; 410 with alternatives when hidden or removed |
| GET | `/public/groups/{public_id}` | Group terms, organiser first name, deadline, shares left |
| GET | `/public/jobs`, `/public/jobs/{public_id}` | Open jobs |
| GET | `/public/markets` | Verified markets |
| GET | `/public/consultants` | Verified consultants (no credentials) |
| GET | `/public/search` | Products and storefronts; filters: state, town, category, price, quantity, availability |
| GET | `/public/categories`, `/public/units`, `/public/states` | Reference data |
| GET | `/public/plans?account_type=` | Plans and current prices for the pricing page |
| GET | `/public/advisory-links` | Goods Advisory official links |
| GET | `/public/policies/{key}` | Current policy version |
| GET | `/health` | Health check |

## 3. Auth and account

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/register` | Email, phone, password, role, 18+, Terms and Privacy, optional marketing; Turnstile |
| POST | `/auth/verify-email` | 6-digit code |
| POST | `/auth/resend-code` | Rate limited |
| POST | `/auth/login` | Email + password, `remember` |
| POST | `/auth/logout` | |
| POST | `/auth/forgot-password` | Emails a code; same reply whether or not the email exists |
| POST | `/auth/reset-password` | Code + new password; signs out other sessions |
| GET | `/me` | Profile, roles, active role, unread counts per role |
| PATCH | `/me` | Name, phone, state, town, locale |
| POST | `/me/roles` | Add another role |
| PATCH | `/me/roles/{role}` | Pause, resume, remove (one must remain) |
| PUT | `/me/active-role` | Switch role (stored as last used) |
| GET/PUT | `/me/consents` | Marketing and cookie choices |
| GET/PUT | `/me/notification-preferences` | Per category and channel, quiet hours |
| POST | `/me/push-tokens` | Register Expo token |
| POST | `/me/privacy-requests` | Copy of data, correction, etc. |
| POST | `/me/deletion` · DELETE `/me/deletion` | Request deletion · cancel within 30 days |
| GET | `/me/restrictions` · POST `/me/restrictions/{id}/appeal` | Restriction reason and appeal |

## 4. Verification

| Method | Path | Purpose |
|---|---|---|
| GET | `/me/verifications` | Status of identity and role checks |
| POST | `/me/verifications` | Start a check: kind, details |
| POST | `/me/verifications/{id}/documents` | Returns a short-lived upload URL to the private bucket |
| POST | `/me/verifications/{id}/submit` | Send for review |

## 5. Billing

| Method | Path | Purpose |
|---|---|---|
| GET | `/billing/plans` | Plans for the active role's account type, with fee, trial and first charge |
| POST | `/billing/subscriptions` | Start: `{plan, start_trial}` → Flutterwave checkout link |
| GET | `/billing/subscription` | Status, `paid_until`, next charge, card label, scheduled price change |
| PATCH | `/billing/subscription` | Auto-renew on/off (where optional), change plan, cancel future renewals |
| POST | `/billing/subscription/renew` | Renew now |
| PUT | `/billing/subscription/card` | Replace saved card |
| GET | `/billing/payments` | History and receipts |
| POST | `/billing/refund-requests` | Subscription refund request |

## 6. Seller: storefront and catalogue

| Method | Path | Purpose |
|---|---|---|
| GET/POST/PATCH | `/seller/storefront` | Create (draft), edit, slug check with suggestions |
| PUT | `/seller/storefront/tabs` | Five tabs; renaming remaps products |
| GET/POST | `/seller/products` | List, create (draft) |
| GET/PATCH/DELETE | `/seller/products/{public_id}` | Edit; DELETE is a soft remove |
| POST | `/seller/products/{public_id}/images` | Upload URL |
| POST | `/seller/products/{public_id}/confirm-stock` | Confirm quantity and availability now |
| POST | `/seller/products/{public_id}/publish` | Needs verification + active plan |
| POST/PATCH | `/seller/rescue` | Rescue listing with safety confirmation |
| GET/POST/PATCH | `/seller/promotions` | P1 |
| GET | `/seller/waiting-list` | Entries per product (no buyer name or phone) |
| POST | `/seller/waiting-list/{product}/notify` | "Tell them it is ready" |
| GET/POST/PATCH | `/seller/calendar` | P1 |
| GET | `/seller/dashboard` | Summary cards and alerts |
| GET/POST/PATCH | `/seller/records` | P1 |
| GET/PUT | `/seller/payout-account` | Masked account; change needs password + email code |
| POST | `/seller/payout-account/not-me` | Freeze from the alert link |
| GET | `/seller/payouts` | Expected net payout per order and status |

## 7. Buying

| Method | Path | Purpose |
|---|---|---|
| GET/POST/DELETE | `/cart`, `/cart/items` | Cart |
| POST | `/orders` | Buy Now or from cart: reserves stock, returns breakdown |
| POST | `/orders/{ref}/pay` | Flutterwave checkout link |
| GET | `/orders`, `/orders/{ref}` | Buyer and seller views (scoped by active role) |
| POST | `/orders/{ref}/cancel` | Free within 30 minutes; after that a request |
| POST | `/orders/{ref}/status` | Seller: preparing, ready_for_pickup |
| POST | `/orders/{ref}/handover` | Seller enters the buyer's pickup code |
| POST | `/orders/{ref}/inspection` | Received quantity and condition |
| POST | `/orders/{ref}/disputes` | Within 48 hours |
| POST | `/orders/{ref}/reviews` | After delivery |
| GET/POST/DELETE | `/saved-items`, `/saved-requirements` | Saved products and sourcing needs |
| POST/DELETE | `/products/{public_id}/waiting-list` | Join or leave the waiting list |
| GET/POST | `/me/recipients` | Diaspora recipients |

## 8. RFQs, enquiries and quotes

| Method | Path | Purpose |
|---|---|---|
| POST/GET | `/rfqs` | Buyer creates (with weight for delivery) and lists |
| GET/PATCH | `/rfqs/{public_id}` | View, withdraw |
| GET | `/rfqs/{public_id}/quotes` | Compare quotes |
| GET | `/seller/rfqs` | Matching requests for the seller |
| POST | `/seller/rfqs/{public_id}/quotes` | Respond with stock attestation |
| POST | `/enquiries` · POST `/seller/enquiries/{id}/quotes` | Supplier enquiry and quote |
| POST | `/quotes/{id}/accept` | Accept → order (then pay) |
| POST | `/quotes/{id}/decline` · `/withdraw` | |

## 9. Groups

| Method | Path | Purpose |
|---|---|---|
| POST | `/groups` | Create (awaiting farmer) |
| POST | `/seller/groups/{public_id}/approve` | Farmer approves price and point |
| POST | `/groups/{public_id}/join` | Join → pay own share |
| POST | `/groups/{public_id}/leave` | Drop out before funding |
| GET | `/seller/groups/{public_id}/members` | Member list for handover |
| POST | `/seller/groups/{public_id}/members/{id}/handover` | Enter a member's code |

## 10. Logistics

| Method | Path | Purpose |
|---|---|---|
| POST | `/delivery-requests` | Buyer asks for quotes: weight kg (required), packages, size for air cargo, contents, declared value, special instructions, receiver email |
| GET | `/delivery-requests/{public_id}/bids` | Compare bids |
| POST | `/delivery-bids/{id}/accept` | Accept → pay transport |
| GET/PATCH | `/transporter/profile` · `/transporter/vehicles` | Onboarding, `kind` = driver or company (a company has no vehicles) |
| GET | `/transporter/offers` | Open requests in service areas |
| POST | `/transporter/offers/{public_id}/bids` | Bid (approved only; payload check for drivers) |
| GET | `/transporter/jobs` | Assigned jobs |
| POST | `/delivery-jobs/{id}/pickup` | Seller enters the driver's job code |
| POST | `/delivery-jobs/{id}/deliver` | Driver enters the buyer's code, qty, condition, photos |
| POST | `/delivery-jobs/{id}/late` | Reason and new ETA |
| POST | `/delivery-jobs/{id}/support` | Buyer can't give the code |

## 11. Jobs, consultants, markets, messages

| Method | Path | Purpose |
|---|---|---|
| POST/PATCH | `/employer/jobs` | Post jobs (active paid plan) |
| GET | `/employer/jobs/{public_id}/matches` | Anonymous matches |
| POST | `/employer/matches/{id}/request-contact` | Ask the applicant |
| GET/PUT | `/job-seeker/profile` | Private availability profile |
| POST | `/jobs/{public_id}/applications` | One per job |
| POST | `/job-seeker/contact-requests/{id}/approve` | Release contact |
| GET/PUT | `/consultant/profile` | |
| POST | `/markets` · POST `/markets/{public_id}/reports` | Suggest, report |
| POST/DELETE | `/market-alerts` | Area alerts |
| GET | `/notifications` · POST `/notifications/read` | Inbox by role |
| GET | `/conversations` · GET/POST `/conversations/{id}/messages` | Messages between order parties |
| POST | `/feedback` · POST `/reports` (listing reports) | |

## 12. Webhooks

| Method | Path | Purpose |
|---|---|---|
| POST | `/payments/webhook` | Flutterwave. Checks the `verif-hash` header, stores the event once by provider event ID, re-verifies the transaction with Flutterwave, then applies it (BR-PAY-02, 03) |

## 13. Admin (`/admin/*`, admin tokens with MFA)

| Area | Endpoints | Sub-role |
|---|---|---|
| Auth | `POST /admin/auth/login`, `/admin/auth/mfa` | all |
| Overview | `GET /admin/overview` | all |
| Verification | `GET /admin/verifications`, `GET /admin/documents/{id}/url` (5-min signed link, logged), `POST /admin/verifications/{id}/decision` | verification |
| Users | `GET /admin/users`, `POST /admin/users/{id}/restrictions`, `POST /admin/appeals/{id}/decision` | support (read), super |
| Moderation | listings, reviews (`hide`, `redact`, `publish`), review appeals, markets, jobs, listing reports | moderation |
| Payments | `GET /admin/payments`, `GET /admin/reconciliation`, `POST /admin/reconciliation/items/{id}/resolve` | finance |
| Refunds | `GET /admin/refunds`, `POST /admin/refunds/{id}/decision` | finance |
| Payouts | `POST /admin/payouts/{id}/hold`, `/release`, `/confirm-delivery` | finance |
| Subscriptions | `GET /admin/subscriptions`, `POST /admin/subscriptions/{id}/adjust` (reason required) | finance |
| Plan settings | `GET /admin/plan-settings`, `PUT /admin/plan-settings/{account_type}` (paid on/off, plans, prices with start date, trial days and plans) | super (finance read-only) |
| Disputes | `GET /admin/disputes`, `POST /admin/disputes/{id}/decision` | support, finance |
| Deliveries | `POST /admin/delivery-jobs/{id}/override` (code help), `POST /admin/delivery-requests/{id}/assign` (verified only) | support |
| Privacy | deletion and privacy requests, legal holds | support, super |
| Messages | `POST /admin/broadcasts` (service, safety, marketing to consented users) | support |
| Settings | `GET/PUT /admin/settings`, `/admin/advisory-links` | super |
| Audit | `GET /admin/audit-events` | super |
