# OgaFarm — State Machines

Part of the [architecture pack](overview.md). Every status column in the [database schema](database-schema.md) uses only the values below. A change not shown here is rejected by the server. Each change is made by one backend action, inside a transaction, and writes a history or audit row.

Who can trigger a change: **U** user (in the named role), **A** admin, **S** system (job or verified webhook), **G** payment gateway webhook.

---

## 1. Subscription (BR-SUB, D51, D52)

```mermaid
stateDiagram-v2
  [*] --> pending : choose plan
  pending --> trialing : card saved + trial authorised (S)
  pending --> active : payment verified (G)
  trialing --> active : first charge verified at trial end (G)
  trialing --> cancelled : user cancels before trial end (U)
  trialing --> grace : first charge fails (S)
  active --> expiring : 14 days before paid_until (S)
  expiring --> active : renewal verified (G)
  expiring --> grace : paid_until passes, no payment (S)
  grace --> active : payment verified (G)
  grace --> expired : grace days pass (S)
  expired --> active : new payment verified (G)
  active --> cancelled : auto-renew off and paid_until passes (S)
```

| Rule | Detail |
|---|---|
| Activation | Only from a verified webhook (BR-PAY-01, 02) |
| Renewal start | Early renewal starts at the current `paid_until`; after expiry, at payment time (D4) |
| Grace | Admin-set days (default 7) before storefront, listings and jobs are hidden (D18). Nothing is deleted |
| Reminders | 7 days and 1 day before `paid_until` or trial end |
| Cancel | Turns off future renewals; access continues to `paid_until` (or trial end). No refund by itself |
| Refund or chargeback | Writes an entitlement event and moves `paid_until` back (BR-PAY-04) |

## 2. Free trial (BR-SUB-12)

`started → converted | cancelled | charge_failed`. Once per account (`UK(user_id)`). Converted when the first charge succeeds; `charge_failed` moves the subscription to `grace` with a retry inside the user's authorisation.

## 3. Order (BR-ORD-01, 08, 10)

```mermaid
stateDiagram-v2
  [*] --> created : checkout started, stock reserved
  created --> payment_pending : payment initiated
  payment_pending --> confirmed : payment verified (G)
  payment_pending --> cancelled : reservation expires / payment fails (S)
  confirmed --> cancelled : buyer cancels within 30 min (U) → refund
  confirmed --> preparing : 30-min window ends, seller starts (U seller)
  preparing --> ready_for_pickup : pickup orders (U seller)
  preparing --> dispatched : delivery job picked up (S)
  ready_for_pickup --> delivered : buyer's pickup code entered (U seller)
  dispatched --> delivered : buyer's delivery code entered (U transporter) or support override (A)
  delivered --> completed : 48 h pass, no dispute (S)
  delivered --> disputed : buyer reports a problem within 48 h (U)
  disputed --> completed : decided, no refund (A)
  disputed --> refunded : decided, full refund (A)
  disputed --> completed : decided, partial refund (A)
  completed --> [*]
  refunded --> [*]
  cancelled --> [*]
```

| Rule | Detail |
|---|---|
| Seller starts | Only after verified payment and the 30-minute free-cancel window (BR-PAY-09, BR-ORD-10) |
| After 30 minutes | Cancellation is a request reviewed by admin |
| Price change in checkout | Buyer must re-confirm before `payment_pending` (BR-ORD-02) |
| Auto-close | Never while in inspection or dispute (BR-ORD-08) |

## 4. Payout (BR-PAY-09, 12, D42, D44)

```mermaid
stateDiagram-v2
  [*] --> awaiting_handover : order paid
  awaiting_handover --> in_window : pickup/delivery code entered
  in_window --> eligible : 48 h, no dispute (S)
  in_window --> on_hold : dispute opened (U) / fraud review (A)
  on_hold --> eligible : released by admin decision (A)
  on_hold --> [*] : refunded in full
  eligible --> released : transfer requested at Flutterwave (S)
  released --> paid_out : transfer confirmed (G)
  eligible --> on_hold : payout account changed or frozen
```

Admin can confirm delivery from evidence so a buyer can't hold a payout forever (BR-PAY-09). A hold covers only the amount concerned (BR-PAY-12).

## 5. Payment

`initiated → pending → succeeded | failed`; then `succeeded → refunded | partially_refunded | chargeback`. Only a verified webhook moves a payment to `succeeded`.

## 6. Refund (D32, BR-SUB-11)

