# OgaFarm — Business Rules

Part of the [PRD](prd-summary.md). These rules are **binding**: code and tests must enforce them on the server. Each rule has an ID so tests and specs can reference it. Rules marked *(proposed)* follow the PRD §11 decisions and await client sign-off.

---

## BR-ACC — Accounts and roles

| ID | Rule |
|---|---|
| BR-ACC-01 | One account per verified email. Sign-up creates the account with **exactly one role**. The account can hold more roles later. |
| BR-ACC-02 | A user adds a role later from the role menu (**Add another role**). Each added role must meet its own activation requirements (roles-and-permissions §1): a buyer role is active at once; a transporter or consultant role needs its own verification; a paid role needs its own plan and verification. Adding a role never charges, changes or extends another role's plan. |
| BR-ACC-03 | Only one role is active in the app at a time. Switching role changes the dashboard, navigation and actions, without signing out. The app reopens in the last role used. |
| BR-ACC-04 | Permissions are checked against the **active role** on the server. Data stays with the role that created it (an order placed as a buyer belongs to the buyer role; a listing to the farmer role). |
| BR-ACC-05 | Notifications are tagged with the role they belong to. The role menu shows an unread count per role, so nothing is missed while using another role. |
| BR-ACC-06 | The identity check (ID, name match) is done once per account and reused by every role. Role-specific checks (farm, vehicle, business, credentials) still apply to each role. |
| BR-ACC-07 | A user can pause or remove a role from account settings. At least one role must remain. A removed farmer or supplier role hides its storefront and listings; nothing is deleted, and re-adding the role restores them. |
| BR-ACC-08 | Admin staff accounts are separate and cannot hold marketplace roles. |
| BR-ACC-09 | Users sign in with email and password. Passwords: at least 8 characters with letters and numbers, stored only as a secure hash. After repeated wrong passwords, sign-in pauses briefly. *Keep me signed in* keeps a session on that device until the user signs out. Admin staff also need their authenticator code (2-step). |
| BR-ACC-10 | Forgot password: a 6-digit code is emailed; the user enters it and sets a new password; all other sessions are signed out and the user is told by email. The reply never reveals whether an email is registered. |
| BR-ACC-11 | Users must be **18 or older**. Sign-up needs an age confirmation and acceptance of the Terms and Privacy Policy (unticked by default); the accepted policy versions are recorded. Accounts found to belong to minors are restricted and investigated. |
| BR-ACC-12 | Account deletion: available in app and web settings, on a public deletion page and by email to privacy@farmoga.com. Identity is verified first. The account is **switched off at once**; the user can cancel within **30 calendar days**. After 30 days, personal details are removed or irreversibly anonymised; records the law requires (orders, payments, invoices, 6 years) are kept under an anonymous ID. **No instant or hard delete** exists in the app, the API or the admin console: every deletion is a soft delete first, then the scheduled job, with legal holds and an audit record. Deletion cancels future renewals (no automatic refund). Open orders, disputes, payouts or fraud checks can delay it, and only the data needed for them is kept. The user gets a completion notice listing what was kept, why and for how long. |
| BR-ACC-13 | Restrictions and suspensions: the user is told the reason and can appeal, unless telling them is illegal or would harm an investigation. Immediate restriction is allowed for fraud, user safety, food safety or security incidents. |

## BR-SUB — Subscriptions and entitlements

