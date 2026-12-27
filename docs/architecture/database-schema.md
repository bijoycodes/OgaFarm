# OgaFarm — Database Schema (MySQL 8)

Part of the [architecture pack](overview.md). This is the **planned** schema for Phase 2. Laravel migrations in `apps/api/database/migrations` will implement it; when a migration changes a table, this file changes in the same pull request.

Scope: every P0 feature, plus the P1 features already designed in the prototype (promotions, waiting list, calendar, records, reports, feedback). Not included: Invite & Share and referrals (PRD §14), shipping company accounts, team members (F40), AI chat (F22) and P2 features.

---

## 1. Conventions

| Topic | Rule |
|---|---|
| Engine | InnoDB, `utf8mb4_0900_ai_ci`, strict mode |
| Primary key | `id BIGINT UNSIGNED AUTO_INCREMENT` |
| Public IDs | `public_id CHAR(26)` ULID, unique, used in URLs and the API (`/product/{public_id}`). Internal `id`s never leave the server |
| Human refs | Orders `OGF-10461`, payments `PAY-55102`, disputes `DSP-…`: `ref VARCHAR(20)` unique |
| Money | `BIGINT` in **kobo** (₦1 = 100 kobo), column suffix `_kobo`. Currency is always NGN (D22), stored on payments for the gateway |
| Quantities | `DECIMAL(14,3)` with a `unit_code` |
| Time | `TIMESTAMP` in UTC (`created_at`, `updated_at`). Display in WAT |
| Status columns | `VARCHAR(32)` holding the values in [state-machines.md](state-machines.md); checked by the app, indexed |
| Soft delete | `deleted_at` on user content. Rows are never hard-deleted by the app (BR-ACC-12); anonymisation jobs blank personal columns |
| Foreign keys | Real FKs with `ON DELETE RESTRICT` (nothing cascades a delete) |
| Files | Only object keys are stored (`*_key VARCHAR(255)`); files live in the public media or private KYC bucket |
| Encryption | Columns marked 🔒 use Laravel encrypted casts (AES-256, app key) |
| Audit | Money, verification, moderation and admin changes also write `audit_events` in the same transaction |

Legend in the tables: **PK** primary key · **UK** unique · **FK** foreign key · **IX** index · 🔒 encrypted.

## 2. Overview by module

| Module | Tables |
|---|---|
| A. Identity and accounts | users, user_roles, buyer_profiles, recipients, email_codes, consents, policy_versions, account_restrictions, restriction_appeals, deletion_requests, privacy_requests, legal_holds |
| B. Verification | verifications, verification_documents, document_access_logs |
| C. Plans and subscriptions | plan_settings, plans, plan_prices, subscriptions, free_trials, entitlement_events |
| D. Payments and payouts | payments, payment_splits, gateway_events, refunds, payout_accounts, payout_account_changes, payouts, reconciliation_runs, reconciliation_items |
| E. Catalogue | storefronts, storefront_tabs, categories, units, products, product_images, inventory_events, stock_reservations, rescue_listings, listing_reports, promotions, waiting_list_entries, calendar_entries, saved_items, saved_requirements |
| F. Orders | carts, cart_items, orders, order_items, order_status_events, handover_codes |
| G. Procurement | rfqs, rfq_matches, enquiries, quotes |
| H. Group buying | group_orders, group_members |
| I. Logistics | transporter_profiles, vehicles, delivery_requests, delivery_bids, delivery_jobs, delivery_evidence |
| J. Trust | inspections, disputes, dispute_messages, reviews, review_moderation_actions, review_appeals |
| K. Jobs and consultants | jobs, job_seeker_profiles, job_applications, worker_matches, consultant_profiles |
| L. Markets | markets, market_reports, market_alerts |
| M. Messaging | notifications, notification_deliveries, notification_preferences, push_tokens, conversations, conversation_participants, messages, broadcasts |
| N. Records and reports (P1) | farm_records, report_schedules, generated_reports |
| O. Admin and platform | admin_users, admin_user_roles, settings, advisory_links, feedback, audit_events |
| Laravel standard | personal_access_tokens, sessions, cache, jobs, failed_jobs, job_batches, migrations |

---

## A. Identity and accounts

```mermaid
erDiagram
  users ||--o{ user_roles : holds
  users ||--o{ consents : gives
  users ||--o{ email_codes : receives
  users ||--o{ deletion_requests : makes
  users ||--o{ account_restrictions : gets
  user_roles ||--o| buyer_profiles : "buyer details"
  user_roles ||--o{ recipients : "diaspora recipients"
  account_restrictions ||--o{ restriction_appeals : has
```

**users** — one per verified email (BR-ACC-01)
```
id               PK
public_id        CHAR(26) UK
email            VARCHAR(191) UK
email_verified_at TIMESTAMP NULL
phone_e164       VARCHAR(20)          -- required, contact only (D47); +234 default, international allowed
password_hash    VARCHAR(255)         -- Argon2id
full_name        VARCHAR(120)         -- name as on ID once verified
state            VARCHAR(40)          -- one of 36 states + FCT
town             VARCHAR(80) NULL
locale           VARCHAR(5) DEFAULT 'en'
age_confirmed_at TIMESTAMP            -- 18+ (BR-ACC-11)
status           VARCHAR(32)          -- active | restricted | suspended | deactivated | anonymised
last_role_id     FK user_roles NULL   -- app reopens in the last role (BR-ACC-03)
identity_verified_at TIMESTAMP NULL   -- shared identity check (BR-ACC-06)
failed_logins    SMALLINT DEFAULT 0
locked_until     TIMESTAMP NULL
signup_source    JSON NULL            -- UTM (F01 R5)
created_at, updated_at, deleted_at
IX(status), IX(state)
```

**user_roles** — one row per role the user holds (BR-ACC-01…07)
```
id          PK
user_id     FK users
role        VARCHAR(32)   -- farmer | supplier | farm_owner | business_buyer | individual_buyer | group_buyer | diaspora_buyer | transporter | job_seeker | consultant
status      VARCHAR(32)   -- pending | active | paused | removed
activated_at TIMESTAMP NULL
paused_at    TIMESTAMP NULL
created_at, updated_at
UK(user_id, role)
```

**buyer_profiles** — business buyer details (F09 R2)
```
id                PK
user_role_id      FK user_roles UK
business_name     VARCHAR(120) NULL
business_type     VARCHAR(32) NULL   -- wholesaler | market_trader | restaurant | hotel | processor | bakery | retailer | institution | hospital | other
business_email    VARCHAR(191) NULL  -- optional; empty = account email
business_email_verified_at TIMESTAMP NULL
created_at, updated_at
```

**recipients** — diaspora buyer's people in Nigeria (F08 R6)
```
id            PK
user_role_id  FK user_roles
name          VARCHAR(120)
phone_e164    VARCHAR(20)
state, town   VARCHAR
address       VARCHAR(255)
created_at, updated_at, deleted_at
```

