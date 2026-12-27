# OgaFarm — Product Requirements Document (PRD)

| Field | Value |
|---|---|
| Product | OgaFarm — agricultural marketplace, logistics and growth platform |
| Domain | farmoga.com |
| Client | Chatpliance Inc. (Canada), owner and operator of OgaFarm |
| Delivery | Forazi Tech |
| PRD version | 1.0 (draft) |
| Date | 2026-11-23 |
| Status | Draft. Scope, priorities and the decisions in §11 need written client sign-off |

**Companion documents**
- [roles-and-permissions.md](roles-and-permissions.md): every role, how it is activated, and what it may do
- [business-rules.md](business-rules.md): binding rules (subscriptions, payments, orders, privacy)
- [glossary.md](glossary.md): terms used across the product
- [roadmap.md](roadmap.md): agile increments, stories and the delivery order
- [design/prototype](../../design/prototype/README.md): clickable UI prototype, one folder per release version (V1 MVP built)
- [recommendations.md](recommendations.md): our proposed improvements for the client. Not part of the scope until the client approves them
- Screens: the app and admin prototypes and the Figma export (`design/figma-export`)
- Technical design (planned, Phase 2): [architecture overview](../architecture/overview.md), [database schema](../architecture/database-schema.md), [state machines](../architecture/state-machines.md), [sequence diagrams](../architecture/sequences.md), [API](../architecture/api.md), [environment variables](../runbooks/env-variables.md), [deployment and recovery](../runbooks/deployment-and-recovery.md), [acceptance tests](../acceptance/acceptance-tests.md)

**Sources, in order of precedence**
1. Signed contract and approved scope exhibits. These control commercial obligations.
2. `docs/reference/OgaFarm_Application_Flow_Design_and_Visual_Architecture-Updated_v60 (1).pdf`: v57 flow design, v58 Invite & Share addendum (**not in current scope**, see §14), v59/v60 architecture.
3. Client payment requirements (`docs/reference/client/replay1.md`, 1 Dec 2026) and the client's policies (`docs/reference/policy/`: Terms, Privacy, Billing, Marketplace payments, Data retention and deletion, Product safety, Marketing consent, Cookies, Acceptable use). The product must do what these policies promise users. Decisions D26–D37 record them.
4. `docs/reference/html/` HTML prototype (v44–v57 era). It is **a visual guide only**: incomplete, browser-local and not secure. It shows what options could look like. It is not a specification. Where it conflicts with the PDF, the PDF wins unless §11 says otherwise.

---

## 1. Product overview

OgaFarm is one integrated platform that connects Nigerian farmers and farm-input suppliers with buyers, transporters, workers and specialists. Public pages work in any browser without installing the app. Signed-in users get a dashboard for their role on the web and on Android/iOS.

**Problem.** Farmers sell through middlemen with little price visibility. Buyers struggle to find reliable, stock-confirmed supply. Delivery is hard to arrange and hard to track. Trust (identity, stock, quality, payment) is low on every side.

**Vision.** *"Your farm. Your market."* Farmers list once and reach every buyer type directly. Businesses source with confidence. Delivery is priced separately and visible end to end. Shareable storefronts and products help the network grow.

**Design principles**
- Mobile-first and low-bandwidth: large tap targets, compressed images, progressive disclosure, fast loads, offline-tolerant.
- Trust before transaction: separate *verified identity* from *confirmed availability*, and never label anything "verified" unless it truly is.
- The server decides: payments, entitlements, verification and stock are enforced by the backend, never by the client.
- Shareable by default: storefronts, products, groups and jobs all have public HTTPS links with rich previews.
- Honest states: every screen has loading, empty, error, offline, expired and moderation-hold states.

## 2. Goals and success metrics

| Goal | Metric (measured after launch) |
|---|---|
| Grow paid supply | Number of active paid farmer and supplier subscriptions, and the renewal rate |
| Convert demand into orders | RFQ or enquiry → paid order conversion |
| Reliable fulfilment | On-time delivery rate against the agreed window, and disputes per completed order |
| Repeat business | Share of buyers who return for a second order |
| Reach | Visits to public storefront and product pages from shared links |
| Trust | Share of listings with stock confirmed in the last 7 days, and verified-profile ratio |

**Non-goals for v1:** guaranteeing sales, and automated AI decisions on money or verification.

## 3. Users

| Persona | Pays? | Core job |
|---|---|---|
| Farmer / Agrofarmer | Paid | List produce and livestock, sell direct, manage orders, share their storefront |
| Farm Supplier | Paid | Sell inputs (seed, fertiliser, feed, chicks, equipment, crop protection, packaging) |
| Farm Owner / Hiring Client | Paid | Hire farm workers (comes from the prototype; see §11 D7) |
| Business Buyer | Free | Wholesalers, restaurants, hotels, processors, retailers and institutions sourcing in volume, including recurring supply |
| Individual Buyer | Free | Households buying direct |
| Group Buyer | Free | Organise or join pooled purchases with shared pickup or delivery |
| Diaspora Buyer | Free | Buy for recipients in Nigeria |
| Transporter | Free (verified) | Offer capacity, quote, deliver, and provide proof of delivery |
| Job Seeker | Free | Find farm work and keep their profile private |
| Consultant | Free (verified) | Offer agronomy, veterinary, soil, business and post-harvest expertise |
| Benefits Partner | Paid membership fee | Offer discounts to members (P2) |
| Platform Admin | Internal | Verification, moderation, payments, disputes, audit |

Full matrix: [roles-and-permissions.md](roles-and-permissions.md).

## 4. Platforms and channels

| Surface | Tech (approved by the team) | Purpose |
|---|---|---|
| Public web, farmoga.com | Next.js (SSR) | Landing, browsing, storefront/product/group/job pages, SEO and Open Graph previews. Works without installing anything |
| Signed-in web app | Next.js | Role dashboards in the browser |
| Mobile app | React Native (Expo), Android and iOS | Role dashboards, native share sheet, push notifications, deep links |
| Admin console | Next.js (separate app) | Operations, with MFA and strict RBAC |
| Backend API | Laravel + MySQL 8+ + object storage + queue workers | All business logic, webhooks and scheduled jobs |

> The PDF proposes Flutter for mobile. The team chose React Native (Expo). Per PDF §A9 the stack needs written engineering approval from the client (see §11 D1).

**Languages:** English (default), French, Yorùbá, Igbo, Hausa and Chinese (D57). Each one goes live once a native speaker has checked its translation.
**Currency:** NGN (₦). USD appears only in the export calculator (P2).
**Time zone:** WAT (Africa/Lagos) for display and scheduling. Store timestamps in UTC.

## 5. Scope and release priorities

Priorities are **proposed**. P0 is the contracted scope from the PDF (S01–S13 and admin). Invite & Share, referrals and Membership Rewards (S14–S16) are **not included**; see §14. P1 and P2 come from the prototype and must be confirmed against the US$4,500 three-phase quote before they are built (Q1).

- **P0**: must ship for launch (contracted scope).
- **P1**: high value. Build after P0 if it is in scope, or as a change request.
- **P2**: later or optional.

| ID | Feature | Priority | Screens / refs |
|---|---|---|---|
| F01 | Public site, landing and role selection | P0 | S01 |
| F02 | Accounts, authentication and multi-role | P0 | §4 of PDF |
| F03 | Verification (identity, business, transporter, consultant) | P0 | Admin |
| F04 | Subscriptions, billing and entitlements | P0 | S02 |
| F05 | Farmer storefront and product listings | P0 | S02, S03, S04 |
| F06 | Supplier storefront and catalogue | P0 | S05 |
| F07 | Marketplace browse, search and filters | P0 | S06 |
| F08 | Buy Now checkout, orders and inventory reservation | P0 | S06 |
| F09 | RFQ, quotes, business demand and matching alerts | P0 | S07 |
| F10 | Group buying | P0 | S08 |
| F11 | Rescue and imperfect produce | P0 | S09 |
| F12 | Transport: transporter onboarding, quotes, assignment, tracking, proof of delivery | P0 | S10 |
| F13 | Farm jobs and private worker matching | P0 | S11 |
| F14 | Consultants directory and applications | P0 | S11 |
| F15 | Local market directory and contributions | P0 | S12 |
| F16 | Notifications, messaging and consent | P0 | S13 |
| F17 | ~~Invite & Share, referrals and Membership Rewards~~ | **Not in scope** | Future scope (§14) |
| F18 | Public share links, deep links and OG previews | P0 | PDF §7 |
| F19 | Admin console | P0 | Admin |
| F20 | Verified reviews and review appeals | P0 | Prototype |
| F21 | Delivery inspection and disputes | P0 | PDF §8 |
| F22 | AI assistants (Ask OgaFarm, plus a per-farmer assistant) | P1 | S13 |
| F23 | Farm promotions | P1 | Prototype |
| F24 | Product waiting list | P1 | Prototype (client reply 8) |
| F25 | Farm calendar and operating schedule | P1 | Prototype |
| F26 | Farmer records and PDF report | P1 | Prototype |
| F27 | Reports and scheduled weekly/monthly summaries | P1 | Prototype |
| F28 | Multilingual UI | P1 | Prototype |
| F29 | Offline-tolerant mobile and web | P1 | Prototype |
| F30 | User feedback channel | P1 | Prototype |
| F31 | Benefits partner programme and promo codes | P2 | Prototype + partner previews |
| F32 | Export price and weight calculator | P2 | Prototype |
| F33 | Farmer economics: cost-per-unit calculator | P2 | Prototype |
| F34 | Collective farm-input purchasing (farmer groups) | P2 | Prototype |
| F35 | Listing import from CSV/Excel/PDF | P2 | Prototype |
| F36 | Automation and AI insights | P2 | Prototype |
| F37 | Delivery-partner integration (named partner) | P2 | Prototype |
| F38 | Activity analytics (e.g. busy hours) | P2 | Prototype |
| F39 | International shipping and import advisory | Goods Advisory: Phase 1, prototype (links only). Rest of the hub: proposed (change request) | Client replies, 1 and 9 Dec 2026 |
| F40 | Team members for paid sellers | Proposed (change request) | Client reply, 2 Dec 2026 |

