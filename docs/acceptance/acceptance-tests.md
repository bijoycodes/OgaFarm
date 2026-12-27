# OgaFarm — Acceptance Tests

The client's acceptance tests from the PDF (§11 UAT U01–U14, v58 R01–R12, v59 §A10 AT01–AT10) that are **in the current scope**, with the steps we will run. Referral and reward tests are out of scope (PRD §14). Each increment's demo must pass the tests listed for it in the [roadmap](../product/roadmap.md); all of them must pass on staging before launch (PRD §13 Phase 3).

Results go in the **Result** column with the date, the environment and a link to the evidence (screen recording, test run). Nothing has been run yet: the apps are not built.

## 1. In scope

| ID | Scenario (client's wording, shortened) | Steps | Expected | Increment | Result |
|---|---|---|---|---|---|
| U01 | Farmer buys a 6-month plan and shares the farm link on WhatsApp | Farmer signs up, is verified, pays Half-yearly (Flutterwave test), publishes the storefront, taps Share › WhatsApp. Open the link on a phone with no app | Correct farm opens in the browser without installing; prices and stock visible | I1 | |
| U02 | Supplier shares a product on social media | Supplier shares one catalogue item; open the link signed out | That exact approved item opens; preview (title, image, price) correct; no sign-up wall to view | I3 | |
| U10 | Group leader shares a group order link | Organiser shares `/group/{id}`; visitor opens it, signs in, joins | Correct group and deadline; join works after sign-in | I4 | |
| U11 | Buyer submits an RFQ and compares quotes | Business buyer posts an RFQ; one eligible and one ineligible (unverified or no plan) seller try to quote; buyer compares and accepts | Only eligible sellers can quote; buyer selects one and an order is created after payment | I3 | |
| U12 | Unverified transporter tries to be assigned | Pending transporter bids; admin tries to assign them | Backend rejects (403) with a clear next step ("finish verification") | I2 | |
| U13 | Rescue item bought while stock changes | Two buyers check out the last rescue units at the same time (scripted parallel requests) | Only one succeeds; the other gets "not enough stock"; stock never goes below zero | I4 | |
| U14 | Expired or removed product shared externally | Share a product, then remove it (or let the plan expire); open the old link | Informative unavailable page with alternatives; no broken navigation, not the homepage | I1 | |
| R01 | Farmer shares farm link on WhatsApp | As U01 on a real Android and iPhone | Correct farm opens without installing the app | I1 | |
| R02 | Supplier shares an input item | As U02 | Correct product, social preview and current availability | I3 | |
| R10 | Anonymous user opens an expired shared product | As U14, signed out | Clear unavailable state; no broken route | I1 | |
| R11 | Group buyer shares an invitation | As U10 | Correct group and deadline shown | I4 | |
| R12 | Member opens a share link and signs in | Open a product link signed out, sign in (and sign up) from there | Lands back on the original product | I1 | |
| AT01 | WhatsApp storefront link loads the right farm and stock on a mobile browser without install | As R01; check stock matches the database | Correct farm and stock | I1 | |
| AT05 | Simultaneous callbacks and worker retries can't oversell stock (referral part out of scope) | Send the same Flutterwave webhook 5 times in parallel; run two checkouts for the last unit at once; kill and retry a worker mid-job | One payment applied; one order confirmed; stock correct; no duplicate payout | I1 | |
| AT08 | Group payment, refund and transport assignment are auditable and access-controlled | Run a group to `cancelled` (refunds) and a delivery assignment; try each action with the wrong role | Every change has an audit event with actor and before/after; wrong roles get 403 | I4 | |
| AT09 | Expired shared product link shows an informative unavailable state | As U14 | Unavailable page, working navigation | I1 | |
| AT10 | Restore from backup and deploy migrations in staging | Follow [deployment-and-recovery.md §4](../runbooks/deployment-and-recovery.md#4-restore-procedure-at10), then deploy the latest migrations | Restored data passes checks; migrations apply cleanly | I6 | |

## 2. Our own critical checks

Not in the client's list, but they guard the business rules most likely to cause money or trust problems. Run them with the matching increment.

| ID | Check | Rule | Increment |
|---|---|---|---|
| OGF-01 | A success screen without a verified webhook never activates a plan or confirms an order | BR-PAY-01, 02 | I1 |
| OGF-02 | Free trial: card saved, nothing charged; first charge taken on the trial end date (60 days by default, Monthly only); cancelling before then charges nothing; a second trial on the same account is refused | BR-SUB-12 | I1 |
| OGF-03 | A new plan price applies to renewals only after 30 days' notice; a paid period never changes | BR-SUB-13 | I1 |
| OGF-04 | Order cancelled within 30 minutes is refunded in full; after 30 minutes it becomes a request | BR-ORD-10 | I1 |
| OGF-05 | Seller can't start preparing before payment is verified and the 30 minutes pass | BR-PAY-09 | I1 |
| OGF-06 | Delivery can't be completed without the buyer's code (or a recorded support override) | BR-TRN-06 | I2 |
| OGF-07 | Payout becomes eligible only 48 h after handover with no dispute; a dispute holds only that order's amount | BR-PAY-09, 12 | I2 |
| OGF-08 | Bid rejected when the load weight is over the vehicle's payload; the request stays open for others | BR-TRN-03, 08, 10 | I2 |
| OGF-08a | A company signs up without a vehicle, is approved on its CAC certificate and contact ID, gets a request by email with no receiver contact details, quotes, and can't complete the delivery without the buyer's code | BR-TRN-02, 06, 11 | I2 |
| OGF-09 | Payout account change: password + email code, 48-hour hold, "This wasn't me" freezes payouts, one change per 30 days | BR-PAY-16 | I2 |
| OGF-10 | Group misses its target → every paid member gets a full refund | BR-GRP-04 | I4 |
| OGF-11 | Waiting list never reserves stock; "Tell them it is ready" notifies everyone on the list | BR-PRM-03 | I1+ |
| OGF-12 | Account deletion: switched off at once, can be cancelled for 30 days, then anonymised; money records kept | BR-ACC-12 | I6 |
| OGF-13 | ID documents open only through a short signed link for `admin.verification`; every view logged; deleted after 90 days | BR-NOT-05, BR-RET | I1 |
| OGF-14 | Admin can hide or redact a review with a reason, never edit or delete it | BR-REV-03 | I2 |
| OGF-15 | Picking a language on Welcome or in settings changes the app text at once and is remembered after a restart; a line with no translation shows in English; product names and messages are unchanged | F28, D57 | P1 |

## 3. Out of scope (referrals and rewards, PRD §14)

U03–U09, R03–R09, AT02–AT04, AT06, AT07, and the referral part of AT05. They return only if the client adds Invite & Share back.