**email_codes** — 6-digit codes, email only (BR-NOT-06)
```
id          PK
email       VARCHAR(191)
user_id     FK users NULL
purpose     VARCHAR(32)   -- signup | password_reset | payout_change | business_email
code_hash   VARCHAR(255)
attempts    TINYINT DEFAULT 0      -- max 5
expires_at  TIMESTAMP              -- 10 minutes
consumed_at TIMESTAMP NULL
ip          VARBINARY(16)
created_at
IX(email, purpose)
```

**policy_versions**
```
id PK · policy_key VARCHAR(40) (terms | privacy | billing | marketplace | product_safety | acceptable_use | cookies | marketing)
version VARCHAR(20) · effective_at DATE · url VARCHAR(255) · created_at
UK(policy_key, version)
```

**consents** — append-only record of every grant and withdrawal (BR-NOT-02)
```
id              PK
user_id         FK users
consent_type    VARCHAR(40)   -- terms | privacy | marketing_email | marketing_push | marketing_sms | marketing_whatsapp | cookies_functional | cookies_analytics | cookies_marketing | farmer_chat_contact
granted         BOOLEAN
policy_version_id FK policy_versions NULL
wording_shown   TEXT          -- exact text the user saw
channel         VARCHAR(20)   -- web | app | email
source          VARCHAR(60)   -- signup | settings | cookie_banner | unsubscribe_link
ip              VARBINARY(16) NULL
created_at
IX(user_id, consent_type, created_at)
```
Current consent = latest row per (user_id, consent_type).

**account_restrictions** (BR-ACC-13)
```
id PK · user_id FK · type VARCHAR(20) (restricted | suspended) · reason_code VARCHAR(40) · reason_text TEXT
tell_user BOOLEAN · created_by_admin_id FK admin_users · starts_at · ends_at NULL · lifted_at NULL · created_at
```

**restriction_appeals**
```
id PK · restriction_id FK · message TEXT · status VARCHAR(32) (submitted | under_review | upheld | lifted)
decided_by_admin_id FK NULL · decided_at NULL · decision_note TEXT NULL · created_at
```

**deletion_requests** (BR-ACC-12)
```
id               PK
user_id          FK users
channel          VARCHAR(20)   -- app | web | public_page | email
identity_checked_at TIMESTAMP
status           VARCHAR(32)   -- pending | cancelled | on_hold | completed
switch_off_at    TIMESTAMP     -- immediately
anonymise_after  TIMESTAMP     -- switch_off_at + 30 days
cancelled_at     TIMESTAMP NULL
completed_at     TIMESTAMP NULL
kept_records     JSON NULL     -- what was kept, why, how long (completion notice)
created_at, updated_at
```

**privacy_requests** (BR-NOT-08)
```
id PK · user_id FK · type VARCHAR(32) (access | correction | portability | withdrawal | objection | restriction | human_review)
details TEXT · status VARCHAR(32) (received | acknowledged | in_progress | completed | refused)
acknowledge_by TIMESTAMP (5 business days) · due_at TIMESTAMP (30 days) · completed_at NULL · handled_by_admin_id FK NULL · created_at
```

**legal_holds** — blocks anonymisation and purge (BR-RET)
```
id PK · subject_type VARCHAR(40) · subject_id BIGINT · reason TEXT · created_by_admin_id FK · created_at · released_at NULL
IX(subject_type, subject_id)
```

---

## B. Verification

```mermaid
erDiagram
  users ||--o{ verifications : "identity check"
  user_roles ||--o{ verifications : "role checks"
  verifications ||--o{ verification_documents : has
  verification_documents ||--o{ document_access_logs : "viewed in"
```

**verifications** — identity once per account, role checks per role (BR-ACC-06, F03)
```
id              PK
user_id         FK users
user_role_id    FK user_roles NULL    -- NULL = identity check shared by all roles
kind            VARCHAR(32)   -- identity | farm | business | vehicle | consultant_credentials
status          VARCHAR(32)   -- submitted | under_review | more_info_needed | approved | rejected
details         JSON          -- e.g. regulator, licence no. (consultant), CAC no., categories
submitted_at    TIMESTAMP
decided_at      TIMESTAMP NULL
decided_by_admin_id FK admin_users NULL
reason          TEXT NULL     -- shown to the user on reject / more info
created_at, updated_at
IX(status, submitted_at)
```
Consultant credentials and CAC numbers live in `details` and are never returned by public endpoints (BR-JOB-06).

**verification_documents** — files in the private KYC bucket (BR-NOT-05)
```
id               PK
verification_id  FK verifications
doc_type         VARCHAR(32)   -- drivers_licence | national_id | utility_bill | cac_certificate | business_proof | qualification_certificate | other
storage_key      VARCHAR(255)  -- private bucket
mime, size_bytes, sha256
uploaded_at      TIMESTAMP
purge_after      TIMESTAMP NULL  -- decision + 90 days (raw ID files)
purged_at        TIMESTAMP NULL
```

**document_access_logs** — every view is logged
```
id PK · document_id FK · admin_user_id FK · ip VARBINARY(16) · viewed_at TIMESTAMP
```

---

## C. Plans and subscriptions

```mermaid
erDiagram
  plan_settings ||--o{ plans : "account type"
  plans ||--o{ plan_prices : "dated prices"
  user_roles ||--o{ subscriptions : "paid role"
  plans ||--o{ subscriptions : on
  subscriptions ||--o{ entitlement_events : ledger
  users ||--o| free_trials : "once per account"
```

**plan_settings** — what admin controls per account type (D51, D52; admin Plan settings screen)
```
id                PK
account_type      VARCHAR(32) UK  -- farmer | supplier | farm_owner | business_buyer | transporter | consultant
paid_required     BOOLEAN         -- default true for farmer, supplier, farm_owner
trial_enabled     BOOLEAN
trial_days        SMALLINT        -- default 60 (1 to 365)
grace_days        TINYINT         -- default 7 (D18)
updated_by_admin_id FK admin_users
updated_at
```

**plans**
```
id               PK
account_type     VARCHAR(32)     -- FK plan_settings.account_type
code             VARCHAR(20)     -- monthly | half_yearly | annual
name             VARCHAR(40)
length_months    TINYINT         -- 1 | 6 | 12 (calendar months, BR-SUB-03)
on_sale          BOOLEAN
trial_eligible   BOOLEAN         -- default: monthly only
auto_renew_rule  VARCHAR(20)     -- always | optional (BR-SUB-10)
sort_order       TINYINT
UK(account_type, code)
```

**plan_prices** — a price change is a new row with a start date (BR-SUB-13)
```
id              PK
plan_id         FK plans
amount_kobo     BIGINT          -- 500000 = ₦5,000
starts_at       TIMESTAMP
notice_sent_at  TIMESTAMP NULL  -- renewals use it only 30+ days after notice
created_by_admin_id FK admin_users
created_at
IX(plan_id, starts_at)
```