| ID | Rule |
|---|---|
| BR-SUB-01 | Paid roles are Farmer, Farm Supplier and Farm Owner / Hiring Client. All other roles are free **for now**; free access is not a permanent right. New fees or price rises need at least 30 days' notice to affected users and are never applied retrospectively. |
| BR-SUB-02 | Introductory plans: Monthly ₦5,000 for 1 calendar month, Half-yearly ₦25,000 for 6, Annual ₦40,000 for 12 (D51). Admin sets prices and plans per account type. The price shown and accepted at checkout governs the term. Before paying, the user sees price, currency, taxes, gateway fee, length, renewal type, how to cancel and refund conditions. |
| BR-SUB-03 | Expiry is calendar-based from the actual entitlement end timestamp (e.g. 3 months from 15 Jan is 15 Apr). Never assume 90/180/365 days. The free trial is the exception: it is counted in days (BR-SUB-12). |
| BR-SUB-04 | The entitlement ends at `paid_until`. Every change to it is written to an entitlement ledger (payment, renewal, refund, admin adjustment with reason). |
| BR-SUB-05 | *(proposed, D4)* An early renewal or plan change starts the new term at the current `paid_until`. After expiry, the new term starts at payment time. No paid day is lost. |
| BR-SUB-06 | States: `pending → active → expiring → expired → renewed`. *(proposed)* "Expiring" starts 14 days before `paid_until`. Renewal reminders go out at least **7 days and 1 day** before `paid_until` (Billing §8). |
| BR-SUB-07 | When a subscription expires, listings, the storefront and jobs are hidden from public view, but **never deleted**. They come back on renewal. The grace period before hiding is set by admin, default 7 days (D18). |
| BR-SUB-08 | Renewal and expired prompts show only for paid roles. |
| BR-SUB-09 | Plan-tier extras: Half-yearly and Annual get weekly reports. Annual also gets monthly summaries and record export. |
| BR-SUB-10 | Automatic renewal (always on for Monthly and free trials, optional on longer plans) only with prior disclosure of amount, frequency and how to cancel, and the user's authorisation. Users can cancel future renewals at any time; paid access continues to `paid_until`. Failed payments: notify the user and retry only within the authorisation. |
| BR-SUB-11 | Refund requests within **7 calendar days** of a successful subscription payment are assessed for eligibility and approval; later requests don't qualify for discretionary refunds unless the law or the contract requires one. Exceptions at any time: duplicate payment, unauthorised or incorrect charge, payment collected without the subscription being activated. Cancelling stops future renewals but doesn't refund the current period. Otherwise, subscription refunds only for duplicate, unauthorised or wrong-amount payments, payment without activation, a material service failure, or where the law requires. Cancelling alone gives no refund. Acknowledge within 2 business days, decide within 10, start an approved refund within 5 business days, back to the original method. |
| BR-SUB-12 | Free trial (D52): once per account, on the plans and account types set by admin, default **60 days** on Monthly only. Admin sets the length in days (1 to 365); a trial already started keeps its end date. Needs a saved card and the user's authorisation of the first payment date and amount. Reminders 7 days and 1 day before. If cancelled before the end, nothing is charged and access stays to the trial end date. |
| BR-SUB-13 | A price change is stored with a start date. It applies to new subscriptions from that date and to renewals only after at least 30 days' notice. It never changes a paid period or a trial's agreed first payment without that notice. Old and new prices are written to the audit log. |

## BR-PAY — Payments

