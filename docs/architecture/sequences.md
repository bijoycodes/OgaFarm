# OgaFarm — Sequence Diagrams

Part of the [architecture pack](overview.md). The main flows step by step, as the PDF's design gate asks (v59 §A10). Status names come from [state-machines.md](state-machines.md); tables from [database-schema.md](database-schema.md).

---

## 1. Sign-up and email confirmation (F02, D13, D47)

```mermaid
sequenceDiagram
  actor U as User
  participant C as Web / App
  participant CF as Cloudflare
  participant API as Laravel API
  participant DB as MySQL
  participant M as SMTP
  U->>C: email, phone, password, role, 18+, accept Terms & Privacy
  C->>CF: POST /v1/auth/register (+ Turnstile token)
  CF->>API: rate-limited per IP
  API->>API: verify Turnstile, validate fields
  API->>DB: insert users (status active, unverified), user_roles (pending), consents
  API->>DB: insert email_codes (purpose signup, 10 min)
  API-->>M: queue email with 6-digit code
  API-->>C: 201, "check your email"
  U->>C: enters code
  C->>API: POST /v1/auth/verify-email
  API->>DB: check hash, attempts ≤ 5, not expired → set email_verified_at
  API->>DB: buyer role → active; paid/transporter/consultant → stays pending
  API-->>C: session token, next step (plan or onboarding)
```
The reply to a register or reset request never reveals whether the email already exists (BR-ACC-10).

## 2. Subscription with free trial (D52, BR-SUB-12)

```mermaid
sequenceDiagram
  actor F as Farmer
  participant C as App
  participant API as API
  participant FW as Flutterwave
  participant DB as MySQL
  participant Q as Scheduler
  F->>C: choose Monthly (trial eligible)
  C->>API: GET /v1/billing/plans?account_type=farmer
  API-->>C: plans, prices, trial: 3 months, first charge date and amount incl. fee
  F->>C: agree to first payment date and amount
  C->>API: POST /v1/billing/subscriptions {plan, start_trial: true} + Idempotency-Key
  API->>DB: subscriptions (pending), payments (initiated, card verification only)
  API->>FW: create card tokenisation charge (tx_ref)
  API-->>C: Flutterwave checkout link
  F->>FW: enters card on Flutterwave page (OgaFarm never sees it)
  FW-->>API: webhook charge.completed (signed)
  API->>DB: gateway_events (unique event id)
  API->>FW: verify transaction (amount, currency, tx_ref, customer)
  API->>DB: subscription trialing, free_trials row, card_token_ref, entitlement_events trial_start
  Note over Q: 7 and 1 day before trial end: reminders
  Q->>API: subscriptions:charge-due on trial end
  API->>FW: charge saved token (₦5,000 + fee)
  FW-->>API: webhook
  API->>DB: subscription active, paid_until +1 month, free_trials converted
```
Without a trial the flow is the same, but the first charge is the plan price and the subscription goes straight to `active`.

## 3. Buy Now checkout with stock reservation (F08, U13, AT05)

```mermaid
sequenceDiagram
  actor B as Buyer
  participant API as API
  participant DB as MySQL
  participant FW as Flutterwave
  B->>API: POST /v1/orders {product, qty, pickup|delivery} + Idempotency-Key
  API->>DB: BEGIN; SELECT product FOR UPDATE
  alt enough quantity
    API->>DB: insert orders (created), order_items, stock_reservations (held, expires)
    API->>DB: decrement quantity_available; inventory_events reserve; COMMIT
    API-->>B: breakdown: seller, subtotal, delivery line, gateway fee, taxes, total, payee, refund terms
  else not enough
    API->>DB: ROLLBACK
    API-->>B: 409 insufficient_stock
  end
  B->>API: POST /v1/orders/{ref}/pay
  API->>DB: order payment_pending, payments initiated
  API->>FW: create charge with split to seller subaccount
  B->>FW: pays
  FW-->>API: signed webhook
  API->>DB: unique event → verify → payment succeeded, reservation converted, order confirmed, payout awaiting_handover
  API-->>B: push + in-app: order confirmed, pickup code in the app
  Note over API: 30 min free cancellation; then the seller can start preparing
```
If the reservation expires first, `reservations:expire` releases the stock and cancels the order. A late webhook for a cancelled order is refunded automatically.