---

## 6. Feature requirements

Each feature lists its requirements (**R**) and acceptance references. Binding rules live in [business-rules.md](business-rules.md) (BR-xx).

### F01 Public site, landing and role selection (P0)
- R1 Hero, value proposition, role cards, subscription pricing, browse-produce entry, trust signals, footer and support.
- R2 Role cards: Farmer, Business Buyer, Group Buyer (free), Farm Supplier, Farm Owner / Hiring Client, Transporter. Jobs entry: "I need a job" (free) and "I need workers" (paid).
- R3 Public navigation: Home, Browse Produce, Suppliers, Jobs, Markets, Pricing, Partners, Sign in / Register.
- R4 Anonymous visitors can browse approved public content. Transactions and applications need sign-in.
- R5 Campaign source (UTM) is captured on entry for analytics.
- R6 States: loading skeleton, network failure, no content, mobile menu.

### F02 Accounts, authentication and multi-role (P0)
- R1 Register with email (required) and phone number (required, contact only: never used to sign in or reset a password). The phone field has a country picker: Nigeria (+234) is the default, and international numbers are allowed (for example diaspora buyers and recipients); numbers are stored in international format. The user confirms they are **18 or older** and ticks **I accept the Terms and Privacy Policy** (unticked by default, links to both, policy versions recorded). Marketing consent is a separate, optional, unticked box. The user creates a **password** (at least 8 characters, with letters and numbers; strength shown). The email address is confirmed **once** with a 6-digit code sent **by email**. No SMS or phone codes are used anywhere. Record consent (terms, privacy, optional marketing).
- R2 Sign-up creates the account with **one role** (the user picks it). Later the user can **add more roles** (for example a farmer who also buys, or a buyer who becomes a transporter) from the role menu. Each added role meets its own requirements: free roles like buyer start at once; transporter and consultant need verification; paid roles need their own plan and verification (BR-ACC-01, 02, 06).
- R2a **Role menu:** in the signed-in app (account card in the sidebar on desktop, role button in the top bar on mobile) the user sees the active role, switches to any other role they hold, and opens **Add another role**. Switching changes dashboard and navigation without signing out; the app reopens in the last role used; each role shows its own unread count (BR-ACC-03…05).
- R3 Paid roles go to plan selection before activation (F04). Free roles go straight to onboarding.
- R4 A deep link's destination is preserved through signup and login.
- R5 Profile and business details: name, business or farm name, locality, phone, optional logo, cover and bio.
- R6 Sign in with **email and password**, with show/hide and *Keep me signed in* on the user's device. No code is asked at sign-in: the email code is used only once at sign-up (to confirm the address) and for **Forgot password** (code by email, then a new password; other sessions are signed out). Passwords are stored hashed; repeated wrong passwords trigger a short pause; rate limits on registration, sign-in and reset codes; bot protection on sign-up (BR-ACC-09, 10).
- R7 **Privacy and account controls** (Privacy policy §11, Deletion policy §4–9, Cookie policy §3): legal pages (Terms, Privacy, Billing, Marketplace payments, Product safety, Acceptable use, Cookies); privacy settings for non-essential tracking; requests to download a copy of my data or correct it; **delete my account** from app and web settings, a public deletion page, or by email to privacy@farmoga.com. Deletion verifies identity, warns about open orders, disputes and payouts, and cancels future renewals (no automatic refund). The account is **switched off at once** and the user can cancel within **30 days**. After 30 days, personal details are removed or anonymised; orders, payments and invoices are kept for 6 years under an anonymous ID. Deletion never destroys every record at once, and nobody, including admins, can delete instantly. A completion notice lists anything kept by law and why (BR-ACC-11…13, BR-RET).
- R8 Restricted or suspended accounts see the reason and can **appeal**, unless telling them would harm an investigation or break the law (Terms §17, Acceptable use §9).