| ID | Rule |
|---|---|
| BR-PAY-01 | Never activate a membership, confirm an order or mark anything paid from a client-side success screen. |
| BR-PAY-02 | Activation and confirmation come only from a gateway webhook that has its signature verified and its amount, currency, plan/order and owner checked. |
| BR-PAY-03 | Every provider event ID is unique in the database, so replays are ignored (idempotent processing). |
| BR-PAY-04 | A refund or chargeback reverses the related entitlement or order state. |
| BR-PAY-05 | Daily reconciliation between gateway records and the internal ledger, with mismatches flagged to `admin.finance`. |
| BR-PAY-06 | No payment secrets in clients, the repository or documents. |
| BR-PAY-07 | Group members each pay their own share. The platform never asks one member to collect money for others. |
| BR-PAY-08 | *(D26)* Marketplace payments (products, transport, group shares) go only through the gateway's marketplace split and settlement. OgaFarm never holds marketplace money in its own bank account and never presents itself as an escrow or payment provider. Subscription revenue is recorded separately. Marketplace payments stay switched off until the legal and regulatory check is done (Q18). |
| BR-PAY-09 | *(D27)* A seller sees an order as ready to prepare only after verified payment. A payout becomes eligible when pickup or delivery is verified with the buyer's code **and 48 hours pass with no dispute**. Not confirming never holds a payout forever: an admin can confirm from evidence (proof of delivery, photos, messages). Transporter payouts follow the same rule for the delivery. |
| BR-PAY-10 | *(D29)* Before any payment, show: seller or service provider, price, delivery (separate line), gateway fee, taxes, total, payment recipient, and cancellation and refund terms. The buyer pays the gateway fee on products and transport; the subscriber pays it on subscriptions. No commission (D15). |
| BR-PAY-11 | Sellers and transporters see, before their first sale: payout eligibility, required verification, settlement currency, payout frequency, deductions (fees), chargeback duties and dispute holds. Each order shows the expected net payout and its payout status. |
| BR-PAY-12 | A payout may be held only during a documented dispute, fraud investigation or regulatory review, only for the amount concerned and only as long as needed. |
| BR-PAY-13 | *(D28)* First release: 100% upfront payment for every buyer type. No deposits, pay later or pay on delivery. |
| BR-PAY-14 | *(D32)* Refunds are approved by an admin (`admin.finance`), full or partial, back to the original payment method, started within 5 business days of approval. Every refund has a status the buyer can follow and an audit record. Payment screenshots are never proof of payment. |
| BR-PAY-15 | Records identify subscription revenue, order amounts, fees, refunds and settlements, and are kept 6 years after the financial year. Payments made outside OgaFarm get no payment protection or dispute help, and the app says so. |
| BR-PAY-16 | Payout account changes: the account must be in the seller's verified name (gateway name lookup must match the verified ID or business name). A change needs the password and a 6-digit code sent to the account email (never SMS). Payouts pause for **48 hours** after a change. The user gets an email and in-app alert with **This wasn't me**, which freezes the change and all payouts until support checks. At most one change every 30 days. Admin reviews the first payout to a new account if the change came within 30 days of sign-up or while a payout or dispute is open. Every change is audited (old and new account masked). |

> **Removed from scope:** the BR-REF rules (Invite & Share, referrals, Membership Rewards) are not included in the current scope. See PRD §14 (future scope).

## BR-LST — Listings, storefronts and inventory

| ID | Rule |
|---|---|
| BR-LST-01 | Each storefront has one unique public slug. Slug conflicts are rejected with suggestions. |
| BR-LST-02 | Five configurable storefront category tabs per seller, with unlimited listings. Renaming a tab remaps its listings, and nothing is deleted. |
| BR-LST-03 | The "Verified" badge shows only when the owner's verification is approved. A nice-looking profile is not verification. |
| BR-LST-04 | Every availability or stock change records who made it and when. Listings show "last confirmed". Forecast stock is labelled as a forecast. |
| BR-LST-05 | *(proposed)* Stock older than 7 days unconfirmed is flagged as stale to the seller and the admin queue, and ranks lower in matching. |
| BR-LST-06 | Stock reservation is atomic (a row lock or a conditional update). Overselling is impossible even with concurrent checkouts. |
| BR-LST-07 | Listings under a moderation hold or expired entitlement are not public. Share links show an unavailable state. |
| BR-LST-08 | *(D36)* Every listing states name, category, quantity, unit, price, availability period, condition, storage needs, known defects, and expiry or shelf life where it applies. Regulated products (seeds, fertiliser, crop protection, feed, day-old chicks, animal products) need their NAFDAC or other registration number before listing; suppliers add usage instructions and safety information. |
| BR-LST-09 | Prohibited: contaminated or unsafe food, counterfeit inputs, products banned by law or under recall, unregistered regulated products, illegally traded animals or wildlife, prohibited pesticides and chemicals, stolen goods, unlawfully expired products, and products with undisclosed hazards. The seller confirms this when listing. |
| BR-LST-10 | Every product, listing and storefront can be reported (unsafe, counterfeit, misdescribed, prohibited, other). Admins can suspend a listing at once, notify buyers who bought it, keep the records and work with authorities. |
| BR-LST-11 | Free delivery is a seller option per listing. Otherwise the buyer pays delivery. |