## 4. Delivery: quotes, assignment, handover and payout (F12, BR-TRN, BR-PAY-09)

```mermaid
sequenceDiagram
  actor B as Buyer
  actor T as Transporter
  actor S as Seller
  participant API as API
  participant FW as Flutterwave
  B->>API: POST /v1/delivery-requests {order, weight_kg, packages}
  API-->>T: alert to approved transporters in the area
  T->>API: POST /v1/delivery-requests/{id}/bids {vehicle, price, eta}
  API->>API: reject if not approved (U12) or weight > vehicle payload
  B->>API: POST /v1/delivery-bids/{id}/accept → pays transport (fee on top)
  FW-->>API: webhook → delivery_jobs assigned, other bids not_chosen
  API-->>B: driver name, phone, plate
  T->>S: arrives; shows job code
  S->>API: POST /v1/delivery-jobs/{id}/pickup {driver_job_code} (checks name and plate)
  API->>API: job in_transit, order dispatched, picked_up_at
  T->>B: arrives; buyer checks every item
  B-->>T: gives delivery code from the app
  T->>API: POST /v1/delivery-jobs/{id}/deliver {code, qty, condition, photos}
  API->>API: order delivered, handed_over_at, payouts in_window (+48 h)
  Note over API: payouts:release after 48 h with no dispute
  API->>FW: transfer to seller and transporter subaccounts
  FW-->>API: webhook → payouts paid_out
```
If the buyer can't give the code, the driver taps **Ask support**; `admin.support` checks evidence and records an override with a reason.

## 5. Pickup order handover

The buyer shows the pickup code from the app. The seller enters it (`POST /v1/orders/{ref}/handover`). The order becomes `delivered`, the 48-hour window starts, and payout follows as in §4. For group orders the seller works through the member list and enters each member's code.

## 6. Dispute and refund (F21, D32)

```mermaid
sequenceDiagram
  actor B as Buyer
  participant API as API
  actor A as admin.finance / support
  participant FW as Flutterwave
  B->>API: POST /v1/orders/{ref}/disputes (within 48 h) + photos
  API->>API: dispute open, order disputed, payout on_hold (amount concerned only)
  API-->>A: queue item; seller asked to respond
  A->>API: POST /v1/admin/disputes/{id}/decision {partial_refund, amount, reason}
  API->>API: refunds approved, audit event
  API->>FW: refund to original method (within 5 business days)
  FW-->>API: webhook → refund completed, payout released for the rest
  API-->>B: refund status updates
```

## 7. Group buying (F10)

1. Organiser creates the group; the farmer approves the price and collection point (`awaiting_farmer → open`).
2. Members open `/group/{id}`, sign in, and each pays their own share; the API locks the group row while adding a paid member.
3. At the target with ≥ 4 members → `funded`. At the deadline without it → `cancelled`, and a full refund is created for every paid member.
4. Each member gets their own pickup code; the farmer (or the driver at one drop-off point) enters each code.

## 8. Payout account change (BR-PAY-16)

1. Seller enters the new bank account, password and a 6-digit code sent to their email.
2. API runs the Flutterwave name lookup; the name must match the verified name.
3. The new account is saved with a 48-hour hold; payouts pause; email and in-app alert with **This wasn't me**.
4. "This wasn't me" freezes the change and all payouts until support checks.
5. After 48 hours, the account becomes active. Admin reviews the first payout when the change was within 30 days of sign-up or while a payout or dispute was open.

## 9. Account deletion (BR-ACC-12)

1. User asks to delete (app, web, public page or email); identity is checked; open orders, disputes and payouts are shown.
2. Account `deactivated` at once; future renewals cancelled; `deletion_requests.anonymise_after` = +30 days.
3. Signing in again within 30 days offers to cancel the deletion.
4. `accounts:process-deletions` anonymises personal data unless a legal hold or open case exists, keeps money records under the anonymous ID, and emails the completion notice listing what was kept.

## 10. Verification review (F03)

1. User uploads documents; files go straight to the private bucket through a short-lived upload URL.
2. `admin.verification` opens the queue; each document opens through a 5-minute signed link and the view is logged.
3. Approve, reject with a reason, or ask for more information. The decision is audited and the user is notified.
4. `kyc:purge-documents` deletes raw ID files 90 days later.
