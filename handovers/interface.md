# Interface and demo handover

Claim the interface row in the [team tracker](../jkb.md) and open the existing app on branch `team/interface`. The compose, preview, download and reader screens are ready. Your task is to rehearse the flow, fix the biggest issue you see on a real device and give QA evidence they can film.

## Run the existing app

Use Node.js 24 to match the tested build and run `npm ci` followed by `npm run dev` from the repository root. Open the printed localhost URL. Browser cryptography requires localhost or HTTPS. To check a phone-sized screen immediately, use the responsive tools in your desktop browser. An actual phone can use an HTTPS build.

| Change | Start here |
| --- | --- |
| Screens, navigation, labels and feedback | [web/main.tsx](../web/main.tsx) |
| Responsive layout, focus and contrast | [web/style.css](../web/style.css) |
| Local file selection, demo cards and downloads | [web/files.ts](../web/files.ts) |
| Exact role fields and file format | [src/incident.mjs](../src/incident.mjs) and [src/bundle.mjs](../src/bundle.mjs) |
| Browser regression tests | [e2e/handoff.spec.mjs](../e2e/handoff.spec.mjs) |

## Rehearse the handoff

1. Use three separate browser profiles or contexts. IT and Support each open **Demo keys**, choose their own role and generate their keys. They give the sender their public card and keep their private seed. This works while the chain teammate registers the real recipients.
2. On **Compose**, use an obviously internal system name and a different customer-facing line. Check which fields appear in each preview. Seal both briefs and download one file.
3. Open that same download on a phone-sized Support screen and on the IT screen. Support should see the customer line. IT should see the system and recovery task. Switch the role with the same key. Previous plaintext should disappear, and the next attempt should explain the refusal.
4. Try the journey with keyboard alone and at 390 px width. Check that file controls and errors are visible and the page has no horizontal scroll. Record the verified flow and device details, and fix any problem you find on your branch.
5. Install Chromium with `npx playwright install chromium` and run `npm run check`. The tests run the production build. When the chain owner supplies the trusted addresses and cards, repeat the demo on that checkout in **Diana testnet registry** mode.

## Evidence for the checkpoint

Link your PR or tested commit in [jkb.md](../jkb.md), plus a desktop and phone screenshot or short screen recording. Include the browser/device, the key source used and any blocker. Capture fictional incident text and public addresses only. The checkpoint is **1 December, 16:00 Vietnam / 17:00 Malaysia**.