**subscriptions** — one per paid role
```
id                 PK
user_role_id       FK user_roles UK
plan_id            FK plans
plan_price_id      FK plan_prices   -- price accepted at checkout governs the term (BR-SUB-02)
status             VARCHAR(32)      -- pending | trialing | active | expiring | grace | expired | cancelled
auto_renew         BOOLEAN
current_period_start TIMESTAMP NULL
paid_until         TIMESTAMP NULL   -- entitlement end (BR-SUB-04)
next_charge_at     TIMESTAMP NULL
next_charge_kobo   BIGINT NULL      -- shown to the user before it is taken
card_token_ref     VARCHAR(120) NULL 🔒  -- Flutterwave token, no card data (D38)
card_label         VARCHAR(40) NULL     -- "Visa •••• 4242"
cancelled_at       TIMESTAMP NULL   -- future renewals off; access to paid_until
created_at, updated_at
IX(status, paid_until), IX(next_charge_at)
```

**free_trials** — once per account (BR-SUB-12)
```
id             PK
user_id        FK users UK
subscription_id FK subscriptions
started_at     TIMESTAMP
ends_at        TIMESTAMP        -- started_at + plan_settings.trial_days, fixed at the start
first_charge_kobo BIGINT        -- authorised amount incl. gateway fee
authorised_at  TIMESTAMP        -- user agreed to date and amount
outcome        VARCHAR(20) NULL -- converted | cancelled | charge_failed
outcome_at     TIMESTAMP NULL
```

**entitlement_events** — append-only ledger of every `paid_until` change (BR-SUB-04)
```
id               PK
subscription_id  FK subscriptions
type             VARCHAR(32)   -- trial_start | payment | renewal | plan_change | refund_reversal | chargeback | admin_adjustment | expiry
paid_until_before TIMESTAMP NULL
paid_until_after  TIMESTAMP NULL
payment_id       FK payments NULL
admin_user_id    FK admin_users NULL
reason           TEXT NULL     -- required for admin_adjustment
created_at
```

---

## D. Payments and payouts

```mermaid
erDiagram
  payments ||--o{ payment_splits : "split to"
  payments ||--o{ refunds : has
  gateway_events }o--|| payments : "about"
  payout_accounts ||--o{ payouts : "paid to"
  payout_accounts ||--o{ payout_account_changes : history
  reconciliation_runs ||--o{ reconciliation_items : contains
```

**payments** — every charge through Flutterwave
```
id              PK
ref             VARCHAR(20) UK    -- PAY-55102
payer_user_id   FK users
purpose         VARCHAR(20)       -- subscription | order | transport | group_share
payable_type    VARCHAR(40)       -- subscriptions | orders | delivery_jobs | group_members
payable_id      BIGINT
amount_kobo     BIGINT            -- total charged
fee_kobo        BIGINT            -- gateway fee paid by payer (D29)
tax_kobo        BIGINT DEFAULT 0
currency        CHAR(3) DEFAULT 'NGN'
gateway_tx_ref  VARCHAR(100) UK   -- our reference sent to Flutterwave (idempotency)
gateway_tx_id   VARCHAR(100) NULL UK
status          VARCHAR(32)       -- initiated | pending | succeeded | failed | refunded | partially_refunded | chargeback
verified_at     TIMESTAMP NULL    -- only from a verified webhook (BR-PAY-02)
failure_reason  VARCHAR(255) NULL
created_at, updated_at
IX(payable_type, payable_id), IX(status, created_at)
```

**payment_splits** — who receives what (D26)
```
id PK · payment_id FK · beneficiary_role_id FK user_roles · payout_account_id FK
amount_kobo BIGINT · gateway_subaccount_ref VARCHAR(100)
```

**gateway_events** — webhook inbox; replays ignored (BR-PAY-03)
```
id                PK
provider          VARCHAR(20)        -- flutterwave
provider_event_id VARCHAR(120)
event_type        VARCHAR(60)
signature_valid   BOOLEAN
payload           JSON
received_at       TIMESTAMP
processed_at      TIMESTAMP NULL
result            VARCHAR(32) NULL   -- applied | ignored_duplicate | rejected_mismatch | error
error             TEXT NULL
UK(provider, provider_event_id)
```

**refunds** (D32, BR-PAY-14, BR-SUB-11)
```
id              PK
ref             VARCHAR(20) UK
payment_id      FK payments
order_id        FK orders NULL
dispute_id      FK disputes NULL
kind            VARCHAR(10)   -- full | partial
amount_kobo     BIGINT
reason          VARCHAR(40)   -- cancel_window | dispute | group_target_missed | duplicate | unauthorised | wrong_amount | not_activated | service_failure | legal | other
status          VARCHAR(32)   -- requested | acknowledged | approved | rejected | processing | completed | failed
requested_by_user_id FK users NULL
approved_by_admin_id FK admin_users NULL
acknowledge_by  TIMESTAMP     -- 2 business days
decide_by       TIMESTAMP     -- 10 business days (subscriptions)
start_by        TIMESTAMP NULL -- approval + 5 business days
gateway_refund_ref VARCHAR(100) NULL
completed_at    TIMESTAMP NULL
created_at, updated_at
```

**payout_accounts** (BR-PAY-16)
```
id                PK
user_id           FK users
bank_code         VARCHAR(10)
account_number    VARCHAR(20) 🔒
account_last4     CHAR(4)
account_name      VARCHAR(120)   -- from gateway name lookup
name_matches      BOOLEAN        -- must match verified ID or business name
gateway_subaccount_ref VARCHAR(100)
status            VARCHAR(20)    -- active | on_hold | frozen | replaced
hold_until        TIMESTAMP NULL -- 48 h after a change
created_at, updated_at
```

**payout_account_changes**
```
id PK · user_id FK · old_account_id FK NULL · new_account_id FK
password_checked_at · email_code_checked_at · hold_until (48 h)
not_me_at TIMESTAMP NULL        -- "This wasn't me" freezes change and payouts
needs_admin_review BOOLEAN       -- within 30 days of sign-up, or open payout/dispute
reviewed_by_admin_id FK NULL · status VARCHAR(20) (pending_hold | active | frozen | cancelled) · created_at
```
One change per 30 days: checked against the latest `created_at` for the user.

**payouts** — what a seller or transporter will receive (BR-PAY-09, 11, 12)
```
id                PK
beneficiary_role_id FK user_roles
payout_account_id FK payout_accounts NULL
source_type       VARCHAR(20)    -- order | delivery_job | group_member
source_id         BIGINT
amount_kobo       BIGINT         -- expected net payout
status            VARCHAR(32)    -- awaiting_handover | in_window | eligible | released | paid_out | on_hold
window_ends_at    TIMESTAMP NULL -- handover + 48 h
hold_reason       VARCHAR(40) NULL -- dispute | fraud_review | regulatory | account_change
held_by_admin_id  FK NULL
released_at       TIMESTAMP NULL
gateway_transfer_ref VARCHAR(100) NULL
created_at, updated_at
UK(source_type, source_id, beneficiary_role_id), IX(status, window_ends_at)
```

