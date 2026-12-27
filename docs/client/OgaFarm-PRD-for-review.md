# OgaFarm: Product Requirements (for your review)

| | |
|---|---|
| Product | OgaFarm, an agricultural marketplace for Nigeria |
| Website | farmoga.com |
| Prepared by | Forazi Tech |
| Version | 1.4, 27 December 2026 (first version 23 November 2026) |
| Status | **Draft for your review** |

**What we need from you:** please read this document and tell us if anything is wrong, missing or not what you want. You can reply with the section number and your comment (for example "5.3: farmers should also be able to…"). Once you confirm, this becomes the agreed plan we build from.

The clickable preview (prototype) shows how the first release will look. This document describes how everything should **work**.

---

## 1. What OgaFarm is

OgaFarm connects Nigerian **farmers** and **farm-input suppliers** directly with **buyers**, **transporters**, **farm workers** and **consultants**, in one platform.

- **The problem:** farmers sell through middlemen and get little of the final price. Buyers struggle to find reliable supply. Delivery is hard to arrange. Trust is low on every side.
- **Our goal:** *"Your farm. Your market."* Farmers list once and reach every buyer directly. Buyers see real prices and confirmed stock. Delivery is priced separately and tracked.

**Where people use it**
- **Website (farmoga.com):** anyone can browse farms and products without installing anything.
- **Mobile app (Android and iPhone):** for farmers, buyers and other users to manage their work.
- **Admin panel:** for your team to verify users, manage payments, settings and problems.

**How we design it**
- Works well on basic phones and slow internet.
- "Verified" is shown only when someone has truly been checked.
- Every important action (payments, stock, verification) is checked by the system, so it can't be faked.

---

## 2. Who uses OgaFarm

| User | Pays? | What they do |
|---|---|---|
| Farmer | **Paid plan** | Sell produce and livestock, manage orders, share their storefront |
| Farm Supplier | **Paid plan** | Sell farm inputs: seeds, fertiliser, feed, day-old chicks, equipment, packaging |
| Farm Owner / Hiring Client | **Paid plan** | Post farm jobs and hire workers (no selling) |
| Individual Buyer | Free | Buy for their household |
| Business Buyer | Free | Restaurants, hotels, wholesalers, processors and others buying in volume |
| Group Buyer | Free | Join with others to buy in bulk at a better price |
| Diaspora Buyer | Free | Buy from abroad for family in Nigeria |
| Transporter | Free, after verification | Quote for and carry deliveries |
| Job Seeker | Free | Find farm work, with their profile kept private |
| Consultant | Free, after verification | Offer expert advice (crops, livestock, vet, soil, business) |
| Admin (your team) | Internal | Verify users, handle payments, problems and settings |

Everyone signs up with **one role**. Later they can **add more roles** (for example a farmer who also buys, or a buyer who becomes a transporter) and **switch between them** from the role menu in the app.

---

## 3. Key decisions already made

Please check these carefully. They shape how the whole system works.