### F03 Verification (P0)
- R1 Each role has its own verification checklist (see roles doc). Verification status shows on profiles only when it is real.
- R2 Transporter: one identity document (driver's licence or National ID) plus a utility bill. The registered name must match the ID. A plate number is required for motor vehicles. Vehicle type and capacity are also required.
- R3 Supplier: business details, categories supplied, and optional proof (registration, batch, hatchery records). Regulated inputs need extra checks.
- R4 Consultant: qualification, issuing institution, year, licence or membership number and regulator (e.g. VCN, COREN), plus a certificate upload. Credentials are never published.
- R5 Documents go to private encrypted storage, readable only by authorised reviewers through signed URLs. Raw ID documents are deleted within 90 days after verification; the result is kept (BR-RET). ID documents are never shown publicly.
- R7 A **Verified** badge explains what was checked, and that it is not a guarantee of product quality, finances or future conduct (Terms §11).
- R6 Admin queue: approve, reject with reason, or request more information. Every decision is audited.

### F04 Subscriptions, billing and entitlements (P0)
- R1 Introductory prices: Monthly ₦5,000 / 1 month, Half-yearly ₦25,000 / 6 months, Annual ₦40,000 / 12 months (D51, replaces Billing policy §3). Admin sets, **per account type**: whether a paid plan is needed, which plans are sold, their prices and the free trial. Supplier and Farm Owner plans start with the same prices. Changes show without a new app release.
- R1b **Free trial** (D52): by default 60 days on the Monthly plan only, once per account. Admin sets the length in days. A card is added at the start, nothing is taken that day, and the first payment is taken automatically when the trial ends unless the user cancels before then. The first payment date and amount are shown before starting.
- R1c **Price changes** never affect a period already paid. Subscribers are told at least 30 days before a new price applies to their renewal, and the Subscription screen shows the new price.
- R1a Before payment, show: price, billing currency, taxes, the gateway fee (paid by the subscriber, D29), plan length, renewal type, how to cancel, and refund conditions (Billing §5).
- R2 Plan benefits as shown in the prototype. Monthly: five custom storefront categories, unlimited listings, buyer discovery and enquiries, quotes, orders and delivery tracking, private worker-matching alerts. Half-yearly adds automatic weekly reports, history and renewal reminders. Annual adds weekly and monthly summaries and exportable records.
- R3 Checkout through the payment gateway. Activation **only** after a verified, signed, idempotent webhook (BR-PAY).
- R4 Entitlement ledger keyed on `paid_until`. Expiry is calendar-based.
- R5 Expiring and expired prompts for paid roles only. Listings are never silently deleted when membership lapses; they are hidden from public view until renewal (BR-SUB).
- R6 Renewal reminders at least **7 days and 1 day** before the end date. Payment history and receipts.
- R7 Automatic renewal (if offered, Q13) only with clear disclosure and authorisation. Users can **cancel future renewals** in settings; access continues to the end of the paid period. Cancelling alone gives no refund (Billing §8, §11, §12).
- R8 Failed payment: notify, retry only within the authorisation, restrict paid features after the grace period (D18, Billing §10).
- R9 Refund requests made within **7 calendar days** of a successful subscription payment are assessed for eligibility and approval; later requests don't qualify for discretionary refunds unless the law or the contract requires one. Exceptions at any time: duplicate payment, unauthorised or incorrect charge, payment collected without the subscription being activated. Cancelling stops future renewals but does not refund the current period. Otherwise, subscription refunds only for the cases in Billing §12 (duplicate, unauthorised, wrong amount, not activated, service failure, required by law). Acknowledge within 2 business days, decide within 10, start the refund within 5 business days of approval, back to the original payment method.

### F05 Farmer storefront and product listings (P0)
- R1 Public storefront `/farm/{slug}`: cover, name, verified badge (only when verified), locality, bio, operating hours, up to **five configurable category tabs**, product cards, review summary, share controls.
- R2 Business-type templates for the five categories (poultry, crops, livestock, fish, mixed). Renaming a tab remaps its products. Listings are unlimited.
- R3 Product listing: photos, product category (taxonomy in glossary), storefront category, section, quantity and unit (kg, metric tonne, 50/100 kg bag, paint bucket, Derica, Mudu, crate, tray, dozen, basket, sack, carton, pack, bottle, litre, gallon, jerrycan, bird, goat, ram, animal, whole, bunch, piece; see glossary), unit price, pickup location, availability status and dates, delivery options (including **free delivery** offered by the farmer, D31), product condition, storage needs, known defects, expiry or shelf life where it applies, and registration details where the law requires them (Product safety §4). Rescue items also carry a condition label. The seller confirms nothing on the prohibited list is offered (BR-LST-09).
- R3a Buyers can **report a product or listing** (unsafe, counterfeit, misdescribed, prohibited). Reports go to moderation; admins can suspend listings and notify affected buyers (Product safety §10–11).
- R4 Availability states: Available now, Expected soon, Recurring supply, Seasonal, Reserved, Sold out, Temporarily unavailable. Each change stores who confirmed it and when ("last confirmed").
- R5 Dashboard quick actions: Add product, View orders, **Share my storefront** (copy link, WhatsApp, more options), Respond to RFQs, Renewal.
- R6 Summary cards: active listings, orders, RFQs, pending transport, subscription expiry. Alerts.
- R7 States: slug conflict, unpublished, out of stock, expired entitlement, moderation hold, image upload failure, price change during checkout.

### F06 Supplier storefront and catalogue (P0)
- R1 Public `/supplier/{slug}`: logo, banner, about, categories supplied, catalogue, verification status, share.
- R2 Input categories: Seeds and seedlings, Fertiliser, Crop protection, Feed and livestock supplies, Day-old chicks, Equipment and tools, Packaging.
- R3 Listing fields: product, brand/spec, pack size, price, quantity and unit (bag, kg, metric tonne, litre, gallon, jerrycan, bottle, carton, box, pack, tray, dozen, bundle, unit, whole), minimum order, location, availability (Available now, Low stock, Expected on date, Seasonal, Out of stock), next date, batch/expiry/vaccination/hatchery notes. Regulated inputs (seeds, fertiliser, crop protection, feed, day-old chicks) need a **NAFDAC or other registration number** and expiry date before listing, plus usage instructions and safety information (Product safety §2, §8).
- R4 Enquiry → quote: supplier confirms quantity, final price, stock (confirmed, partial, expected later, unavailable), delivery terms and quality notes. **An enquiry is not an order.** The buyer sees the quote (supplier, item, quantity, final price, stock, delivery terms, expiry and the full breakdown, F08 R1) and can **Accept and pay**, decline or message. Payment is full upfront (D28). An accepted and paid quote becomes an order; the supplier prepares it only after payment is verified. Unanswered or expired quotes can't be paid.
- R5 Dashboard: Add farm input, Quotes, Share my storefront, Share product on each item.

### F07 Marketplace browse, search and filters (P0)
- R1 Search across produce, livestock and inputs. Filters: **state** (all 36 states and the FCT, Abuja), then town or area, category, price, quantity, availability. Farmers, suppliers and buyers can be found in every state; every profile and listing stores its state.
- R2 Category taxonomy: four sections and their sub-categories (see glossary).
- R3 Product cards: price per unit, quantity available, location, "last confirmed", Request quote, Buy Now (where enabled), Contact, Farmer profile.
- R4 Saved items and a saved sourcing requirement (product, quantity, unit, location) that feeds matching (F09).

### F08 Buy Now checkout, orders and inventory (P0)
- R1 Cart or Buy Now → delivery destination or pickup → breakdown → pay. The breakdown shows (Marketplace policy §7): the seller, product subtotal, delivery as its own line (or "Free delivery"), the gateway fee (paid by the buyer, D29), taxes, total, who receives the payment, and cancellation and refund terms.
- R2 Atomic stock reservation at checkout prevents overselling (U13). Reservations expire if payment does not complete.
- R3 Order state machine: `created → payment_pending → confirmed → preparing → dispatched → delivered | disputed` (BR-ORD).
- R4 **Full payment upfront** for every buyer type in the first release (D28). No deposits or pay-on-delivery.
- R4a The seller sees **verified payment confirmation** before preparing or dispatching (D27).
- R4b Payout: once pickup or delivery is verified with the buyer's code, the buyer has **48 hours** to report a problem. With no dispute, the order becomes eligible for payout automatically. Buyers can't hold payouts by not confirming; admins can step in (D27, BR-PAY-09, BR-ORD-08).
- R4c Sellers and transporters see their **expected net payout** per order (amount, fees, status: paid → delivered → 48 h window → eligible → paid out, or on hold for a dispute), their payout account, and the settlement terms (Marketplace §8).
- R4e **Payout account changes** (BR-PAY-16): the account must be in the seller's verified name (the gateway's name lookup must match); a change needs the password and a code sent to the account email (never SMS, D13); payouts pause for 48 hours after a change; an email and in-app alert offers "This wasn't me", which freezes the change and payouts; at most one change every 30 days; admin reviews the first payout to a new account when the change comes soon after sign-up or while a payout or dispute is open. Every screen statement about this must be something the system really does.
- R4d Refunds: approved by an admin, full or partial, back to the original payment method, started within 5 business days of approval, with refund tracking for the buyer and an audit trail (D32).
- R5 Order detail: lines, status timeline, assigned driver contact (after assignment), delivery evidence, dispute action, review action after delivery.
- R6 Diaspora buyer: recipient name, phone and address. Delivery confirmation can be done by the recipient.

### F09 RFQ, quotes, business demand and matching (P0)
- R1 RFQ form: product and specification or grade, unit, quantity, destination, deadline, delivery speed (same day, 24 h, 72 h, 1 week, flexible), delivery method (road, refrigerated, air cargo; international shipments are paid only after the logistics provider confirms eligibility and the freight quote, D31), frequency (one-time, daily, weekly, monthly, seasonal), priority.
- R2 Business profile type: wholesaler, market trader, restaurant/caterer, hotel, processor, bakery, retailer, school/institution, hospital, other. A business email is **optional**. If it is left empty, the account email is used. The "verified business email" mark shows only when one has been verified.
- R3 Matching engine (rule-based): product match, location or distance, quantity, availability window and stock-confirmation freshness. Alerts are deduplicated. Urgent requests go to the top three matches first, and the search widens if there is no response.
- R4 Farmer or supplier response: stock status, quantity, price, earliest date, conditions, and an attestation that availability was checked.
- R5 Buyer compares quotes on price, availability, ETA and transport, then selects, approves and creates an order (U11).
- R6 Farmer alert preferences: on/off and quiet hours.
- R7 RFQ states: `draft → open → quoted → accepted → ordered → closed`, plus expired and withdrawn quotes and partial fulfilment.

### F10 Group buying (P0)
- R1 The organiser creates a group: item, farmer, quantity per member, target quantity, number of buyers (**min 4**, conceptual max 1,000,000), unit price set by the farmer, join deadline, collection arrangement (farm pickup, farmer-approved collection point, group delivery with a transporter quote), destination, date.
- R2 Shareable `/group/{id}`. Invitees join after signing in. **Each member pays their own share.** No member collects money for others.
- R3 The farmer must approve the pickup point. Transport is quoted separately. **Each member gets their own pickup code.** At collection the farmer sees a list of member names, shares and status, and enters each member's code before handing over their share. For a group delivered to one drop-off point, the transporter gets the same list and enters each member's code. A member who can't come can send someone with their code. Farmers and drivers never see the codes in advance (BR-TRN-06).
- R4 States: `open → funded → sourcing → fulfilment → completed | cancelled`. Handle underfunded, oversubscribed and member dropout. If the group misses its target by the deadline, every member gets a **full refund** (D32).