**reconciliation_runs / reconciliation_items** (BR-PAY-05)
```
runs:  id PK · run_date DATE UK · started_at · finished_at · matched INT · mismatched INT · missing INT
items: id PK · run_id FK · payment_id FK NULL · gateway_tx_id VARCHAR(100) · gateway_amount_kobo · ledger_amount_kobo
       status VARCHAR(20) (matched | mismatch | missing_internal | missing_gateway) · resolved_by_admin_id FK NULL · resolved_note TEXT NULL
```

---

## E. Catalogue

```mermaid
erDiagram
  user_roles ||--o| storefronts : "farmer / supplier"
  storefronts ||--|{ storefront_tabs : "5 tabs"
  storefronts ||--o{ products : lists
  storefront_tabs ||--o{ products : groups
  categories ||--o{ products : classifies
  products ||--o{ product_images : has
  products ||--o{ inventory_events : "stock history"
  products ||--o{ stock_reservations : holds
  products ||--o| rescue_listings : "rescue details"
  products ||--o{ promotions : discounted
  products ||--o{ waiting_list_entries : "waiting buyers"
```

**storefronts** — `/farm/{slug}` and `/supplier/{slug}` (F05, F06)
```
id             PK
user_role_id   FK user_roles UK    -- farmer or supplier role
kind           VARCHAR(10)         -- farm | supplier
slug           VARCHAR(80) UK      -- BR-LST-01
name           VARCHAR(120)
business_type  VARCHAR(20)         -- poultry | crop | livestock | fish | mixed | supplier
bio            TEXT NULL
state, town    VARCHAR
address_landmark VARCHAR(255) NULL
cover_key, logo_key VARCHAR(255) NULL
opening_hours  JSON NULL           -- per weekday (F25)
buyer_access   VARCHAR(20) NULL    -- appointment | walk_in | call_first | delivery_only
visibility     VARCHAR(32)         -- draft | published | hidden_unpaid | hidden_role_paused | moderation_hold
published_at   TIMESTAMP NULL
created_at, updated_at, deleted_at
IX(visibility, state)
```
Draft before pay (D16): a storefront can be built while `draft`; it is published only with an active subscription and approved verification (D17).

**storefront_tabs** — five configurable tabs (BR-LST-02)
```
id PK · storefront_id FK · position TINYINT (1–5) · name VARCHAR(60)
UK(storefront_id, position)
```

**categories** — taxonomy from the glossary
```
id PK · section VARCHAR(40) (crops | livestock | bulk | inputs) · name VARCHAR(60) · slug VARCHAR(60) UK
regulated BOOLEAN   -- needs registration number (BR-LST-08)
sort_order
```

**units** — selling units from the glossary
```
code VARCHAR(20) PK (kg | tonne | bag_50kg | bag_100kg | sack | litre | gallon | jerrycan | bottle | derica | mudu | paint_bucket | piece | whole | dozen | tray | crate | carton | pack | box | bundle | bunch | basket | unit | bird | goat | ram | animal)
label VARCHAR(40) · kind VARCHAR(10) (weight | volume | count | animal) · approx_kg DECIMAL(8,3) NULL
```

**products** — farmer produce and supplier inputs
```
id                 PK
public_id          CHAR(26) UK         -- /product/{public_id}
storefront_id      FK storefronts
tab_id             FK storefront_tabs NULL
category_id        FK categories
name               VARCHAR(120)
description        TEXT NULL
brand_spec         VARCHAR(120) NULL   -- supplier
pack_size          VARCHAR(40) NULL    -- supplier
unit_code          FK units
unit_price_kobo    BIGINT
quantity_available DECIMAL(14,3)
min_order_qty      DECIMAL(14,3) DEFAULT 1
availability       VARCHAR(32)   -- available_now | expected_soon | recurring | seasonal | reserved | sold_out | temporarily_unavailable | low_stock | expected_on_date | out_of_stock
available_from, available_to DATE NULL
is_forecast        BOOLEAN DEFAULT false   -- labelled "forecast" (BR-LST-04)
last_confirmed_at  TIMESTAMP
last_confirmed_by  FK users
condition_text     VARCHAR(255) NULL
storage_needs      VARCHAR(255) NULL
known_defects      VARCHAR(255) NULL
expiry_date        DATE NULL
shelf_life         VARCHAR(60) NULL
registration_body  VARCHAR(40) NULL    -- NAFDAC | NAQS | other
registration_no    VARCHAR(60) NULL    -- required when category.regulated
usage_instructions TEXT NULL
safety_info        TEXT NULL
batch_notes        VARCHAR(255) NULL   -- batch, vaccination, hatchery
pickup_location    VARCHAR(255)
state, town        VARCHAR
free_delivery      BOOLEAN DEFAULT false   -- BR-LST-11
prohibited_attested_at TIMESTAMP        -- BR-LST-09
status             VARCHAR(32)   -- draft | published | hidden | moderation_hold | removed
is_stale           BOOLEAN DEFAULT false   -- 7 days unconfirmed (BR-LST-05)
created_at, updated_at, deleted_at
IX(status, category_id, state), IX(storefront_id, status), FULLTEXT(name, description)
```

**product_images**
```
id PK · product_id FK · storage_key VARCHAR(255) · position TINYINT · width, height SMALLINT · created_at
```

**inventory_events** — every stock or availability change (BR-LST-04)
```
id PK · product_id FK · change_qty DECIMAL(14,3) · qty_after DECIMAL(14,3)
reason VARCHAR(32) (confirm | adjust | reserve | release | sold | restock | availability_change)
availability_after VARCHAR(32) NULL · actor_user_id FK users NULL · order_id FK NULL · created_at
IX(product_id, created_at)
```

**stock_reservations** — atomic hold during checkout (BR-LST-06, BR-ORD-03)
```
id PK · product_id FK · order_id FK · quantity DECIMAL(14,3)
status VARCHAR(20) (held | converted | released) · expires_at TIMESTAMP · created_at
IX(status, expires_at)
```
Reserve = `SELECT … FOR UPDATE` on the product row, check `quantity_available`, insert the reservation and decrement in one transaction.

**rescue_listings** (F11)
```
id PK · product_id FK UK · rescue_type VARCHAR(20) (sell_soon | bruised | irregular)
usual_price_kobo BIGINT · rescue_price_kobo BIGINT · sell_by TIMESTAMP · handling_notes VARCHAR(255)
safety_confirmed_at TIMESTAMP (BR-RSC-01) · status VARCHAR(20) (live | sold_out | expired | flagged) · created_at, updated_at
```