## BR-ORD — Orders, RFQs and quotes

| ID | Rule |
|---|---|
| BR-ORD-01 | Order states: `created → payment_pending → confirmed → preparing → dispatched → delivered | disputed`, plus `cancelled` and `refunded`. Pickup orders use `ready_for_pickup` in place of `dispatched`. Every transition is audited. |
| BR-ORD-02 | A price change during checkout makes the buyer re-confirm. Insufficient quantity blocks checkout. |
| BR-ORD-03 | Unpaid reservations expire after a configurable time and release the stock. |
| BR-ORD-04 | An enquiry or RFQ is not an order. A supplier or farmer quote becomes an order only when the buyer accepts it **and pays in full**. An order exists only after the buyer accepts a quote or checks out. |
| BR-ORD-05 | RFQ states: `draft → open → quoted → accepted → ordered → closed`. Quotes have an expiry. Expired or withdrawn quotes cannot be accepted. |
| BR-ORD-06 | Only eligible sellers (active, verified, matching category) can respond to an RFQ. |
| BR-ORD-07 | Transport is always a separate line item and is never set by the farmer. |
| BR-ORD-08 | Orders in inspection or dispute never auto-close. A problem must be reported within **48 hours** of verified pickup or delivery; after that, with no dispute, the order completes and becomes eligible for payout (BR-PAY-09). |
| BR-ORD-09 | International transport is paid only after the logistics provider confirms the shipment is eligible and gives the freight quote. |
| BR-ORD-10 | *(Client reply 7, 10 Dec 2026)* **Free cancellation for 30 minutes** after successful payment. Sellers start preparing only after this window. After it, cancellation requests are reviewed. Problems are reported within 48 hours of delivery or pickup; approved refunds start within 5 business days, back to the way the buyer paid. |

## BR-GRP — Group buying

| ID | Rule |
|---|---|
| BR-GRP-01 | Group size: minimum 4 members, conceptual maximum 1,000,000. |
| BR-GRP-02 | The farmer sets the unit price and approves the pickup or collection point. |
| BR-GRP-03 | States: `open → funded → sourcing → fulfilment → completed | cancelled`. A group advances only when its funding and minimum-size rules are met. |
| BR-GRP-04 | Missed deadline or target not reached → cancel and give every member a **full refund** (D32, gateway fee: Q15). Oversubscription is capped at the farmer's available quantity. |
| BR-GRP-05 | Each member's allocation, payment and refund is recorded separately. There is one source of truth for the group status. |

## BR-RSC — Rescue produce

| ID | Rule |
|---|---|
| BR-RSC-01 | Condition disclosure and the seller's food-safety confirmation are mandatory. Unsafe produce is prohibited. |
| BR-RSC-02 | Fixed price with no quoting. The buyer acknowledges the condition and **pays immediately**: no reservation without payment beyond the short checkout timer. With delivery, the produce is paid first and the transport quote is paid separately. |
| BR-RSC-03 | The listing expires automatically at its sell-by date. Atomic reservation applies. |

## BR-TRN — Transport