### F11 Rescue and imperfect produce (P0)
- R1 Listing types: perishable / sell soon, bruised or visually marked, irregular size or shape. Mandatory condition disclosure, rescue price and usual price, sell-by date, handling notes.
- R2 The seller must confirm the food is safe. Unsafe, contaminated or spoiled food may not be sold as "imperfect" (Product safety §6).
- R3 Fixed-price checkout without quoting. **Pay immediately** because the produce is perishable: there is no hold without payment beyond a short checkout timer. The buyer acknowledges the condition, quantity and collection terms. Farm pickup, or delivery: the produce is paid first, and the transporter quote follows and is paid separately (the farmer never sets transport prices). If no transporter accepts in time, see Q24.
- R4 Atomic stock reservation. Urgent pickup window. Expiry when the sell-by date passes.

### F12 Transport and order tracking (P0)
- R1 Transporter onboarding: name exactly as on ID, display name, phone, vehicle type (motorcycle, keke, pickup, van, small, medium or large truck, refrigerated, air cargo, other), plate, operating location, service areas, max payload, capacity in 50/100 kg bags, an optional free-text note of **items they won't carry** (shown on their profile and with their quotes), bio, photo, private documents (F03).
- R1a **Company option** (D56): the sign-up starts with a choice, *Individual driver* or *Company*. It is the same Transporter role, review, quote, delivery code and payout. A company gives: company name, CAC number, contact person, phone, email for delivery requests, base, where it delivers (Nigeria only, international only, or both), logo (optional), CAC certificate and the contact person's ID. It has no vehicle, plate or max load. New requests reach it in the app and by email.
- R2 Public transporter profile after approval. **Unverified transporters cannot be assigned** (U12).
- R2a **Load details** (D54): the buyer gives an estimated weight in kg (required) and the packages (optional) when asking for delivery quotes or posting a buying request. Air cargo also asks for the size of each package. Checkout delivery and air cargo requests also take the **receiver email, what is in the parcel, the declared value and special instructions** (all optional; contents and value are filled in from the order in checkout). Transporters see the contents, weight, declared value and instructions before quoting; the receiver's email is shared only after a quote is accepted. The weight feeds the capacity guard (R4).
- R3 Flow: request transport quote → transporters bid → buyer accepts → assignment (driver name and phone shared with the ordering party) → pickup verified → in transit → delivered.
- R4 Capacity guard: block an assignment when payload or bag capacity is exceeded. It does not apply to a company, which has no single vehicle.
- R5 Delivery evidence: pickup confirmation (the farmer or supplier enters the driver's **job code** and checks the driver's name and plate before handing over), quantity or weight, condition, photos, and the receiver's **unique PIN or OTP** shown in the buyer's app. The transporter **cannot mark an order delivered without the PIN or OTP**. The buyer (individual, group or business) checks every item before giving the code. If the buyer can't give the code, the transporter asks OgaFarm support from the job screen; the delivery stays incomplete until support verifies it. This protects buyers from a driver leaving with their goods.
- R5a Transport is paid by the buyer through the gateway, with the gateway fee on top (D29). The transporter's payout follows verified completion (D27).
- R6 States: `requested → quoted → assigned → pickup → in_transit → delivered`, plus driver unavailable, missed pickup, failed delivery and missing proof.
- R7 The order shows a status timeline with manual or event updates.

### F13 Farm jobs and private worker matching (P0)
- R1 Anyone can browse open jobs without an account. Applying needs a free Job Seeker account.
- R2 Posting jobs and receiving worker alerts needs a verified, active paid subscription (farmer, supplier or farm owner).
- R3 Job post: business, location, title, skill, employment type, number of workers, pay and pay period, start date, deadline, details. Shareable `/jobs/{id}`.
- R4 Worker availability profile: preferred name, location, work type, skill, available from, expected pay, travel radius, notes. **Private.** Employers see anonymous skill-and-area matches only. Contact details are released only when the applicant approves.
- R5 Application states: `draft → submitted → reviewed → shortlisted | rejected | hired`. Reject duplicate applications and expired roles.
- R6 Safety notice: never pay a fee to get a job.

### F14 Consultants (P0)
- R1 Specialities: crop agronomy and plant health, livestock and animal nutrition, veterinary, soil/irrigation/water, farm business and economics, post-harvest/storage/export, extension and training.
- R2 A private application with credentials (F03 R4). Only verified consultants appear in the public directory. Pending applications are never searchable.
- R3 Directory search by speciality and location. Fees and availability are confirmed between the parties.
- R4 Warning: do not rely on unverified advisers for veterinary diagnosis or other regulated work.