**listing_reports** (BR-LST-10)
```
id PK · subject_type VARCHAR(20) (product | storefront) · subject_id BIGINT · reporter_user_id FK
reason VARCHAR(20) (unsafe | counterfeit | misdescribed | prohibited | other) · details TEXT
status VARCHAR(20) (open | reviewing | actioned | dismissed) · handled_by_admin_id FK NULL · created_at, updated_at
```

**promotions** (F23, P1)
```
id PK · storefront_id FK · product_id FK · title VARCHAR(80) · message VARCHAR(255)
discount_pct TINYINT (0–90) · original_price_kobo BIGINT · promo_price_kobo BIGINT (server-calculated, BR-PRM-01)
starts_at, ends_at TIMESTAMP · banner_key VARCHAR(255) NULL · published BOOLEAN · notify_customers BOOLEAN · created_at, updated_at
```

**waiting_list_entries** (F24, D53)
```
id               PK
product_id       FK products
buyer_role_id    FK user_roles
quantity         DECIMAL(14,3)
unit_code        FK units
wanted_by        DATE NULL          -- e.g. 1,000 yam tubers for September
area_state, area_town VARCHAR
preferences      VARCHAR(255) NULL
consent_at       TIMESTAMP          -- agreed to be notified
status           VARCHAR(20)        -- waiting | notified | ordered | left | cancelled
notified_at      TIMESTAMP NULL
created_at, updated_at
UK(product_id, buyer_role_id), IX(product_id, status, created_at)
```
Never reserves stock (BR-PRM-03). Farmers see quantity, date, buyer type and area only.

**calendar_entries** (F25, P1)
```
id PK · storefront_id FK · product_id FK NULL · type VARCHAR(20) (expected_harvest | available_now | recurring | seasonal | growing | unavailable | closure)
starts_on, ends_on DATE · est_quantity DECIMAL(14,3) NULL · unit_code FK NULL · confidence VARCHAR(10) (forecast | confirmed) · note VARCHAR(255) NULL
```

**saved_items / saved_requirements** (F07 R4)
```
saved_items:        id PK · user_role_id FK · product_id FK · created_at · UK(user_role_id, product_id)
saved_requirements: id PK · user_role_id FK · product_name VARCHAR(120) · category_id FK NULL · quantity DECIMAL · unit_code FK · state, town · active BOOLEAN · created_at
```

---

## F. Orders

```mermaid
erDiagram
  user_roles ||--o{ orders : "buyer"
  storefronts ||--o{ orders : "seller"
  orders ||--|{ order_items : contains
  orders ||--o{ order_status_events : history
  orders ||--o{ handover_codes : "pickup / delivery code"
  orders ||--o{ stock_reservations : holds
  orders ||--o| delivery_requests : "delivery"
  quotes |o--o| orders : "becomes"
```

**carts / cart_items**
```
carts:      id PK · buyer_role_id FK UK · updated_at
cart_items: id PK · cart_id FK · product_id FK · quantity DECIMAL(14,3) · added_price_kobo BIGINT · UK(cart_id, product_id)
```
One order per seller is created from a cart.

**orders** (F08, BR-ORD)
```
id                 PK
ref                VARCHAR(20) UK     -- OGF-10461
buyer_role_id      FK user_roles
storefront_id      FK storefronts     -- seller
source             VARCHAR(20)        -- buy_now | cart | quote | group | rescue
quote_id           FK quotes NULL
group_member_id    FK group_members NULL
fulfilment         VARCHAR(10)        -- pickup | delivery
status             VARCHAR(32)        -- see state-machines.md §3
subtotal_kobo      BIGINT
delivery_kobo      BIGINT DEFAULT 0   -- 0 with free delivery; transport paid separately otherwise
fee_kobo           BIGINT             -- gateway fee (buyer pays, D29)
tax_kobo           BIGINT DEFAULT 0
total_kobo         BIGINT
free_delivery      BOOLEAN
recipient_id       FK recipients NULL -- diaspora
delivery_state, delivery_town VARCHAR NULL
delivery_address   VARCHAR(255) NULL
reserve_expires_at TIMESTAMP NULL
paid_at            TIMESTAMP NULL
cancel_window_ends_at TIMESTAMP NULL  -- paid_at + 30 min (BR-ORD-10)
handed_over_at     TIMESTAMP NULL     -- code entered at pickup or delivery
problem_window_ends_at TIMESTAMP NULL -- handed_over_at + 48 h (BR-ORD-08)
completed_at       TIMESTAMP NULL
cancelled_at       TIMESTAMP NULL
cancel_reason      VARCHAR(255) NULL
created_at, updated_at
IX(buyer_role_id, status), IX(storefront_id, status), IX(status, problem_window_ends_at)
```

**order_items** — price snapshot at checkout (BR-ORD-02)
```
id PK · order_id FK · product_id FK · name VARCHAR(120) · unit_code FK · quantity DECIMAL(14,3)
unit_price_kobo BIGINT · line_total_kobo BIGINT · promotion_id FK NULL
```

**order_status_events** — every transition (BR-ORD-01)
```
id PK · order_id FK · from_status VARCHAR(32) NULL · to_status VARCHAR(32)
actor_type VARCHAR(10) (user | admin | system) · actor_id BIGINT NULL · note VARCHAR(255) NULL · created_at
```

**handover_codes** — buyer PIN, member codes and driver job codes (BR-TRN-06)
```
id             PK
purpose        VARCHAR(20)   -- buyer_pickup | buyer_delivery | member_pickup | driver_job
order_id       FK orders NULL
group_member_id FK group_members NULL
delivery_job_id FK delivery_jobs NULL
code_hash      VARCHAR(255)  -- shown only in the owner's app; never to farmer or driver in advance
attempts       TINYINT DEFAULT 0
used_at        TIMESTAMP NULL
used_by_user_id FK users NULL
created_at
```
One code per order or member, never reused. A support override is recorded on the delivery job.

---

## G. Procurement (RFQs, enquiries, quotes)

```mermaid
erDiagram
  user_roles ||--o{ rfqs : "buyer posts"
  rfqs ||--o{ rfq_matches : "alerts sellers"
  rfqs ||--o{ quotes : receives
  enquiries ||--o{ quotes : receives
  storefronts ||--o{ quotes : sends
```

