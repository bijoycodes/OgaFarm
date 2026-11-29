# OgaFarm app → Figma

Every screen of the OgaFarm mobile app prototype, in **every demo state**, in **day and night**, ready to drop into Figma.

## What's in `output/`
| File | What it is |
|---|---|
| `OgaFarm-app-01-sign-in-account.svg` | Board: Welcome, Sign up, Confirm email, Sign in, Forgot password, Account and settings, avatar menu |
| `OgaFarm-app-02-buyer.svg` | Board: all Buyer screens (incl. V3 farm inputs, buying requests and quote comparison) |
| `OgaFarm-app-03-farmer.svg` | Board: all Farmer screens (incl. V3 buyer demand) |
| `OgaFarm-app-04-transporter.svg` | Board: all Transporter screens |
| `OgaFarm-app-05-farm-supplier.svg` | Board: all Farm supplier screens (V3) |
| `OgaFarm-app-06-job-seeker.svg` | Board: all Job seeker screens (V5) |
| `OgaFarm-app-07-farm-owner.svg` | Board: all Farm owner screens (V5) |
| `OgaFarm-app-08-consultant.svg` | Board: all Consultant screens (V5) |
| `screens/` | Every frame as its own sharp PNG (2×, 780×1688), numbered in app order: `001-group--screen--state--day.png`, `002-…--night.png`, … |
| `manifest.json` | List of every frame (group, screen, state, day/night, file) |

On each board: **one row per screen**; each state is a pair of phone frames (**Day · Night**) with the screen name, V1/V2 and the state above it.

## Put it in Figma
1. Open (or create) a Figma design file.
2. **Drag the `.svg` boards** from `output/` onto the canvas (or File → Place image… / ⇧⌘K and pick them).
   Each board comes in as one group with named layers (screen → state → Day/Night) and editable text.
3. Want single screens instead? Drag PNGs from `output/screens/` onto the canvas.

Tip: Figma shows big boards at low detail while zoomed out; zoom in to see them sharp. Fonts are Lora (titles) and Nunito Sans (text); if they aren't installed Figma will suggest a replacement for the board titles only — the screens themselves are images.

## Make it again after design changes
Start the app web preview first (staging, port 8090):
```bash
npm run web --prefix design/app-prototype-staging -- --port 8090
```
(First time only: `npm install --prefix design/figma-export` and `npx --prefix design/figma-export puppeteer browsers install chrome`.)

**One or a few pages changed** — removes just those pages' old images, captures them again, renumbers everything so the serial numbers stay in order, and rebuilds the boards:
```bash
npm run page --prefix design/figma-export -- /buyer/browse /farmer/home
```
Use the page addresses from the app's Screens list (for example `/auth/signup`, `/farmer/product-form`).

**Everything** — removes every old image and board and captures the whole app again (about 10 minutes):
```bash
npm run all --prefix design/figma-export
```
Add `APP_URL=http://localhost:8091` in front to capture the live app instead.

How it works: `capture.mjs` reads the screen list from the app (read-only), opens each screen in a capture browser (Chrome for Testing, kept in `.cache/`, git-ignored), switches every demo state through the app's own Screens helper, and saves day and night PNGs, then numbers every image in app order (group → screen → state → day, night) and runs `boards.mjs`, which lays them out into the SVG boards. Nothing in the app folders is changed.
