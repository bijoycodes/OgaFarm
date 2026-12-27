# OgaFarm → Figma

Every screen of the OgaFarm **mobile app** and every page of the **admin web console**, in every demo state, in **day and night**, ready to drop into Figma. Images are in English only; the language picker is shown as its own screen.

## What's in `output/`
```
output/
  app/      mobile app (design/app-prototype-staging), phone frames 390 wide, full page (at least 844 tall)
  admin/    admin web console (design/prototype-staging), desktop frames 1440 wide, full page (at least 900 tall)
```

### `output/app/`: mobile app
| File | What it is |
|---|---|
| `OgaFarm-app-01-sign-in-account.svg` | Board: welcome, language picker, sign up, confirm email, sign in, forgot password, account and settings, avatar menu, messages, notifications, legal, privacy, refunds, delete account, suspension appeal |
| `OgaFarm-app-02-buyer.svg` | Board: all buyer screens (browse, checkout, delivery, groups, rescue, buying requests, supplier quotes) |
| `OgaFarm-app-03-farmer.svg` | Board: all farmer screens (incl. payouts, jobs, consultants, markets) |
| `OgaFarm-app-04-transporter.svg` | Board: all transporter screens |
| `OgaFarm-app-05-farm-supplier.svg` | Board: all farm supplier screens |
| `OgaFarm-app-06-job-seeker.svg` | Board: all job seeker screens |
| `OgaFarm-app-07-farm-owner.svg` | Board: all farm owner screens |
| `OgaFarm-app-08-consultant.svg` | Board: all consultant screens |
| `screens/` | Every frame as its own sharp PNG (2×, 780×1688), numbered in app order: `001-group--screen--state--day.png`, `002-…--night.png`, … |
| `manifest.json` | List of every frame (group, screen, state, day/night, file) |

On each board: **one row per screen**. Each state is a pair of phone frames (**Day · Night**), with the screen name, its version badge (V1–V5, Policy) and the state above it.

### `output/admin/`: admin web console
| File | What it is |
|---|---|
| `OgaFarm-admin-01-sign-in-access.svg` | Board: staff sign in, forgot password, account locked, "no access" page |
| `OgaFarm-admin-02-overview.svg` | Board: the overview as each of the 5 staff roles sees it |
| `OgaFarm-admin-03-people.svg` | Board: users, verification, suspensions and appeals |
| `OgaFarm-admin-04-marketplace.svg` | Board: listings and reports, reviews, orders, deliveries and codes, groups and rescue |
| `OgaFarm-admin-05-money.svg` | Board: disputes, refunds, payouts, payments, subscriptions |
| `OgaFarm-admin-06-community.svg` | Board: jobs, consultants, markets |
| `OgaFarm-admin-07-compliance.svg` | Board: privacy and deletion, notifications, audit log, settings |
| `screens/` | Every frame as its own sharp PNG (2×, 2880×1800), numbered in console order |
| `manifest.json` | List of every frame |

On each board: one row per page. Its "states" are the list, its tabs, the detail panel and an example confirm dialog, each as a **Day · Night** pair of desktop frames.

## Put it in Figma
1. Open (or create) a Figma design file.
2. **Drag the `.svg` boards** from `output/app/` or `output/admin/` onto the canvas (or File → Place image… / ⇧⌘K and pick them).
   Each board comes in as one group with named layers (screen → state → Day/Night) and editable text.
3. Want single screens instead? Drag PNGs from `output/app/screens/` or `output/admin/screens/` onto the canvas.

Tip: Figma shows big boards at low detail while zoomed out; zoom in to see them sharp. Fonts are Lora (titles) and Nunito Sans (text); if they aren't installed Figma will suggest a replacement for the board titles only — the screens themselves are images.

## Make it again after design changes
First time only: `npm install --prefix design/figma-export` and `npx --prefix design/figma-export puppeteer browsers install chrome`.

### Mobile app
Start the app web preview first (staging, port 8090):
```bash
npm run web --prefix design/app-prototype-staging -- --port 8090
```
**One or a few pages changed**: removes just those pages' old images, captures them again, renumbers everything so the serial numbers stay in order, and rebuilds the boards:
```bash
npm run page --prefix design/figma-export -- /buyer/browse /farmer/home
```
Use the page addresses from the app's Screens list (for example `/auth/signup`, `/farmer/product-form`).

**Everything** (about 10 minutes):
```bash
npm run all --prefix design/figma-export
```
Add `APP_URL=http://localhost:8091` in front to capture the live app instead.

### Admin web console
Start the console first (staging, port 5174):
```bash
npm run dev --prefix design/prototype-staging
```
**Everything** (about 2 minutes):
```bash
npm run admin --prefix design/figma-export
```
**One or a few pages** (numbering kept), using the page names from the console's menu, plus `/signin` and `/denied`:
```bash
npm run admin --prefix design/figma-export -- /refunds /payouts
```
Add `ADMIN_URL=http://localhost:5173` in front to capture the live console instead. Which tabs, panels and dialogs are captured per page is listed in `capture-admin.mjs` (`STATES`); add a line there when a page gets a new state.

Rebuild boards only (no capture): `npm run boards --prefix design/figma-export` (app) or `npm run admin-boards --prefix design/figma-export` (admin).

How it works: `capture.mjs` (app) and `capture-admin.mjs` (admin) read the screen list from the prototype (read-only), open each screen in a capture browser (Chrome for Testing, kept in `.cache/`, git-ignored), switch every state, and save day and night PNGs. Then they number every image in order and run `boards.mjs`, which lays them out into the SVG boards. Nothing in the prototype folders is changed. Each product is refreshed on its own: capturing the app never touches `output/admin`, and the other way round.