**rfqs** — buying requests (F09, D54)
```
id               PK
public_id        CHAR(26) UK
buyer_role_id    FK user_roles
product_name     VARCHAR(120)
category_id      FK categories NULL
spec_grade       VARCHAR(255) NULL
quantity         DECIMAL(14,3)
unit_code        FK units
weight_kg        DECIMAL(10,2) NULL  -- estimated total weight, needed for delivery
packages         VARCHAR(60) NULL
package_dims_cm  VARCHAR(40) NULL    -- air cargo only
dest_state, dest_town VARCHAR
deadline         DATE
delivery_speed   VARCHAR(20)   -- same_day | 24h | 72h | 1_week | flexible
delivery_method  VARCHAR(20)   -- road | refrigerated | air_cargo
international    BOOLEAN DEFAULT false
frequency        VARCHAR(20)   -- one_time | daily | weekly | monthly | seasonal
priority         VARCHAR(10)   -- normal | urgent
status           VARCHAR(20)   -- draft | open | quoted | accepted | ordered | closed | expired | withdrawn
created_at, updated_at
IX(status, category_id, dest_state)
```

**rfq_matches** — who was alerted (F09 R3)
```
id PK · rfq_id FK · storefront_id FK · score DECIMAL(5,2) · wave TINYINT (1 = top three) · notified_at TIMESTAMP
UK(rfq_id, storefront_id)
```

**enquiries** — buyer asks a supplier for a quote on a catalogue item (F06 R4)
```
id PK · buyer_role_id FK · product_id FK · quantity DECIMAL · unit_code FK · message TEXT NULL
status VARCHAR(20) (open | quoted | closed) · created_at, updated_at
```

**quotes**
```
id               PK
rfq_id           FK rfqs NULL
enquiry_id       FK enquiries NULL
storefront_id    FK storefronts
buyer_role_id    FK user_roles
stock_status     VARCHAR(20)   -- confirmed | partial | expected_later | unavailable
quantity         DECIMAL(14,3)
unit_price_kobo  BIGINT
total_kobo       BIGINT
earliest_date    DATE NULL
delivery_terms   VARCHAR(255) NULL
conditions       VARCHAR(255) NULL
availability_attested_at TIMESTAMP   -- F09 R4
expires_at       TIMESTAMP
status           VARCHAR(20)   -- sent | accepted | declined | not_chosen | expired | withdrawn
accepted_at      TIMESTAMP NULL
created_at, updated_at
UK(rfq_id, storefront_id)
```
Exactly one of `rfq_id` or `enquiry_id` is set. A quote becomes an order only when accepted **and** paid (BR-ORD-04).

---

## H. Group buying

```mermaid
erDiagram
  group_orders ||--|{ group_members : "4 or more"
  products ||--o{ group_orders : "item"
  group_members ||--o| payments : "own share"
  group_members ||--o| handover_codes : "own code"
```

**group_orders** (F10, BR-GRP)
```
id                PK
public_id         CHAR(26) UK      -- /group/{public_id}
organiser_role_id FK user_roles
product_id        FK products
storefront_id     FK storefronts
title             VARCHAR(120)
unit_price_kobo   BIGINT           -- set by the farmer (BR-GRP-02)
qty_per_share     DECIMAL(14,3)
target_shares     INT
min_members       INT DEFAULT 4
max_shares        INT              -- capped at the farmer's quantity
deadline          TIMESTAMP
collection        VARCHAR(20)      -- farm_pickup | collection_point | group_delivery
collection_point  VARCHAR(255) NULL
point_approved_at TIMESTAMP NULL   -- farmer approval
collection_date   DATE NULL
status            VARCHAR(20)      -- awaiting_farmer | open | funded | sourcing | fulfilment | completed | cancelled
cancel_reason     VARCHAR(255) NULL
created_at, updated_at
IX(status, deadline)
```

**group_members**
```
id PK · group_order_id FK · member_role_id FK user_roles · shares INT · amount_kobo BIGINT
payment_id FK payments NULL · status VARCHAR(20) (joined | paid | dropped | refunded | collected)
collected_at TIMESTAMP NULL · created_at, updated_at
UK(group_order_id, member_role_id)
```
Funding count updates lock the `group_orders` row (`SELECT … FOR UPDATE`) so oversubscription can't happen (PRD §7 Concurrency).

---

## I. Logistics

```mermaid
erDiagram
  user_roles ||--o| transporter_profiles : "transporter"
  transporter_profiles ||--o{ vehicles : owns
  orders ||--o| delivery_requests : needs
  delivery_requests ||--o{ delivery_bids : receives
  delivery_requests ||--o| delivery_jobs : "assigned"
  delivery_jobs ||--o{ delivery_evidence : proof
```

**transporter_profiles** (F12 R1)
```
id PK · user_role_id FK UK · kind VARCHAR(20) DEFAULT 'driver' (driver | company)
legal_name VARCHAR(120) (as on ID; company: as on CAC certificate) · display_name VARCHAR(80)
cac_number VARCHAR(20) NULL · contact_name VARCHAR(120) NULL · request_email VARCHAR(190) NULL · coverage VARCHAR(20) NULL (nigeria | international | both) -- company only, all required there
share_phone_e164 VARCHAR(20) (number the driver agreed to share, BR-TRN-04)
base_state, base_town VARCHAR · service_areas JSON · bio TEXT NULL · photo_key VARCHAR(255) NULL
wont_carry VARCHAR(255) NULL · status VARCHAR(20) (pending | approved | suspended) · approved_at NULL · created_at, updated_at
```

**vehicles**
```
id PK · transporter_profile_id FK · type VARCHAR(20) (motorcycle | keke | pickup | van | small_truck | medium_truck | large_truck | refrigerated | air_cargo | other)
plate VARCHAR(20) NULL (required for motor vehicles) · max_payload_kg DECIMAL(10,2) · bags_50kg INT NULL · bags_100kg INT NULL
status VARCHAR(20) (pending | approved | inactive) · created_at, updated_at
```

**delivery_requests** — quote request for an order, group or RFQ (D54)
```
id               PK
public_id        CHAR(26) UK
requester_role_id FK user_roles
order_id         FK orders NULL
group_order_id   FK group_orders NULL
rfq_id           FK rfqs NULL
pickup_state, pickup_town VARCHAR · pickup_address VARCHAR(255)
drop_state, drop_town VARCHAR · drop_address VARCHAR(255)
weight_kg        DECIMAL(10,2)    -- > 0, required (BR-TRN-10)
packages         VARCHAR(60) NULL
package_dims_cm  VARCHAR(40) NULL -- air cargo
contents         VARCHAR(160) NULL
declared_value_kobo BIGINT NULL
instructions     VARCHAR(300) NULL
receiver_email   VARCHAR(190) NULL -- shared only after a bid is accepted (BR-TRN-11)
method           VARCHAR(20)      -- road | refrigerated | air_cargo
needed_by        TIMESTAMP NULL
status           VARCHAR(20)      -- requested | quoted | assigned | cancelled | expired
created_at, updated_at
IX(status, pickup_state)
```

**delivery_bids**
```
id PK · request_id FK · transporter_profile_id FK · vehicle_id FK NULL (null for a company) · price_kobo BIGINT · eta TIMESTAMP · note VARCHAR(255) NULL
status VARCHAR(20) (sent | accepted | not_chosen | withdrawn | expired) · created_at
UK(request_id, transporter_profile_id)
```
Insert is rejected when the transporter isn't approved (BR-TRN-01) or `weight_kg` exceeds the vehicle's payload (BR-TRN-03, drivers only). A driver's bid needs a vehicle.