| # | Decision |
|---|---|
| 3.1 | **Plans and prices for paid users:** Monthly ₦5,000, Half-yearly ₦25,000, Annual ₦40,000 (introductory prices, your message of 16 Dec). The Monthly plan starts with a 60-day free trial. **Admin can change prices and the free trial for each account type** from the admin panel, with 30 days' notice to existing users |
| 3.2 | **Farm Owner / Hiring Client** prices are separate from farmer prices and are **set by admin** |
| 3.3 | **No commission** on sales. OgaFarm earns from subscriptions only |
| 3.4 | **Free draft first:** farmers can sign up, build their storefront and add products **for free**. Paying a plan is what makes the storefront visible to buyers |
| 3.5 | **Verification before selling:** a farmer's storefront goes live only **after your team approves their documents** |
| 3.6 | **When a plan ends:** the storefront stays visible for a few extra days (grace period). **Admin sets the number of days** (default 7). After that it is hidden, never deleted, until the farmer renews |
| 3.7 | **Early renewal:** the new period starts when the current one ends, so no paid day is lost |
| 3.8 | **Email and password:** users sign in with their email and password. A code is sent **by email** only once at sign-up (to confirm the email) and when resetting a password, never by SMS. Phone numbers are kept as contact details |
| 3.9 | **Currency:** Naira (₦) only, including for diaspora buyers |
| 3.10 | **Languages:** English (default), French, Yorùbá, Igbo, Hausa and Chinese (your list). Users pick a language on the first screen or in settings. Product descriptions and messages stay as users write them, and legal pages stay in English until you send approved translations. Each language goes live once a native speaker has checked it |
| 3.11 | **Launch area:** all of Nigeria at once (no pilot area) |
| 3.12 | **Transport prices:** farmers never set delivery prices. Transporters give a quote, the buyer accepts it, and delivery is always shown as a separate cost |
| 3.13 | **Job seeker privacy:** employers see only anonymous matches (skill and area). Contact details are shared only when the job seeker agrees |
| 3.14 | **Name:** the product is called **OgaFarm**; the website is farmoga.com |
| 3.15 | **Owner:** OgaFarm is owned and operated by **Chatpliance Inc., Canada** |
| 3.16 | **How buyers pay:** through OgaFarm's payment gateway, using its marketplace split. OgaFarm never holds sellers' money in its own account. Subscription money is kept separate. Marketplace payments go live only after the legal and regulatory check |
| 3.17 | **Full payment first:** individual, group and business buyers pay 100% upfront in the first release |
| 3.18 | **Fees:** the buyer pays the payment gateway fee on products and on delivery; the subscriber pays it on plans. Every fee is shown, and sellers and transporters see what they will receive |
| 3.19 | **Delivery cost:** paid by the buyer unless the seller offers free delivery. Always a separate line at checkout |
| 3.20 | **Delivery PIN:** the driver can't mark an order delivered without the buyer's PIN or one-time code. The buyer checks every item before giving it |
| 3.21 | **When sellers get paid:** once pickup or delivery is verified and 48 hours pass with no problem reported, the payout is released automatically. Buyers can't hold it back by not confirming, and admin can step in |
| 3.22 | **Refunds:** approved by admin, full or partial, back to the original payment method. If a group doesn't fill by its deadline, every member gets a full refund |
| 3.23 | **Users must be 18 or older.** They accept the Terms and Privacy Policy at sign-up; marketing messages are a separate, optional choice |
| 3.24 | **Privacy controls:** cookie and privacy settings, download or correct my data, and delete my account from the app or website |
| 3.25 | **Safe listings:** each product states its condition, storage, known defects and expiry, plus NAFDAC or other registration where required. Banned products can't be listed, and any listing can be reported |
| 3.26 | **Policies:** all Version 1.0, effective April 2027 (launch), with your new wording for card details, refunds (7-day window) and reporting fraud |
| 3.27 | **Deleting an account keeps records:** the account is switched off at once, with 30 days to change your mind. Then personal details are removed or anonymised, and the records the law requires are kept. Nobody can delete instantly |
| 3.28 | **Search by state:** farmers, suppliers and buyers can be found in all 36 states and Abuja (FCT) |
| 3.29 | **Group pickup codes:** each member has their own code. The farmer (or the driver at one drop-off point) has a list of names and shares and enters each code |
| 3.30 | **Driver pickup code:** the farmer enters the driver's job code and checks the name and plate before handing over goods |
| 3.31 | **Reviews:** admin can only hide or blank out part of a review, with a reason, never edit or delete it. Honest negative reviews stay |
| 3.32 | **Security:** Cloudflare in front of the app, rate limits per IP and per account, encrypted backups off the main server, form input cleaned against XSS, ID documents in private storage only |
| 3.33 | **Payout account protection:** changing the bank account needs the password and a code sent to the email (not SMS), the account name must match the seller's verified name, payouts pause for 48 hours, and the seller gets an alert with a "This wasn't me" button that freezes everything. One change per 30 days, and admin checks risky first payouts |