```mermaid
stateDiagram-v2
  [*] --> requested
  requested --> acknowledged : within 2 business days
  acknowledged --> approved : admin.finance (A)
  acknowledged --> rejected : admin.finance with reason (A)
  approved --> processing : sent to Flutterwave within 5 business days
  processing --> completed : gateway confirms (G)
  processing --> failed : gateway error → admin retries
```
Automatic refunds (cancel window, group target missed) start at `approved`.

## 7. Verification (F03)

`submitted → under_review → approved | rejected | more_info_needed`; `more_info_needed → submitted` when the user uploads again. Only `admin.verification` decides. Approval of the `identity` kind is reused by every role (BR-ACC-06).

## 8. Role (BR-ACC-02, 07)

`pending → active → paused → active`, `active → removed`. Free buyer roles start `active`. Transporter, consultant and paid roles stay `pending` until their checks (and plan) are done. At least one role must stay active.

## 9. Storefront visibility (D16, D17, BR-SUB-07)

`draft → published` (verified + active or trialing subscription) · `published → hidden_unpaid` (grace ends) · `hidden_unpaid → published` (renewed) · `published → hidden_role_paused` (role paused) · any → `moderation_hold` (A) → previous state.

## 10. Product listing

`draft → published → hidden | moderation_hold → published`, `published → removed` (soft). Availability (`available_now`, `sold_out`, …) is a separate field from status. Products of a hidden storefront are not public.

## 11. Stock reservation

`held → converted` (payment verified) or `held → released` (expired, failed, cancelled).

## 12. RFQ and quote (BR-ORD-05)

```mermaid
stateDiagram-v2
  [*] --> draft
  draft --> open : published (U buyer)
  open --> quoted : first quote received
  quoted --> accepted : buyer accepts a quote
  accepted --> ordered : order paid (G)
  ordered --> closed
  open --> expired : deadline passes (S)
  quoted --> expired : deadline passes (S)
  open --> withdrawn : buyer withdraws (U)
```
Quote: `sent → accepted | declined | not_chosen | expired | withdrawn`. Expired or withdrawn quotes can't be accepted or paid.

## 13. Group order (BR-GRP)

```mermaid
stateDiagram-v2
  [*] --> awaiting_farmer : organiser creates
  awaiting_farmer --> open : farmer approves price and point
  open --> funded : paid shares reach target, ≥ 4 members (S)
  open --> cancelled : deadline, target not met (S) → full refunds
  funded --> sourcing : farmer prepares
  sourcing --> fulfilment : ready / delivery assigned
  fulfilment --> completed : every member collected or delivered
  funded --> cancelled : farmer can't supply (A) → full refunds
```
Member: `joined → paid → collected`, or `paid → refunded`, or `joined → dropped`.

## 14. Delivery request and job (BR-TRN, D54)

```mermaid
stateDiagram-v2
  [*] --> requested : buyer asks for quotes (weight kg > 0)
  requested --> quoted : first bid
  quoted --> assigned : buyer accepts and pays transport
  requested --> expired : no bids by needed-by
  assigned --> pickup : driver at pickup
  pickup --> in_transit : seller enters driver job code
  in_transit --> delivered : buyer's code entered / support override (A)
  in_transit --> failed : failed delivery
  assigned --> requested : driver unavailable → reopened
```
Assignment is rejected for unapproved transporters (U12) or when the load is over the vehicle's payload (BR-TRN-03, drivers only); a request too heavy for one driver stays open for others (BR-TRN-08). Past `deliver_by` the job shows **Running late** with a new estimate (BR-TRN-07).

## 15. Dispute (F21)

`open → awaiting_response → under_review → decided → closed`. Decision: `no_refund | partial_refund | full_refund`. Only within 48 h of handover.

## 16. Review (BR-REV)

`pending → published`, `published → hidden → published`. Redaction keeps the status and fills `redacted_body`. Appeal: `logged → triage → investigating → decided`.

## 17. Jobs (F13)

Job: `draft → open → closed | expired`, any → `moderation_hold`. Application: `draft → submitted → reviewed → shortlisted | rejected | hired`. One per job per applicant (BR-JOB-04).

## 18. Market (F15)

`submitted → under_review → verified | needs_updating | inactive`; `needs_updating → under_review`.

## 19. Waiting list entry (F24, BR-PRM-03)

`waiting → notified → ordered`, or `waiting → left`, `waiting → cancelled` (product removed). Never reserves stock.

## 20. Payout account change (BR-PAY-16)

`pending_hold → active` after 48 h; `pending_hold → frozen` on "This wasn't me"; `frozen → active | cancelled` after a support check.

## 21. Account and deletion (BR-ACC-12, 13)

User: `active → restricted | suspended → active`, `active → deactivated` (deletion request) `→ active` (cancelled within 30 days) or `→ anonymised` (after 30 days, no hold).