**delivery_jobs** — the accepted bid
```
id                PK
request_id        FK delivery_requests UK
bid_id            FK delivery_bids UK
transporter_profile_id FK
vehicle_id        FK vehicles NULL   -- null for a company
price_kobo        BIGINT
payment_id        FK payments NULL   -- buyer pays transport separately
status            VARCHAR(20)        -- assigned | pickup | in_transit | delivered | failed | cancelled
assigned_at       TIMESTAMP
picked_up_at      TIMESTAMP NULL     -- set when the driver job code is entered
deliver_by        TIMESTAMP NULL
running_late_at   TIMESTAMP NULL
late_reason       VARCHAR(255) NULL
new_eta           TIMESTAMP NULL
delivered_at      TIMESTAMP NULL     -- set only with the buyer's code or a support override
delivered_qty     DECIMAL(14,3) NULL
delivered_condition VARCHAR(20) NULL
support_override_admin_id FK admin_users NULL
support_override_reason   TEXT NULL
assigned_by_admin_id FK NULL         -- audited admin override (roles §4 note 2)
created_at, updated_at
```

**delivery_evidence**
```
id PK · delivery_job_id FK · stage VARCHAR(10) (pickup | delivery) · photo_key VARCHAR(255) · note VARCHAR(255) NULL · created_at
```

---

## J. Trust: inspection, disputes, reviews

**inspections** (F21 R1)
```
id PK · order_id FK UK · agreed_qty DECIMAL · received_qty DECIMAL · condition VARCHAR(20) (matches | minor_difference | damaged | wrong_product)
notes TEXT NULL · photo_keys JSON · inspected_by_user_id FK · created_at
```

**disputes** (F21)
```
id PK · ref VARCHAR(20) UK · order_id FK · raised_by_role_id FK user_roles
type VARCHAR(30) (quantity_shortfall | quality_mismatch | damage | late | wrong_product | payment_discrepancy | failed_delivery)
description TEXT · status VARCHAR(20) (open | awaiting_response | under_review | decided | closed)
decision VARCHAR(20) NULL (no_refund | partial_refund | full_refund) · decided_by_admin_id FK NULL · decided_at NULL
refund_id FK refunds NULL · raised_at TIMESTAMP · created_at, updated_at
```
Raised only within 48 h of handover; opening one sets the matching payout to `on_hold`.

**dispute_messages**
```
id PK · dispute_id FK · author_type VARCHAR(10) (user | admin) · author_id BIGINT · body TEXT · attachment_keys JSON · created_at
```

**reviews** (F20, BR-REV)
```
id PK · order_id FK · author_role_id FK user_roles
target_type VARCHAR(20) (storefront | transporter | buyer) · target_id BIGINT
rating TINYINT (1–5) · criteria JSON (quality, quantity, communication, punctuality, payment) · body TEXT NULL
status VARCHAR(20) (pending | published | hidden) · redacted_body TEXT NULL · published_at NULL · created_at
UK(order_id, author_role_id, target_type)
```
The author's original text is never changed. A redaction stores the public version in `redacted_body`.

**review_moderation_actions**
```
id PK · review_id FK · action VARCHAR(20) (publish | hide | unhide | redact) · reason VARCHAR(30) (abusive | false | private_info | discriminatory | no_transaction)
admin_user_id FK · note TEXT NULL · created_at
```

**review_appeals**
```
id PK · review_id FK · raised_by_role_id FK · reason VARCHAR(30) · details TEXT
status VARCHAR(20) (logged | triage | investigating | decided) · decision VARCHAR(20) NULL · decided_by_admin_id FK NULL · created_at, updated_at
```

---

## K. Jobs and consultants

**jobs** — `/jobs/{public_id}` (F13)
```
id PK · public_id CHAR(26) UK · poster_role_id FK user_roles (farmer | supplier | farm_owner, active subscription)
business_name VARCHAR(120) · state, town · title VARCHAR(120) · skill VARCHAR(60)
employment_type VARCHAR(20) (full_time | part_time | seasonal | daily | contract) · workers_needed INT
pay_kobo BIGINT · pay_period VARCHAR(10) (day | week | month | job) · start_date DATE · deadline DATE · details TEXT
status VARCHAR(20) (draft | open | closed | expired | moderation_hold) · created_at, updated_at
IX(status, state, skill)
```

**job_seeker_profiles** — private (BR-JOB-03)
```
id PK · user_role_id FK UK · preferred_name VARCHAR(80) · state, town · work_types JSON · skills JSON
available_from DATE NULL · expected_pay_kobo BIGINT NULL · travel_radius_km SMALLINT NULL · notes TEXT NULL · visible BOOLEAN · updated_at
```

**job_applications**
```
id PK · job_id FK · applicant_role_id FK user_roles · message TEXT NULL
status VARCHAR(20) (draft | submitted | reviewed | shortlisted | rejected | hired)
contact_shared_at TIMESTAMP NULL (applicant approved) · created_at, updated_at
UK(job_id, applicant_role_id)
```

**worker_matches** — anonymous matches for employers
```
id PK · job_id FK · seeker_profile_id FK · score DECIMAL(5,2) · contact_requested_at NULL · contact_approved_at NULL · created_at
UK(job_id, seeker_profile_id)
```

**consultant_profiles** (F14)
```
id PK · user_role_id FK UK · specialities JSON · state, town · bio TEXT · fees_note VARCHAR(255) NULL
status VARCHAR(20) (pending | listed | hidden) · listed_at NULL · updated_at
```
Listed only after the `consultant_credentials` verification is approved.

---

## L. Markets

**markets** (F15)
```
id PK · public_id CHAR(26) UK · name VARCHAR(120) · state, town · address_landmark VARCHAR(255)
type VARCHAR(20) (produce_wholesale | retail_community | livestock | collection_centre | processing_storage | farm_input)
market_days JSON · products VARCHAR(255) · contact_name VARCHAR(80) NULL
contact_phone_e164 VARCHAR(20) NULL · phone_consent_at TIMESTAMP NULL (published only with consent)
directions TEXT NULL · how_known VARCHAR(255) NULL · submitted_by_user_id FK
status VARCHAR(20) (submitted | under_review | verified | needs_updating | inactive) · duplicate_of_id FK markets NULL
verified_by_admin_id FK NULL · verified_at NULL · created_at, updated_at
IX(status, state)
```

**market_reports / market_alerts**
```
market_reports: id PK · market_id FK · reporter_user_id FK · reason VARCHAR(255) · status VARCHAR(20) · created_at
market_alerts:  id PK · user_id FK · state, town · created_at · UK(user_id, state, town)
```

---

## M. Messaging and notifications