**Still waiting for your answer**
- **Payment gateway:** you named Stripe and Flutterwave. Stripe doesn't open accounts for Nigerian businesses or pay out in naira to Nigerian banks. We suggest **Paystack** (owned by Stripe) or **Flutterwave**, both of which support marketplace splits. Which one? **Answered: Flutterwave.**
- **Refund timing:** your note says "one to two-five business days". Is it "refunds start within 5 business days of approval", as in your Billing policy?
- **Failed group refund:** is the gateway fee refunded too?
- **Automatic renewal:** offer it at launch, or manual renewal only? **Answered: automatic after the free trial and on the Monthly plan; the user chooses on longer plans.**
- **Account types in the Terms:** add individual, group and diaspora buyers, Farm Owner, Job Seeker and Consultant?
- **Policy details:** privacy, security and legal emails, registered address and effective dates. (Supplier and Farm Owner plans start with the Farmer prices; admin can change them.)
- **Free trial setup:** how should it work? **Answered (24 Dec): 60 days, Monthly plan only, card collected at the start and charged automatically after the trial.**
- **Transporter and cargo quotes:** please send the document on the transporter workflow and cargo quotes you mentioned in the 12 Dec meeting.
- **Billing policy update:** the policy still has the old prices and no free trial. Can your legal team add the new prices, the free trial and the automatic first payment?
- **Payment legal check:** who reviews the marketplace payment setup, and when?
- **Company name:** your message says "Chatpliance Consultancy Inc", but the policies say "Chatpliance Inc.". Which exact name should every page use?
- **Team members:** paid sellers giving staff their own login (their own password, limited access, no payouts or billing). Is this in scope, and should there be a staff limit per plan?
- **Payout engine and Flutterwave:** the release rules you found match ours (payment verified, delivery done, code checked, 48 hours, no dispute). But if OgaFarm keeps the money in its own Flutterwave balance and transfers it later, that is holding sellers' money, which your Marketplace policy says needs the legal check first. Can Flutterwave hold and release the seller's share itself?
- **Billing policy:** please add the 7-day refund window to the policy document too, so the app and the policy match.
- **New requests from 24 Nov and 1 Dec:** AI chat with memory, Ask OgaFarm, AI insights, the export and cost calculators, partner rewards, and international shipping with an import check. These need a scope and budget decision before we design them. Which are in the current quote, and which are a change request?
- **Languages:** which ones, and when? **Answered: English, French, Yorùbá, Igbo, Hausa and Chinese.** Still open: who will check the translations, and which languages do you need on launch day?
- **Partner rewards** were removed on 23 Nov. Should they come back?
- **International shipping:** which logistics partner reviews shipments, gives freight quotes and handles documents and tracking? Who approves a shipment?
- **Import guidance:** we suggest showing only the official links and a disclaimer, not item-by-item advice, because official rules change and the pages don't name items like pomo, crayfish or seasoning cubes. Agree? **Answered (9 Dec): agreed for Phase 1.** The Goods Advisory shows the official Nigeria export links (Trade Portal, NAQS, Customs, NAFDAC, NEPC) and the Canada, UK and US import links, with no automatic check.
- **Rescue with delivery:** if no transporter accepts in time, refund the produce in full, or let the buyer switch to pickup?
- Do you have a logo file or brand colours?

---

## 4. How we will deliver it

We build OgaFarm **in small releases**, not all at once. After each release you see a working demo and give feedback before we continue. Each release has its own screens in the prototype (V1, V2, …).

| Release | What you get |
|---|---|
| **V1 · MVP** | Farmers sign up, get verified, pay a plan and sell. Buyers browse, buy and **collect from the farm (pickup)**. Admin panel for verification, users and payments |
| **V2 · Delivery and trust** | Transporters, delivery quotes and tracking, proof of delivery, reviews, delivery inspection and disputes |
| **V3 · Suppliers and business buying** | Farm supplier storefronts, business buyers, request for quotes (RFQ) and quote comparison |
| **V4 · Group buying and rescue produce** | Group purchases, and discounted produce that must sell soon |
| **V5 · Jobs, consultants and markets** | Farm jobs with private worker matching, consultant directory, local market directory, messages |
| **V6 · Launch** | Final polish, security checks, performance and launch preparation |

---

## 5. What each part does

### 5.1 Public website and home page
- Home page with what OgaFarm does, the user types, plan prices and a "browse produce" entry.
- Main menu: Home, Browse produce, Suppliers, Jobs, Markets, Pricing, Sign in / Register.
- Visitors can browse without an account. Buying, applying or posting needs sign-in.

### 5.2 Sign up and sign in
- Sign up with **email** (required) and phone number (contact only). The phone field has a country picker: Nigeria (+234) is the default, and other countries can be chosen (for example for buyers abroad). You also **create a password**. The email is confirmed **once** with a **6-digit code sent by email**.
- Choose a user type at sign-up.
- **Sign in with your email and password** (with show/hide and *Keep me signed in*). No code is needed each time you sign in.
- **Forgot password:** we email a code, and you choose a new password.
- If someone opens a shared product link and needs to sign in, they return to that product afterwards.
- **One role at sign-up, more later:** the account starts with the role chosen at sign-up.
- **Role menu:** shows the current role (on the account card in the sidebar on a computer, or a role button at the top on a phone). Tap it to switch to another role you have, or choose **Add another role**.
- **Adding a role:** free roles like Buyer start straight away. Transporter needs verification. Paid roles like Farmer need their own plan and verification. Adding a role never changes the plan of another role.
- Each role keeps its own orders, listings and notifications, and the menu shows unread notifications for each role.