| ID | Rule |
|---|---|
| BR-TRN-01 | Only approved transporters can bid or be assigned. The backend rejects anything else with a clear next step (U12). |
| BR-TRN-02 | Verification needs (1) a driver's licence or National ID and (2) a utility bill, with the registered name matching the ID. Motor vehicles also need a plate number. A **company** needs its CAC certificate and number, and the contact person's ID, instead of the utility bill and vehicle. |
| BR-TRN-03 | Assignment is blocked when the cargo exceeds the declared payload or bag capacity. Not applied to a company (no single vehicle). |
| BR-TRN-04 | Driver contact is shared with the ordering party only after assignment, using a number the driver agreed to share. |
| BR-TRN-05 | States: `requested → quoted → assigned → pickup → in_transit → delivered`. Proof of delivery (receiver confirmation plus quantity and condition) is required for `delivered`. |
| BR-TRN-06 | The transporter **cannot mark an order delivered without the buyer's unique PIN or OTP** (one per order, never reused). The buyer checks every item before giving it. If the code can't be given, the transporter asks OgaFarm support instead. Pickup handover works the same way: the farmer or supplier enters the **driver's job code** and checks the driver's name and plate before handing goods to a transporter. In a group order **every member has their own code**; the farmer (pickup) or the transporter (one drop-off point) works through a list of member names and shares and enters each code. A member may send someone with their code. Farmers and drivers never see codes in advance. |
| BR-TRN-07 | Pickup and delivery times are recorded automatically when the pickup and delivery codes are entered. When the delivery-by time passes, the order shows **Running late** with a new estimate, updated automatically, and the driver is asked for a reason. |
| BR-TRN-08 | A request that is too heavy for a driver's vehicle stays open for other drivers straight away. |
| BR-TRN-09 | Transporter registration is free today. OgaFarm may introduce fees later, with at least **30 days' written notice** by email and in the app. |
| BR-TRN-10 | A delivery request needs an estimated load weight in kg above 0. It is compared with the vehicle's declared payload (BR-TRN-03). The driver checks the load at pickup. |
| BR-TRN-11 | A company transporter follows the same rules as a driver: approved before quoting, the buyer's delivery code to complete, and payout after that. Each new request is also emailed to the company's request address, without the receiver's name, phone, email or exact address. Those are shared only after its quote is accepted. |
| BR-TRN-12 | Receiver email, parcel contents, declared value and special instructions are optional on a delivery request. The declared value is information for the transporter's price. OgaFarm does not insure goods. |

## BR-JOB — Jobs and consultants

| ID | Rule |
|---|---|
| BR-JOB-01 | Anyone can browse jobs. Applying needs a free Job Seeker account. |
| BR-JOB-02 | Posting jobs and receiving worker matches needs an active, verified paid subscription (farmer, supplier or farm owner). |
| BR-JOB-03 | Worker profiles are private. Employers see anonymous matches. Contact is released only after the applicant approves. |
| BR-JOB-04 | One application per job per applicant. Expired jobs reject applications. |
| BR-JOB-05 | No registration fees may ever be charged to applicants. Show the safety notice. |
| BR-JOB-06 | Consultants appear publicly only after credential verification. Credentials are never published. |

## BR-REV — Reviews

| ID | Rule |
|---|---|
| BR-REV-01 | Only participants in a `delivered` order may review, once per order per target. |
| BR-REV-02 | Farmer/product and transporter/delivery ratings are separate. Farmers can review buyers. |
| BR-REV-03 | Reviews are moderated before publishing. A review is never removed only for being negative. Admins can only **hide** a review or **redact** part of it, never edit its words or delete it, and only for a recorded reason: abusive, false, private information, discriminatory or no genuine transaction. The author is told and the action is audited. |
| BR-REV-04 | An appeal never deletes a review automatically. Removal from public view happens only after an authorised decision. A restricted audit record is kept. |
| BR-REV-05 | Show the average together with the review count, and flag small samples. |

## BR-MKT — Markets

| ID | Rule |
|---|---|
| BR-MKT-01 | New or edited market entries are pending until reviewed. Duplicates are checked. |
| BR-MKT-02 | A contact phone is published only with the contact person's recorded consent. |
| BR-MKT-03 | A market listing never implies a confirmed buyer. |

## BR-PRM — Promotions, waitlist and partners