### F15 Local market directory (P0)
- R1 Anyone signed in may suggest a market: name, community/town, address or landmark, type (produce/wholesale, retail/community, livestock, collection centre, processing/storage, farm-input), market days, products, contact person, public phone (only with that person's consent), directions, and how they know it.
- R2 Submissions stay **pending** until moderated. States: Submitted, Under review, Verified, Needs updating, Inactive. Duplicates are checked.
- R3 "Report inaccurate entry". Opt-in alerts for new or verified markets in a chosen area.
- R4 A market listing is not a confirmed buyer or a guarantee of sales.

### F16 Notifications, messaging and consent (P0)
- R1 In-app inbox grouped by orders, quotes, jobs and renewals. Mark as read. Preferences.
- R2 Channels: in-app (default), push (mobile), email, SMS and WhatsApp. External channels need provider integration and opt-in. Transactional messages are kept separate from marketing.
- R3 Messaging between transaction parties (buyer ↔ farmer/supplier, buyer ↔ transporter), with history kept.
- R4 Notifications never imply a sale or payment before it is validated.
- R5 Marketing (Marketing policy, CASL): sent only with recorded consent (user, channel, date, source, wording shown, withdrawals). Every message names the sender and has an unsubscribe. Unsubscribes are applied within 10 business days. Operational messages (security, renewals, payments, orders, deliveries) never carry marketing.

### F18 Public share links and deep links (P0)
- R1 Routes: `/farm/{slug}`, `/supplier/{slug}`, `/product/{id}`, `/group/{id}`, `/jobs/{id}`.
- R2 Server-rendered with canonical HTTPS URLs, Open Graph title, image and description, and a WhatsApp prefilled message.
- R3 Mobile: universal links and app links open the app when installed and the web page otherwise. Installation is never forced.
- R4 Unavailable or removed content shows an informative page with alternatives. Never redirect to the generic homepage while the content still exists (U14, R10).
- R5 No personal data in crawlable metadata.

### F19 Admin console (P0)
- R1 Modules: Operations dashboard, Verification queue, Moderation (listings, reviews, markets, jobs), Payments and reconciliation, Subscriptions, Disputes, Markets, Feedback, Partners (P2), Audit logs, Users and roles.
- R2 Separate admin accounts with MFA, sub-roles (see roles doc), least privilege, and every action audited.
- R3 Stock-confirmation queue: stale availability and forecast vs confirmed stock.

### F20 Verified reviews and appeals (P0)
- R1 Only parties to a **delivered** order can review. One review per order per target.
- R2 Separate ratings for the farmer/product and for the transporter/delivery. Farmers can review business buyers.
- R3 1–5 rating plus criteria (quality, quantity accuracy, communication, punctuality, payment conduct) and optional text.
- R4 Moderation before publishing. Averages show with the number of reviews, and small samples are flagged. Admins can only **hide** a review or **redact** part of it, never edit or delete it. Each action needs a reason (abusive, false, private information, discriminatory, no genuine transaction), notifies the author and is logged. Honest negative reviews stay visible.
- R5 Appeal: the profile owner requests an investigation (abusive, false, private info, discriminatory, no genuine transaction, competitor manipulation). A review is not removed just for being negative. Steps: logged → triage → investigate → decision → profile updated. A restricted audit record is kept.

### F21 Delivery inspection and disputes (P0)
- R1 Receive and inspect: agreed vs received quantity, condition (matches, minor difference, damaged, wrong product), receiver confirmation, notes and photos.
- R2 Dispute types: quantity shortfall, quality mismatch, damage or spoilage, late, wrong product, payment discrepancy, failed delivery.
- R3 A case holds the history, evidence and both parties' responses. An admin decides: no refund, partial refund or full refund. Refunds are reconciled. A dispute must be raised within **48 hours** of verified delivery or pickup; while it is open, the payout for that order is held (only that amount, only as long as needed, Marketplace §9).

### F22 AI assistants (P1)
- R1 **Ask OgaFarm**: platform help, marketplace discovery, order steps, records and support.
- R2 **Ask this farmer**: answers grounded only in that farmer's public profile (products, listed price, location, stated availability). Before chatting, the buyer shares their name and phone with consent, and the farmer sees these as customer contacts.
- R3 Grounded in live records. Role-scoped data access. Any action (quote, order, payment) needs user confirmation and backend validation. AI disclosure. Escalation to a human.
- R4 Conversation history is stored per account on the server for 12 months after the last message, with user controls to clear memory.
- R5 The chat warns users not to share card details, passwords or unneeded personal data. Answers are informational, not professional advice. Users can report an inaccurate or harmful answer. Customer data is not used to train outside models (Privacy §8, Terms §14).

### F23 Farm promotions (P1)
- R1 The farmer creates a campaign: title, message, discount 0–90%, product, original price (the promo price is calculated), start and end dates, optional banner, publish toggle.
- R2 Optionally notify previous customers who gave marketing consent, and opted-in OgaFarm accounts.
- R3 Shown on the public storefront only while the campaign is active and within its dates.

### F24 Product waitlist (P1)
- R1 A buyer joins the waitlist for a product (quantity, unit, date, location, preferences, consent). This does not reserve stock.
- R2 The farmer manages it: Confirm availability → Converted to order or Cancelled. The buyer is notified.
- R3 As designed (D53): offered on products that are sold out, seasonal or expected soon. The farmer sees the list in joining order with quantity, date, buyer type and area (no name or phone) and taps "Tell them it is ready". Buyers then order and pay as usual.

### F25 Farm calendar and operating schedule (P1)
- R1 Operating days and hours, buyer access (by appointment, walk-in, call first, delivery only), seasonal closures.
- R2 Calendar entries: product, section, type (expected harvest, available now, recurring, seasonal, growing, unavailable), dates, estimated quantity, confidence (forecast vs confirmed).

### F26 Farmer records and PDF report (P1)
- R1 Ledger: date, type (sale, expense, production, inventory adjustment, payment received, amount owed), category, quantity, description, income, expense.
- R2 Platform orders are added to records automatically. Totals and net recorded result. PDF export (marked "not audited accounts").

### F27 Reports and scheduled summaries (P1)
- R1 Dashboard metrics from real events only. Show "not enough data" below the minimum sample size.
- R2 Weekly report (Half-yearly and Annual plans) and monthly summary (Annual plan): sales, expenses, orders, enquiries, stock changes, upcoming harvests and actions. User picks the day, time and channel. Status is tracked as generated, sent or failed.

### F28 Multilingual UI (P1)
- R1 English (default), French, Yorùbá, Igbo, Hausa and Chinese (Simplified) (D57). One language picker, opened from Welcome and from Account and settings. Remember the choice.
- R2 All UI strings go through i18n, one file per language. A line that is not translated yet shows in English.
- R3 What users write (product names, descriptions, messages) stays as typed. Legal pages stay in English until the client sends approved translations. The admin console is English only.
- R4 Forazi Tech writes the first translation. A native speaker checks it before that language goes live.
- As designed: the picker works in the app prototype, with Welcome, Sign in, and Account and settings translated as a sample. The other screens are in English.

### F29 Offline-tolerant (P1)
- R1 Mobile caches the last viewed dashboards and listings. Forms are queued while offline and synced on reconnect, with clear "pending sync" status.
- R2 Money, stock reservation and verification actions need a connection. They are never queued offline.

### F30 Feedback channel (P1)
- R1 Category, priority, problem, suggestion and optional contact with consent.
- R2 Admin workflow: New → Under review → Planned → In development → Completed / Not planned. Contributor is notified where they consented.

### F31–F38 (P2, summarised)
- **F31 Benefits partners:** businesses apply (company, contacts, private CAC number, category, state, benefit title, discount 5–85%, dates, conditions, logo). They pay a negotiated membership fee, not an advertising fee. Their logo appears only after verification, payment and an active offer. Eligible paid members claim a single-use promo code linked to their phone (stored as a hash plus the last 4 digits) with a short expiry. Partners redeem through an authenticated partner portal by checking the code and phone. Admin manages approvals, membership terms and the redemption ledger.
- **F32 Export calculator:** kg ↔ lb, NGN ↔ USD with a live indicative or manual rate, additional costs, copyable buyer estimate. Freight, customs and insurance are quoted separately.
- **F33 Cost calculator:** cost per unit (e.g. egg crate) from feed, labour, vet, utilities, packaging and losses.
- **F34 Collective input purchasing:** farmers pool input demand and request supplier volume quotes. Each farmer commits only after seeing their own allocation and price.
- **F35 Listing import:** fill listing fields from CSV, Excel or PDF, with the user reviewing before saving.
- **F36 Automation and AI insights:** demand patterns, shortage signals, sales explanations and seasonal planning, grounded in records and showing confidence.
- **F37 Delivery partner:** integrate a named logistics partner as a selectable carrier (the prototype names one; Q9).
- **F38 Activity analytics:** e.g. farmer busy hours from aggregated real events.

### F40 Team members for paid sellers (proposed, change request — Q26)
From the client's reply of 2 Dec 2026. Separate from "Add another role", which is for the same person.
- R1 The owner of a paid account (farmer, supplier, farm owner) invites staff by email. Each staff member has **their own login and password**; the owner's password is never shared.
- R2 The owner chooses what each staff member can do: manage orders and handovers, reply to customers, update stock and listings.
- R3 Staff can never see payouts or bank details, change or pay for the plan, add staff, or delete the account.
- R4 The owner can remove a staff member at any time; their sessions end at once. Every action is logged under the staff member's name.
- R5 Possible seat limit per plan (to be agreed).

### F39 International shipping and import advisory (Goods Advisory in Phase 1; rest proposed — Q19)
From the client's replies of 1 and 9 Dec 2026. The **Goods Advisory & Regulatory Compliance** screen (R2–R4, R6) is in Phase 1 as **external links to official sources**, with no automatic compliance check (D49). The rest of the hub (R1, R5) is not in the current scope until the client confirms it (Q1).
- R1 **Transport & Logistics hub:** Domestic delivery, International delivery, Import and export advisory, Request a freight quote, Logistics partners, Shipment documents, Shipping payments, Track my shipment (with estimated arrival days), Shipment history. Pickup, port and warehouse locations.
- R2 **Check before you ship:** origin Nigeria; destination Canada, United Kingdom or United States. Purpose: personal use, or commercial sale and distribution. Product picker (multi-select): dried fish, frozen soup, dry snail, pomo, crayfish, tinko meat, herbs, vegetables, beef or goat meat, dry products, seasoning cubes, other (list the items).
- R3 Country guidance shows only short neutral notes and **links to the official pages** (clean links, no tracking parameters):
  - Canada (CFIA): https://inspection.canada.ca/en/importing-food-plants-animals and https://inspection.canada.ca/en/food-safety-consumers/bring-food-personal-use
  - United Kingdom (GOV.UK): https://www.gov.uk/bringing-food-into-great-britain (Northern Ireland has separate rules)
  - United States (FDA): https://www.fda.gov/food/food-imports-exports/importing-food-products-united-states
- R4 The user ticks "I understand this preliminary information is not customs clearance or import authorisation", then continues to **Shipment review**. Every shipment gets a product-specific review by the logistics partner before acceptance. Footer: "OgaFarm provides preliminary guidance only. Final shipment acceptance is subject to applicable regulations and logistics partner review."
- R5 Payment only after eligibility and the freight quote are confirmed (D31, BR-ORD-09). Documents and tracking come from the logistics partner (F37).
- R6 **Nigeria export rules** (always shown, whatever the destination): Nigerian Trade Information Portal https://tip.nsw.gov.ng/trading-with-nigeria/export-procedure · NAQS https://naqs.gov.ng/faq/ · Nigeria Customs Service https://customs.gov.ng/ · NAFDAC https://nafdac.gov.ng/our-services/categories-of-exports/ · NEPC https://nepc.gov.ng/get-started/export-documents-procedures/. The screen tells users to check **both** the Nigerian export rules and the destination's import rules, and to confirm the requirements with the logistics provider before shipping.
- R7 **Where it appears:** the buying request when air cargo or international transport is chosen, the international shipment card on the request, and Account › Goods advisory (all roles). Then "Request a freight quote". Staff can update the links in Admin › Settings › Rules (the government sites may move).
- R9 **Links checked 9 Dec 2026:** all 10 open the right official pages. The GOV.UK guide covers food for **your own use** only, and the FDA page covers **commercial** imports only, so the screen tells users to confirm the other case with the logistics provider. The Trade Portal says commercial exports need exporter registration and certificates; the screen points there rather than copying the steps.
- R8 **No product classification.** The app does not label items as permitted, restricted or prohibited (the idea in the client's 9 Dec mock-up), because OgaFarm would then be giving a regulatory decision. It may be reconsidered later only with a qualified customs or legal review.
- Note: the official pages are mostly about **personal** imports (Canada, UK) or **commercial** imports (US), and none of them name items like pomo, crayfish, seasoning cubes or frozen soup. OgaFarm must not tell users an item is allowed; it links to the authority and leaves the decision to the partner and the authorities.

---

## 7. Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | Public pages: LCP < 2.5 s on a mid-range Android over 3G. Images compressed and responsive (WebP/AVIF). API p95 < 500 ms for reads |
| Availability | Target 99.5% monthly for the API and public web |
| Security | HTTPS everywhere. Server-side RBAC and object-level authorisation on every endpoint. Admin MFA. Passwords hashed (modern adaptive hash), rate limits and short lockout on sign-in, and rate limits on email codes. No secrets in clients or the repo. OWASP ASVS L2 as the baseline. **Edge:** Cloudflare in front (DNS proxy, WAF managed rules, DDoS protection, bot management, Turnstile on sign-up, password reset and public forms); the origin accepts traffic only from Cloudflare. **Rate limits** at the edge and on the server, **per IP and per account**: sign-in failures counted per account across all devices; password reset per email and per IP; registration and email codes per IP. Nigerian mobile networks share IPs, so per-account limits and the bot check carry most of the load. **Input:** server-side validation on every field; output escaped by default; any rich text cleaned against an allowlist; Content-Security-Policy and other security headers; CSRF protection; parameterised queries. **KYC:** ID documents in a private encrypted bucket, never on a public URL (noindex is not protection), opened only by authorised admins with MFA through short-lived signed links, every view logged, deleted 90 days after verification. **No instant deletion:** data is soft-deleted first, with the 30-day window, legal holds and audit (BR-ACC-12). The client's HTML prototype is not reused |
| Payments | Signed webhooks, replay protection, idempotency keys, unique provider event IDs, daily reconciliation |
| Concurrency | Atomic stock reservation. Unique constraints on payment events. Locked group-funding updates |
| Privacy | Compliance with the NDPA 2023, the NDPC General Application and Implementation Directive 2025, Canada's PIPEDA, and CASL for marketing (Privacy policy §2). Lawful basis documented per purpose. Consent records. Data minimisation. No sale of personal data. Private documents in encrypted storage with signed URLs. No full card numbers or CVV stored. International transfers (Canada, providers) only with safeguards, and disclosed. Privacy requests acknowledged within 5 business days and answered within 30 days. Retention schedule in BR-RET. Users must be 18+ |
| Cookies and tracking | Essential cookies only until the user consents. Web **Cookie Settings** and app **Privacy Settings** to accept, reject or change non-essential tracking (functional, analytics, marketing). A cookie register lists each tool, provider, purpose and retention (Cookie policy) |
| Money handling | OgaFarm never holds marketplace money in its own account and is not an escrow or payment provider. Marketplace payments go through the gateway's split or marketplace feature and are switched on only after a legal and regulatory check (Marketplace policy §4–5). Subscription revenue is recorded separately. Records identify subscription revenue, order amounts, fees, refunds and settlements; financial records are kept 6 years |
| Accessibility | WCAG 2.1 AA: contrast, keyboard navigation, screen-reader labels, tap targets of at least 44 px |
| Auditability | Immutable audit events (actor, action, target, time, before/after) for admin actions, money, verification and moderation |
| Observability | Structured logs, error tracking, queue monitoring, alerting |
| Reliability | Daily encrypted backups stored **off the production server**, with a different provider or region, kept on a rolling 90 days (BR-RET), with tested restores before launch (AT10). Staging mirrors production. Migrations through CI |
| Scalability | Group orders designed for large membership (pagination, async allocation). Queue-driven notifications |
| SEO | SSR share pages, sitemap, canonical URLs, structured data for products and organisations |

## 8. Integrations

| Integration | Purpose | Status |
|---|---|---|
| Payment gateway (NGN) | Subscriptions, orders, transport, group shares, refunds, split settlement to sellers and transporters, payout holds | **Flutterwave (D45).** It must support marketplace splits and delayed settlement (24–48 h hold; confirm with Flutterwave before launch). The client named Stripe and Flutterwave. Stripe does not onboard Nigerian businesses or pay out in naira to Nigerian banks; Paystack (owned by Stripe) or Flutterwave do. Recommended: Paystack, with Flutterwave as the alternative |
| SMS | Optional urgent alerts only (never used for verification) | Later, opt-in. Provider to be confirmed (Q4) |
| WhatsApp Business Platform | Opt-in notifications | Phase 3, consent required |
| Email | One-time email confirmation at sign-up, password-reset codes, receipts, transactional email | **Required from I1.** Provider to be confirmed (Q4) |
| Push | Expo push notifications (FCM/APNs) | Mobile |
| Maps / geocoding | Distance matching, market pins | Provider to be confirmed. Text location in v1, geocoding when available |
| Object storage | Media and private documents | S3-compatible |
| AI model provider | F22 / F36 | P1/P2. To be decided |
| FX rate API | F32 | P2 |

## 9. Out of scope (v1)
Automated AI decisions on payments, verification or moderation. App-store submission accounts held by Forazi (the client owns the accounts).

## 10. Prototype vs production
The prototype stores everything in the browser (localStorage, IndexedDB), has no authentication, and simulates payments, verification, notifications and AI. **Do not copy its data handling.** Treat it only as a reference for layout, fields and options. Every "demo" checkpoint in it is a real backend requirement in production.

## 11. Decisions taken (proposed, pending client sign-off)

| ID | Topic | Decision | Basis |
|---|---|---|---|
| D1 | Tech stack | Laravel API, Next.js public web and admin, React Native (Expo) mobile, **MySQL 8+**, monorepo. Local development runs natively on the developer's machine (no Docker): MySQL, Laravel's database queue and cache drivers, a local private disk for uploads, and the log mailer. Staging and production add Redis (queue/cache) and S3-compatible storage | Team decision. Deviates from the PDF's Flutter proposal; the PDF names PostgreSQL only as an example, and MySQL meets every requirement (row locks for stock reservation, unique constraints for payment events, transactions, JSON) |
| D2 | Consultant | **Standalone free role** with credential verification before it is listed publicly | Team decision, 23 Nov 2026 |
| D4 | Renewal | An early renewal or plan change starts the new term at the current `paid_until`; after expiry it starts at payment time. No paid day is lost | Fairness |
| D6 | Paid vs free roles | Paid: Farmer, Farm Supplier, Farm Owner / Hiring Client. Free: all buyer types, Transporter, Job Seeker, Consultant | PDF + prototype |
| D7 | Farm Owner / Hiring Client | Included as a paid role with hiring tools only (no selling). Its plan prices are separate from farmer prices and **set by admin** | Team decision, 23 Nov 2026 (answers Q5) |
| D8 | Marketplace and storefront limits | Five storefront category tabs, unlimited listings | PDF + prototype v52 |
| D9 | Promotion discount range | 0–90% | Prototype |
| D10 | Group size | Minimum 4, conceptual maximum 1,000,000 | PDF + prototype |
| D11 | Transport pricing | Farmers never set transport prices. Transporters quote and buyers accept. Transport is always a separate line | Prototype |
| D12 | Job seeker privacy | Anonymous matching. Contact is released only with the applicant's approval | Prototype |
| D13 | Account verification | Codes are sent by email only, never by SMS. Phone numbers are kept as contact details | Client decision, 23 Nov 2026 |
| D25 | Sign-in | Users sign in with **email and password**. The email code is used once at sign-up to confirm the address, and for password reset, never at every sign-in. Admin staff keep 2-step sign-in | Team decision, 24 Nov 2026 |
| D14 | Plan prices | All plan prices are **editable by admin**. Current introductory prices (D51): Monthly ₦5,000, Half-yearly ₦25,000, Annual ₦40,000, set per account type. Price changes and new fees need 30 days' notice and are never retrospective | Team decision, 23 Nov 2026; prices updated from the client's Billing policy, 1 Dec 2026 |
| D15 | Commission | **No commission** on sales. OgaFarm earns from subscriptions only | Team decision, 23 Nov 2026 (part of Q3) |
| D16 | Draft before pay | Farmers can build their storefront and add products **for free as a draft**. Paying publishes it (recommendation #9 approved) | Team decision, 23 Nov 2026 |
| D17 | Verification before selling | Farmers can sell **only after verification is approved**, not while it is in progress (recommendation #10 not taken) | Team decision, 23 Nov 2026 |
| D18 | Grace period | Days after expiry before a storefront is hidden are **set by admin**, default 7 | Team decision, 23 Nov 2026 (answers Q6) |
| D19 | Launch area | No pilot area. Launch nationwide | Team decision, 23 Nov 2026 |
| D20 | Email sending | Emails are sent from our own server (SMTP), no third-party email service | Team decision, 23 Nov 2026 (part of Q4) |
| D21 | Languages | English only at launch. **Replaced by D57** | Team decision, 23 Nov 2026 (answers Q7) |
| D22 | Currency | Naira (NGN) only, including diaspora buyers | Team decision, 23 Nov 2026 (answers Q12) |
| D23 | Product name | **OgaFarm** is the product name; the website is farmoga.com | Team decision, 23 Nov 2026 |
| D24 | Roles per account | Sign-up creates one role. More roles are added later from the role menu, and the user switches between them in the app (BR-ACC) | Team decision, 24 Nov 2026 |
| D26 | Money flow | Buyers pay through OgaFarm's integrated gateway, using the gateway's marketplace split and settlement. OgaFarm does **not** run escrow or hold marketplace money in its own account. Subscription revenue is accounted for separately. Marketplace payments go live only after a legal and regulatory check (Marketplace policy §4) | Client, 1 Dec 2026 (answers Q3) |
| D27 | Payout release | The seller prepares or dispatches only after verified payment confirmation. A payout becomes eligible after pickup or delivery is verified with the buyer's PIN/OTP and **48 hours** pass with no dispute. Buyers cannot hold payouts indefinitely. Admins can step in. Transporter payouts follow verified completion. Exact release depends on the gateway's settlement features | Client, 1 Dec 2026 |
| D28 | Payment terms | **100% upfront** for individual, group and business buyers in the first release (recommendation #13 approved) | Client, 1 Dec 2026 |
| D29 | Gateway fees | The buyer pays the processing fee on products and on transport. The subscriber pays it on subscriptions. All fees and the expected net payout are shown | Client, 1 Dec 2026 |
| D30 | Commission | Still **no commission** (D15). OgaFarm may add fees later only with 30 days' notice (Terms §6, Billing §4) | Client, 1 Dec 2026 |
| D31 | Delivery payment | The buyer pays delivery unless the seller offers free delivery. Product and delivery are separate lines at checkout. Transport is paid through the gateway. International transport is paid only after the logistics provider confirms eligibility and the freight quote | Client, 1 Dec 2026 |
| D32 | Refunds | Admins approve refunds under the cancellation, refund and dispute policy. Full and partial refunds, back to the original payment method, started within 5 business days of approval (Q14). A group that misses its target by the deadline gives every member a **full** refund. Refund tracking and an admin audit trail | Client, 1 Dec 2026 |
| D33 | Legal entity | **Chatpliance Inc., Canada** owns and operates OgaFarm. Terms are governed by Ontario and Canadian federal law, subject to mandatory Nigerian law | Client policies (answers the entity part of Q11) |
| D34 | Minimum age | Accounts are for people **18 or older** | Terms §4, Privacy §13 |
| D35 | Account deletion and retention | Users can delete their account from app or web settings. Retention follows the client's Data Retention and Account Deletion Policy (BR-RET) | Client policy |
| D36 | Listing safety | Listings carry condition, storage, defects, expiry and required registrations. Prohibited products are banned. Every listing can be reported | Product safety policy |
| D37 | Who pays a subscription | Farmers, agrofarmers, suppliers (and Farm Owners, D7) pay. Business buyers and transporters are free **for now**; free access is not a permanent right | Terms §6, Billing §2 |
| D38 | Policy dates and wording | All policies are Version 1.0, **effective April 2027** (launch). Card wording: card information is processed by independent third-party payment providers; neither OgaFarm nor Chatpliance stores full card details or sees the full card number. Acceptable Use: users report fraud, scams, security incidents and policy violations to support@farmoga.com (was info@chatplianceconsultancy.com, see D46), and are never stopped from reporting crime to the police or regulators | Client, 2 Dec 2026 |
| D39 | Deletion keeps records | A deletion request switches the account off at once, with 30 days to cancel; then personal details are removed or anonymised, while records the law requires are kept. No instant or hard delete anywhere | Client, 2 Dec 2026 |
| D40 | Review moderation | Admins can only hide or redact a review, with a reason, never edit or delete it | Client, 2 Dec 2026 |
| D41 | Security baseline | Cloudflare at the edge, per-IP and per-account rate limits, off-server encrypted backups, input sanitising and XSS protection, private KYC storage (§7) | Client, 2 Dec 2026 |
| D42 | Payout window | **48 hours** (was 24) after verified pickup or delivery with no dispute, to allow for traffic and delays (updates D27) | Client, 2 Dec 2026 |
| D43 | Payout account protection | Password + email code, verified-name match, 48-hour payout pause, "This wasn't me" freeze, one change per 30 days, admin review of risky first payouts (BR-PAY-16). Replaces the earlier "code to your phone, 24-hour pause" wording | Client, 5 Dec 2026 |
| D44 | Payout release engine | The backend releases a payout only when: payment verified, pickup or delivery completed, the buyer's code validated, 48 hours passed, and no open dispute (BR-PAY-09). Admin can release or hold from evidence. **Who holds the money during the 48 hours** must be the gateway (split or delayed settlement), not OgaFarm's own balance, unless the legal check (Q18) approves otherwise | Client, 5 Dec 2026 |
| D45 | Payment gateway | **Flutterwave** (answers Q2). Flutterwave holds marketplace money and releases payouts 24–48 hours after the buyer's code confirms delivery or pickup. OgaFarm never holds the money and is not responsible for holding payouts | Client, 7 Dec 2026 |
| D46 | Contact mailboxes and address | info@farmoga.com (main), support@farmoga.com (help, complaints, fraud reports), privacy@farmoga.com (privacy and deletion), billing@farmoga.com (subscriptions, refunds), marketing@farmoga.com, partnerships@farmoga.com (logistics partners). Address: Chatpliance Inc., 1025 King Street East, Unit 107, Cambridge, Ontario N3H 3P5, Canada. Replaces info@chatplianceconsultancy.com | Client, 7 Dec 2026 |
| D47 | Sign-up contact details | **Email and phone both required** for every role (changed 8 Dec 2026; was phone optional). Sign-in and password reset use **email only**; the phone is for contact and is never used to sign in, reset or receive codes. Email carries account codes and security messages (D13, no SMS codes). Push and in-app notifications are the main channels for order tracking, also when the app is closed | Client and Forazi Tech, 7 Dec 2026; updated 8 Dec 2026 |
| D48 | Shipping companies | A shipping company joins with the **Company option** of the Transporter sign-up (D56, replaces "drivers join one by one"). Managing its own drivers and vehicles inside OgaFarm is still a proposed change request (§15), not designed. Named logistics partners: Swiftport Express and Triple (local and international, see F39) | Client, 7 Dec 2026 |
| D49 | Goods advisory | **Goods Advisory & Regulatory Compliance** is in Phase 1 as links to official Nigerian export sources (Trade Portal, NAQS, Customs, NAFDAC, NEPC) and Canada, UK and US import sources. No automatic check and no permitted/prohibited labels; the logistics provider reviews every shipment (F39 R2–R8) | Client, 9 Dec 2026 |
| D50 | Client review of 9 Dec (reply 7) | **Free cancellation within 30 minutes** of payment, then reviewed (BR-ORD-10). Annual plan **₦80,000** (was ₦95,000); plan price shows "Incl. taxes and gateway fees" with no exact fee figure. Verification takes **3–5 business days**. Transporters: free today, fees only with 30 days' notice (BR-TRN-09). Visible **state picker on Browse**. **Running late** order update and too-heavy requests stay open (BR-TRN-07, 08). Supplier extra documents depend on category. Vehicle types add van, medium truck and air cargo. Farmers can get **new consultant** alerts. **Suppliers can post farm jobs** (BR-JOB-02). New **Help and FAQ** screen with the client's FAQ, support@farmoga.com and the official accounts (Facebook @theogaFarm, Instagram @ogafaam, TikTok @ogafarm0). Not taken up: AI assistant and listing import (scope and budget first) | Client and Forazi Tech, 10 Dec 2026 |
| D51 | Introductory prices | Monthly **₦5,000**, Half-yearly **₦25,000**, Annual **₦40,000**. Quarterly removed. The client intends to keep them for the first 18 months after commercial launch. Admin sets prices **per account type**, without an app release. Paid periods never change; renewals get at least 30 days' notice. Replaces the prices in D14 and D50 | Client, 16 Dec 2026 |
| D52 | Free trial | **60 days free on the Monthly plan only** (was 3 months). The card is added at the start and charged automatically when the trial ends. No trial on Half-yearly or Annual. Admin can change the length in days, the plans and the account types, or turn it off. Once per account (Forazi Tech setup) | Client, 24 Dec 2026 (replaces 17 Dec 2026) |
| D53 | Waiting list | Back in the design at the client's request (example: 1,000 yam tubers for September). Never reserves stock (BR-PRM-03) | Client, 12 Dec 2026 |
| D54 | Weight for delivery quotes | Buyers enter an estimated weight in kg before transporters quote. No DHL or Swift Express connection at launch. The client still owes a document on transporter workflow and cargo quotes | Client meeting, 12 Dec 2026 |
| D55 | WhatsApp contact | +234 810 358 9159, text messages only, shown in Help | Client, 18 Dec 2026 |
| D56 | Logistics companies at launch | A company is a transporter with different sign-up details (F12 R1a), not a new user type. It quotes like a driver, then delivers with its own system. The buyer's delivery code stays required. No connection to a courier's system, and DHL is never named in the product (no agreement with them) | Client meeting, 22 Dec 2026 |
| D57 | Languages | English, French, Yorùbá, Igbo, Hausa and Chinese. One picker on Welcome and in Account and settings; user content, legal pages and the admin console are not translated (F28). Replaces D21 | Client's final list, 27 Dec 2026; approach set by Forazi Tech |

## 12. Open questions for the client

| ID | Question | Why it matters |
|---|---|---|
| Q1 | Which P1/P2 features are inside the US$4,500 three-phase quote? **Deferred (team, 23 Nov 2026).** | Scope and budget |
| Q2 | Which payment gateway(s)? **Answered 7 Dec 2026: Flutterwave (D45).** Client (1 Dec 2026): pending a check of marketplace features; named Stripe and Flutterwave.** Our reply: Stripe can't serve Nigerian sellers; suggest Paystack (Stripe's Nigerian company) or Flutterwave. Settlement in CAD or USD (Billing §7) needs the gateway account in the right entity | F04, F08 |
| Q3 | Marketplace money flow, fees and payment terms. **Answered: D26–D32.** | F08, F10, the legal model |
| Q4 | SMS, WhatsApp and email providers, and who owns the accounts? **Email: own server (D20). Ownership deferred.** | F02, F16 |
| Q5 | Farm Owner / Hiring Client pricing: same plans or different? **Answered: D7.** | F04, F13 |
| Q6 | Grace period length after expiry before listings are hidden? **Answered: D18.** | F04, BR-SUB |
| Q7 | Languages at launch: is French required? **Answered: yes, French is on the list (D57).** | F28 |
| Q8 | Native app-store release commitments for Phase 3 (who owns the developer accounts)? **Deferred (team).** | Phase 3 |
| Q9 | Is the delivery partner named in the prototype under contract, and is integration expected? **Deferred: we will suggest delivery partners to the client later (team, 23 Nov 2026).** | F37 |
| Q10 | Confirm D2, D4, D6 and D7 above **D2 and D7 answered; D4 and D6 stand.** | Binding behaviour |
| Q11 | Legal entity name in contracts, and ownership of product accounts and repositories. **Entity answered: Chatpliance Inc., Canada (D33). Account and repository ownership deferred.** | Handover |
| Q12 | Do diaspora buyers pay in NGN only, or in foreign currency too? **Answered: D22.** | F08, gateway |
| Q13 | Offer automatic subscription renewal in v1, or manual renewal only? **Answered: automatic for the free trial and Monthly plan (D52); the user's choice on longer plans.** | F04 |
| Q14 | Refund timing reads "one to two-five business days". Confirm: refunds start within 5 business days of approval (as in the Billing policy)? | F08, F21 |
| Q15 | Failed group refund: is the gateway fee refunded too, or is the refund minus the fee? | F10 |
| Q16 | The Terms list four account types. Add individual, group and diaspora buyers, Farm Owner, Job Seeker and Consultant? | Terms, F02 |
| Q17 | Policy placeholders: privacy, security and legal emails, registered address, effective dates. Supplier and Farm Owner plan prices | Legal pages, F04 |
| Q18 | Who carries out the legal and regulatory check of the marketplace payment structure, and when? Marketplace payments can't go live before it | Launch gate | Note: a design where OgaFarm keeps the buyer's money in its own Flutterwave balance and later transfers it to the seller counts as holding marketplace funds; confirm with the gateway that it can hold and release the seller's share itself.
| Q19 | Is international shipping (F39) in scope, and which logistics partner does the review, freight quote, documents and tracking? **Partly answered (9 Dec 2026):** the Goods Advisory is in Phase 1 as links only (D49). Still open: the rest of the hub, the logistics partner, and the shipping company account. | F39, F37 |
| Q20 | Languages: we agreed English only at launch (D21). The client now lists Hausa, Yorùbá, Igbo, Chinese and French. Which, and when? **Which: answered, D57. When: each language goes live once its translation is checked; the client has not given a date.** | F28 |
| Q21 | Partner offers and member rewards were removed on 23 Nov 2026. Should they come back? | F31, §14 |
| Q22 | Who approves an international shipment: the logistics partner, OgaFarm admin, or both? | F39 |
| Q23 | Import guidance: show only official links and a disclaimer (recommended), or product-by-product advice? | F39, liability |
| Q24 | Rescue with delivery: if no transporter accepts in time, refund the produce in full, or let the buyer switch to pickup? | F11 |
| Q25 | The client's message names "Chatpliance Consultancy Inc"; the policies say "Chatpliance Inc.". Which exact legal name goes on every page? | Legal pages |
| Q26 | Team members (F40): in scope, and is there a seat limit per plan? | F40 |
| Q27 | Billing policy §12–13 needs the new 7-day refund window so the app and the policy match. Will the client update the policy document? | F04 R9 |
| Q28 | The Billing policy document still has the old prices and no free trial. Can the legal review add the new prices (D51), the free trial and automatic first payment (D52)? | F04, legal pages |

## 13. Milestones

| Phase | Outputs | Approval gate |
|---|---|---|
| Phase 1: UI/UX and landing | Design system. All role flows. S01–S13 designs for mobile and desktop. Public share pages. Responsive landing | Owner approves complete flows and UI states |
| Phase 2: Backend + apps | Schema and migrations, auth, subscriptions, inventory, orders, RFQ, groups, jobs, transport, working screens, repository | Integrated staging demo with test data |
| Phase 3: Integration and deployment | Gateway and notifications, end-to-end UAT (in-scope U, R and AT tests; see §14), fraud and security tests, performance, production deploy, Android/iOS build readiness, handover | All critical UAT passes. Credentials handed over |

## 14. Future scope (not included in the current scope)

These items appear in the reference PDF or prototype but are **excluded** from the current scope by client decision (2026-11-23). They may be added later as a change request. Nothing in the current build should depend on them.

| Item | What it was | Source when it is picked up |
|---|---|---|
| Invite & Share module | Permanent referral code `OGA-XXXXXX`, invite link `/invite/{code}`, invite summary, editable invite message | PDF §6 (S14), v58 addendum (S14-R) |
| Referral attribution and history | Direct-referrer attribution, "My Referrals" history, admin referral review and fraud flags | PDF §6 (S16), v58 addendum (S16-R), v59 §A4–A5 |
| Membership Rewards | +14 subscription days per qualifying paid referral, two lifetime rewards (28 days), reward ledger, earned-extension days on the entitlement | PDF §6 (S15), v58 addendum (S15-R), v59 §A5 |
| Related acceptance tests | U03–U09, R03–R09, AT02–AT04, AT06, AT07 (and the referral parts of AT05) | PDF §11, v58 QA, v59 §A10 |

Not affected: public storefront, product, group and job pages, and their Share / Copy link / WhatsApp buttons with link previews. These stay in scope (F18).

## 15. Change requests from the client (1 Dec 2026, waiting on Q1)

Uche's comments of 24 Nov 2026 and the client's reply of 1 Dec 2026 ask to highlight these. None is designed or built until the client confirms scope and budget (Q1).

| Request | Today in this PRD | What we need |
|---|---|---|
| AI chat that remembers the customer's conversation, name and phone (per-farmer assistant) | F22 R2, R4 (P1) | Scope decision. Privacy: consent before chat, 12-month retention, clear-memory control (BR-NOT-09, BR-RET) |
| Ask OgaFarm assistant with memory | F22 R1 (P1) | Scope decision |
| AI automation and AI insights | F36 (P2) | Scope decision |
| Languages: Hausa, Yorùbá, Igbo, **Chinese, French** | F28, all six languages (D57). Picker and three sample screens designed | A native speaker to check each translation, and which languages are needed on launch day |
| Export calculator and local cost calculator (live) | F32, F33 (P2) | Scope decision; live FX source |
| Partner offers and member rewards | F31 (P2). Membership Rewards were **removed from scope** on 23 Nov 2026 (§14) | Should they come back (Q21) |
| International shipping and import advisory | F39 (proposed) | Scope, logistics partner, who approves shipments (Q19, Q22, Q23) |
| **Shipping company fleet management** (client, 7 Dec 2026): a company adds its drivers and vehicles and assigns a driver to each job. Partners named: Swiftport Express and Triple | F12 R1a (a company signs up, is verified once, quotes and is paid as the company, D56) | Scope decision. New app screens plus an admin Companies view |