**notifications** — tagged by role (BR-ACC-05)
```
id PK · user_id FK · user_role_id FK NULL · category VARCHAR(20) (orders | quotes | jobs | renewals | account | delivery | marketing)
type VARCHAR(60) · title VARCHAR(120) · body VARCHAR(500) · data JSON · read_at NULL · created_at
IX(user_id, user_role_id, read_at)
```

**notification_deliveries**
```
id PK · notification_id FK · channel VARCHAR(10) (push | email | sms | whatsapp) · status VARCHAR(20) (queued | sent | failed | skipped_no_consent)
provider_ref VARCHAR(120) NULL · error VARCHAR(255) NULL · sent_at NULL
```

**notification_preferences**
```
id PK · user_id FK · category VARCHAR(20) · channel VARCHAR(10) · enabled BOOLEAN
quiet_from, quiet_to TIME NULL · UK(user_id, category, channel)
```

**push_tokens**
```
id PK · user_id FK · expo_token VARCHAR(255) UK · platform VARCHAR(10) · last_seen_at · created_at
```

**conversations / conversation_participants / messages** (F16 R3)
```
conversations:  id PK · context_type VARCHAR(20) (order | enquiry | quote | delivery_job | dispute) · context_id BIGINT · created_at · UK(context_type, context_id)
participants:   id PK · conversation_id FK · user_role_id FK · last_read_at NULL · UK(conversation_id, user_role_id)
messages:       id PK · conversation_id FK · sender_role_id FK · body TEXT · attachment_keys JSON · created_at · deleted_at
```

**broadcasts** — admin messages to groups of users
```
id PK · kind VARCHAR(20) (service | safety | marketing) · audience VARCHAR(40) · body TEXT
created_by_admin_id FK · sent_at NULL · recipients_count INT NULL · created_at
```
Marketing broadcasts go only to users with a current marketing consent (BR-NOT-01).

---

## N. Records and reports (P1)

**farm_records** (F26)
```
id PK · storefront_id FK · entry_date DATE · type VARCHAR(20) (sale | expense | production | inventory_adjustment | payment_received | amount_owed)
category VARCHAR(60) · quantity DECIMAL NULL · description VARCHAR(255) · income_kobo BIGINT DEFAULT 0 · expense_kobo BIGINT DEFAULT 0
order_id FK NULL (platform orders added automatically) · created_at, updated_at, deleted_at
```

**report_schedules / generated_reports** (F27)
```
report_schedules:  id PK · user_role_id FK · kind VARCHAR(10) (weekly | monthly) · weekday TINYINT NULL · send_time TIME · channel VARCHAR(10) · active BOOLEAN
generated_reports: id PK · schedule_id FK · period_start, period_end DATE · file_key VARCHAR(255) · status VARCHAR(10) (generated | sent | failed) · created_at
```

---

## O. Admin and platform

**admin_users** — separate from marketplace users (BR-ACC-08)
```
id PK · email VARCHAR(191) UK · name VARCHAR(120) · password_hash VARCHAR(255)
mfa_secret VARCHAR(255) 🔒 · mfa_enabled_at TIMESTAMP · status VARCHAR(20) (active | disabled)
last_login_at NULL · created_at, updated_at
```

**admin_user_roles**
```
id PK · admin_user_id FK · sub_role VARCHAR(20) (super | verification | moderation | finance | support) · UK(admin_user_id, sub_role)
```

**settings** — values admin can change without a release
```
key VARCHAR(80) PK · value JSON · updated_by_admin_id FK NULL · updated_at
```
Starting keys: `reservation_minutes`, `cancel_window_minutes` (30), `problem_window_hours` (48), `payout_account_hold_hours` (48), `stale_stock_days` (7), `quote_default_expiry_hours`, `rfq_urgent_wave_size` (3). Grace days and trials are in `plan_settings`.

**advisory_links** — Goods Advisory official links (F39 R7)
```
id PK · region VARCHAR(20) (nigeria_export | canada | united_kingdom | united_states) · title VARCHAR(120) · url VARCHAR(500)
note VARCHAR(255) NULL · sort_order · checked_at DATE NULL · updated_by_admin_id FK · updated_at
```

**feedback** (F30)
```
id PK · user_id FK NULL · category VARCHAR(30) · priority VARCHAR(10) · problem TEXT · suggestion TEXT NULL
contact_consent BOOLEAN · status VARCHAR(20) (new | under_review | planned | in_development | completed | not_planned) · created_at, updated_at
```

**audit_events** — append-only (PRD §7)
```
id            PK
actor_type    VARCHAR(10)   -- user | admin | system
actor_id      BIGINT NULL
action        VARCHAR(80)   -- e.g. verification.approved, refund.approved, plan_price.changed, review.hidden
target_type   VARCHAR(40)
target_id     BIGINT
before        JSON NULL
after         JSON NULL
reason        TEXT NULL
ip            VARBINARY(16) NULL
created_at    TIMESTAMP
IX(target_type, target_id), IX(actor_type, actor_id, created_at)
```
The app's database user has `INSERT` and `SELECT` only on this table; no `UPDATE` or `DELETE`.

---

## 3. Retention and anonymisation (BR-RET)

| Data | Tables | Rule | Job |
|---|---|---|---|
| Closed account | users, user_roles, profiles, recipients, push_tokens | 30 days after the deletion request: blank names, phones, emails (replace with `deleted-{id}@invalid`), addresses, photos | `accounts:process-deletions` |
| Raw ID files | verification_documents | Delete the object 90 days after the decision; keep the row with `purged_at` | `kyc:purge-documents` |
| Verification result | verifications | Kept while needed to show status | — |
| Money records | payments, refunds, payouts, orders, order_items, entitlement_events | 6 years after the financial year, linked to the anonymous user ID | — |
| Security logs | document_access_logs, failed sign-ins | 12 months | `logs:prune` |
| Chat history (P1) | AI conversations (not designed) | 12 months after the last message | `logs:prune` |
| Consent and suppression | consents | Kept as long as needed to stop unwanted messages | — |
| Legal hold | any | `legal_holds` blocks every job above until released | — |

## 4. Concurrency rules (AT05)

| Risk | Protection |
|---|---|
| Overselling the last stock | `SELECT … FOR UPDATE` on `products`, reserve and decrement in one transaction |
| Duplicate webhook | `UK(provider, provider_event_id)` on `gateway_events`; processing runs inside the same transaction as the state change |
| Double charge from a retry | `UK(gateway_tx_ref)`; client sends an `Idempotency-Key` header |
| Group oversubscription | Lock `group_orders` row while adding a paid member |
| Double payout | `UK(source_type, source_id, beneficiary_role_id)` on `payouts`; release job locks the row |
| Two drivers assigned | `UK(request_id)` on `delivery_jobs` |
| Two reviews of one order | `UK(order_id, author_role_id, target_type)` |
