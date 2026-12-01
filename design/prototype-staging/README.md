# OgaFarm admin console (staging)

> **Staging copy** of `design/prototype`. Try changes here first; once approved, copy them to `design/prototype`, the version shared with the client. Runs on port **5174** (live: 5173).

The web app is **for OgaFarm staff only**. Buyers, farmers, suppliers, transporters and everyone else use the mobile app (`design/app-prototype`), which has no admin login. This is a clickable prototype with sample data. There is no backend and no real payments, and nothing is saved.

**Design system:** the same as the mobile app. It was made with the UI/UX Pro Max skill (Organic Biophilic style, softened agriculture palette, Lora + Nunito Sans, Phosphor icons), with day and night modes. Rules and reasoning: [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

## Run it
```bash
npm run dev --prefix design/prototype-staging
```
Then open http://127.0.0.1:5174. Pick a staff role on the sign-in page and press Sign in. The **View as** menu in the top bar switches role without signing out.

## Staff roles (docs/product/roles-and-permissions.md §2)
| Role | Sample staff | Modules |
|---|---|---|
| Super admin | Tunde Adeyemi | Everything, including Settings (plans, fees, policies, staff, rules) |
| Verification reviewer | Aisha Bello | Verification queue and private documents; users (read only) |
| Content moderator | Ifeoma Nnaji | Listings and safety reports, reviews, groups and rescue, jobs, consultants, markets, appeals |
| Finance officer | Kelechi Obi | Orders, disputes, refunds (approve), payouts (hold and release), payments, subscriptions |
| Support agent | Zainab Musa | Users, orders, deliveries and code help, disputes, refund requests, appeals, privacy and deletion, notifications |

All roles can see the Overview and their own audit log. Opening a module your role can't use shows "You don't have access".

## Screens
- **Sign in**: work email and password (no 2-step code). Also a locked account state and a forgot-password page (resets go through a super admin).
- **Overview**: what needs attention for the signed-in role, alerts, and money paid through the gateway in the last 7 days.
- **People**: users (suspend, lift a suspension, password reset), the verification queue (documents, checklist, approve, ask for info, reject), and suspensions and appeals (reviewed by someone else, uphold or overturn).
- **Marketplace**: listings and safety reports (keep, hide, remove; stale stock), reviews, orders (payment split, no commission), deliveries and code help (resend the code, call the buyer, return to the seller; staff can never confirm a delivery for the buyer), groups and rescue.
- **Money**: disputes (hold only the amount in question, partial refunds), refunds (finance approves, back to the original payment method, tracking), payouts (24 h hold, eligible, on hold, paid out; hold and release), payments and reconciliation (mismatch on the old ₦54,000 price), subscriptions (₦30,000, ₦45,000, ₦95,000; reminders, grace period).
- **Community**: job posts (remove ones that ask workers for a fee), consultant listings, suggested markets.
- **Compliance**: privacy and deletion requests (identity check, blocked by open orders, what is kept), notifications (service, safety, marketing to people who opted in only), audit log, settings.

Each list opens a detail panel on the right. Decisions ask for a reason, which is shown to the user and saved in the audit log. Page links work: for example `#/refunds/RF-1095`.

## Folder layout
```
design/prototype-staging/
  index.html, package.json, vite.config.ts, tsconfig.json
  public/                         logos and app icon
  scripts/build-icons.mjs         extracts the Phosphor icons we use into src/shared/ui/icons.generated.ts
  scripts/make-artifact.mjs       turns the build into a shareable page
  src/main.tsx                    entry point
  src/shared/styles/              tokens.css (light and dark), components.css, motion.css (same as the app)
  src/shared/ui/                  Icon and the generated icon set
  src/admin/
    App.tsx                       sign in, shell (sidebar by role, top bar), confirm dialog, toast
    state.tsx                     signed-in role, page in the URL hash, theme, toast, dialog
    nav.ts                        modules and which roles can open them
    ui.tsx                        admin UI kit: table, drawer, stat, segmented filter, status badges…
    data.ts                       sample data, matching the mobile app
    styles.css                    admin layout
    pages/                        overview, people, market, money, compliance
```

## Checks
```bash
npm run typecheck --prefix design/prototype-staging
npm run build --prefix design/prototype-staging
```

The old public website and the farmer, buyer and transporter web screens were removed on 1 Dec 2026, because those users now use only the mobile app. They are still in git history and in `design/prototype` until this staging copy is pushed to live.