| ID | Rule |
|---|---|
| BR-PRM-01 | Promotion discount 0–90%. The promo price is calculated server-side from the original price. Shown only between its start and end dates while published. |
| BR-PRM-02 | Promotion notifications go only to customers with marketing consent and to opted-in accounts. |
| BR-PRM-03 | Joining a waiting list never reserves stock and is not an order. When the farmer says stock is ready, everyone on the list is notified and stock goes to whoever orders and pays first. |
| BR-PRM-04 | (P2) Partner discount 5–85%. A partner is visible only when verified, paid, approved and within its offer dates. |
| BR-PRM-05 | (P2) Promo codes are single-use, short-lived and linked to the member's phone (hash + last 4 digits). Redemption checks the code, the phone, partner status and expiry. |

## BR-NOT — Notifications, consent and privacy

| ID | Rule |
|---|---|
| BR-NOT-01 | In-app by default. SMS, WhatsApp and email marketing need explicit opt-in and easy opt-out. Transactional messages are kept separate from marketing and never used to get around consent. Marketing consent is never a condition of using the service. Every marketing message names the sender and has an unsubscribe; unsubscribes apply within 10 business days (CASL). Sellers may not use customer data from OgaFarm for their own marketing. |
| BR-NOT-02 | Record consent: who, what, when, channel, source, the exact wording shown, the policy version and every withdrawal. |
| BR-NOT-03 | Personal data is processed in line with the NDPA 2023, NDPC GAID 2025 and PIPEDA, with a documented lawful basis. Collect only what is needed. Never sell personal data. Retention follows BR-RET. |
| BR-NOT-04 | AI answers are disclosed as AI, grounded in authorised records, and never perform actions without user confirmation. |
| BR-NOT-05 | Private documents (KYC) live in a private encrypted bucket, never on a public URL or web folder; noindex is not protection. Only authorised admins with MFA open them, through short-lived signed links, and every view is logged. |
| BR-NOT-10 | Every endpoint is rate limited at the edge (Cloudflare) and on the server, per IP **and** per account: sign-in failures per account across all devices, password reset per email and per IP, registration and email codes per IP. Every form input is validated and sanitised on the server, output is escaped, and CSP and CSRF protection are on. |
| BR-NOT-06 | Codes are sent by email only (6 digits, short expiry, limited attempts): once at sign-up to confirm the email address, and for password reset. They are not used at every sign-in. SMS is never used for verification. |
| BR-NOT-07 | Non-essential cookies and tracking (functional, analytics, marketing) run only after consent. Web Cookie Settings and app Privacy Settings let users change it at any time. |
| BR-NOT-08 | Privacy requests (access, correction, deletion, withdrawal, objection, restriction, portability, human review of automated decisions) are acknowledged within 5 business days and answered within 30 calendar days. |
| BR-NOT-09 | AI and chat: warn users not to share card details or passwords; answers are informational, not professional advice; users can report a bad answer; customer data is not used to train outside models without a lawful basis. |

## BR-RET — Data retention (client Data Retention and Account Deletion Policy)

| Data | Kept for |
|---|---|
| Active account | While the account is active |
| Closed account profile | Deleted or anonymised within 30 days of a verified deletion request |
| Raw ID documents | Deleted within 90 days after verification is complete |
| Verification results | As long as needed to show status and meet obligations |
| Financial and accounting records | 6 years after the financial year |
| Chatbot conversations | 12 months after the last message |
| Security logs | 12 months |
| Backups | Rolling 90 days, encrypted, stored **off the production server** (different provider or region); deleted data restored from a backup is deleted again |
| Marketing suppression list | As long as needed to stop unwanted messages |

Data under a legal hold is kept until the hold ends, with restricted access.

## BR-SHR — Sharing and deep links

| ID | Rule |
|---|---|
| BR-SHR-01 | Share links use canonical HTTPS farmoga.com URLs with Open Graph previews. |
| BR-SHR-02 | Opening a link never forces installation. The destination survives signup and login. |
| BR-SHR-03 | Removed or expired content shows an informative unavailable page with alternatives, never the generic homepage while the content still exists. |
| BR-SHR-04 | No personal data appears in crawlable metadata. |
| BR-SHR-05 | Storefront and product sharing is available to every active seller. |