### 5.3 Verification
- Each user type has its own checklist of documents.
- **Farmer:** farm details and identity documents.
- **Transporter:** ID (driver's licence or National ID), utility bill, vehicle type, plate number and capacity. A **logistics company** chooses "Company" at sign-up and gives its CAC certificate, contact person's ID, email for delivery requests and where it delivers. No vehicle or weight limit is asked.
- **Supplier:** business details and categories; extra checks for regulated products.
- **Consultant:** qualification, institution, licence number and certificate. These are never shown publicly.
- Documents are stored privately and seen only by your review team.
- Admin can approve, reject with a reason, or ask for more information.

### 5.4 Plans and payments (paid users)
- Choose Monthly (₦5,000), Half-yearly (₦25,000) or Annual (₦40,000) and pay online.
- **Free trial:** the Monthly plan starts with 60 days free. The Half-yearly and Annual plans have no trial. A card is added at the start, reminders come 7 days and 1 day before the trial ends, and the first payment is then taken automatically. Cancelling before the end costs nothing. One trial per account.
- **Admin plan settings:** for each account type (Farmer, Supplier, Farm Owner), admin chooses whether a paid plan is needed, which plans are sold, their prices and the free trial (length in days). Supplier and Farm Owner start with the Farmer prices. Changes need no app update and give existing users 30 days' notice.
- The plan is activated only after the payment gateway confirms the payment.
- Before paying, the user sees the price, currency, taxes, the gateway fee, the plan length, how renewal and cancelling work, and when refunds apply.
- Reminders 7 days and 1 day before the plan ends, payment history and receipts.
- Users can cancel future renewals at any time and keep access until the end of the paid period.
- Plan benefits:
  - **Monthly:** storefront with five categories, unlimited products, buyer orders and enquiries, order tracking.
  - **Half-yearly:** everything in Monthly + weekly report, sales history, renewal reminders.
  - **Annual:** everything in Half-yearly + monthly summary and downloadable records.

### 5.5 Farmer storefront and products
- Each farm gets its own public page (farmoga.com/farm/farm-name) with cover photo, name, location, bio, opening hours, reviews and a share button.
- Up to **five product categories** on the storefront, with ready templates for poultry, crops, livestock, fish and mixed farms.
- **Unlimited products.** Each product has photos, category, quantity and unit (kg, bag, crate, basket, Derica, Mudu, bird, goat and more), price, pickup location, availability, condition, storage, known defects and expiry where it applies.
- Selling units cover crops, livestock and packed goods: kg, metric tonne, bags, sack, crate, tray, dozen, carton, pack, box, bottle, litre, gallon, jerrycan, Derica, Mudu, paint bucket, basket, bunch, piece, whole, bird and animal.
- Availability options: Available now, Expected soon, Recurring, Seasonal, Reserved, Sold out, Temporarily unavailable. Each product shows when its stock was **last confirmed**.
- Dashboard with quick actions: add product, view orders, share my storefront (WhatsApp, copy link) and renew plan.
- **Waiting list:** when a product is sold out or expected soon, buyers can join its waiting list with the quantity and date they want (for example 1,000 yam tubers for September). The farmer sees the list and can tell everyone when stock is back. Joining never reserves stock or takes payment.

### 5.6 Marketplace and search
- Search produce, livestock and farm inputs.
- Filter by location, category, price, quantity and availability.
- Product cards show price per unit, quantity, location and "last confirmed".

### 5.7 Buying and orders
- **Buy Now:** choose pickup or delivery, see a clear price breakdown (seller, product, delivery or free delivery, gateway fee, total, who receives the money, refund terms), then pay in full.
- The seller starts preparing only after the payment is confirmed.
- After pickup or delivery the buyer has 48 hours to report a problem. Then the seller's payout is released.
- Stock is held for the buyer during checkout, so two people can't buy the same last item.
- Order steps: placed → paid → confirmed → preparing → ready for pickup / on the way → completed.
- **Pickup:** the buyer gets a **pickup code in the app** and shows it at the farm.
- Diaspora buyers enter the recipient's name, phone and address in Nigeria.

### 5.8 Delivery and transporters (V2)
- The buyer requests delivery quotes and enters the **estimated weight in kg** (and the number of packages if known; package size for air cargo). Verified transporters see the weight and send prices. The buyer picks one.
- The delivery form also takes the **receiver's email, what is in the parcel, its declared value and special instructions**. Transporters see the contents, value and instructions before they quote.
- **Logistics companies** quote beside individual drivers and are marked "Company". New requests reach them in the app and by email.
- No direct connection to a logistics company's own system at launch. The company sends its own tracking.
- The buyer sees the driver's name and phone after assignment.
- Proof of delivery: quantity, condition, photos and the receiver's PIN or one-time code. The driver can't finish the delivery without it, so a driver can't leave with the buyer's goods. If the buyer can't give the code, the driver asks OgaFarm support.
- Transporters are paid after the delivery is verified.
- Unverified transporters can never be assigned.

### 5.9 Reviews, inspection and disputes (V2)
- Only buyers and sellers in a **completed** order can leave a review (1–5 stars plus comments).
- Separate reviews for the product/farmer and for the delivery.
- Reviews are checked before publishing. A review is not removed just because it is negative, but users can appeal unfair ones.
- On delivery the buyer can report problems (short quantity, poor quality, damage, late, wrong product). Admin reviews and decides.

### 5.10 Farm suppliers (V3)
- Supplier storefront with catalogue: seeds, fertiliser, crop protection, feed, day-old chicks, equipment, packaging.
- Products include pack size, minimum order and batch/expiry notes. Regulated inputs need their NAFDAC or other registration number, usage and safety instructions.
- Buyers send an **enquiry**, and the supplier replies with a quote. An enquiry is not an order.
- The buyer sees the quote with the full price breakdown and taps **Accept and pay**. Once paid, it becomes an order and the supplier prepares it.

### 5.11 Business buyers and request for quotes (V3)
- A business posts what it needs: product, quantity, location, deadline, delivery speed and how often (one time, weekly, monthly…).
- Matching farmers and suppliers are alerted and send quotes.
- The business compares quotes on price, availability, delivery time and transport, then orders.

### 5.12 Group buying (V4)
- An organiser creates a group purchase (minimum 4 people) with item, quantity, price, deadline and pickup or delivery.
- The group can be shared by link. **Each member pays their own share**; nobody collects money for others.
- If the group doesn't fill by its deadline, every member gets a full refund automatically.
- At collection, each member shows their own pickup code and the farmer checks it before handing over.

### 5.13 Rescue produce (V4)
- Farmers can sell produce that must sell soon, or is bruised or irregular, at a lower price.
- The condition must be clearly described, and the farmer confirms it is safe to eat.
- Fixed price, and the buyer **pays immediately** because the produce is perishable. For delivery, the produce is paid first and the delivery quote is paid separately.

### 5.14 Farm jobs (V5)
- Anyone can browse jobs. Applying needs a free Job Seeker account.
- Posting jobs needs an active paid plan (farmer, supplier or farm owner).
- Job seeker profiles are **private**; employers see anonymous matches only.
- Safety notice: never pay a fee to get a job.

### 5.15 Consultants (V5)
- Consultants apply privately with their qualifications. Only verified consultants appear in the public directory.
- Search by speciality and location. Fees are agreed between the consultant and the client.

### 5.16 Local market directory (V5)
- Users can suggest local markets (name, location, market days, products).
- Suggestions are checked by admin before they appear. Users can report wrong information.

### 5.17 Notifications and messages
- In-app notifications for orders, quotes, jobs and plan renewals, plus phone push notifications.
- **Email** for codes, receipts and important updates.
- Messages between buyer and seller, and buyer and transporter, inside an order.
- SMS and WhatsApp alerts can be added later (optional).

### 5.18 Sharing
- Every farm, product, group and job has its own link that looks good when shared on WhatsApp and social media.
- If the app is installed the link opens it; otherwise it opens the website. Nobody is forced to install the app.

### 5.19 Admin panel
- Overview, verification queue, users, payments and subscriptions, plan prices and settings, disputes, moderation (products, reviews, markets, jobs) and an activity log.
- Admin sign-in uses a second step (a code from an authenticator app).
- Every admin action is recorded.

### 5.20 Light and dark mode
- Users can switch between day and night mode inside the app, or follow their phone's setting.
