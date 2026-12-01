# SplitBrief

During an incident, IT needs a system name and a recovery task. Customer support needs wording it can share with customers. SplitBrief is a prototype for sending both teams one file, with each brief encrypted for its intended recipient.

The browser client and Node.js CLI share the same incident fields and file format. Both use QoreSeal hybrid encryption locally. The team’s two Diana registrations and live transaction receipts are pending. [Team assignments and evidence](jkb.md)

## Run the browser handoff

Use Node.js 20.19+ on your computer. From this directory run `npm ci` and `npm run dev`, then open the local URL printed by Vite. Use localhost or HTTPS for browser cryptography.

1. Open separate browser profiles for IT and Support. In each, choose **Demo keys**, select that recipient’s role, generate keys and download the two files. Give the sender only the public card. Keep the private seed with its recipient.
2. In the sender’s **Compose** view, edit the fictional incident and review both previews. Choose **Local demo keys**, attach both public cards, seal and download one bundle.
3. Give the same bundle to both recipients. In **Open a brief**, select the bundle, the recipient’s own seed and the intended brief. Try again with the other role to see the SDK refuse the request.
4. For a testnet run, populate the public address directory described below, rebuild the client and choose **Diana testnet registry** with the two signed cards from Workshop 3. The demo-key mode works independently of the testnet.

## Run the local demo

Use Node.js 20.19 or newer.

```sh
npm ci
npm run demo
npm test
```

The demo generates two temporary encryption keys and builds one bundle from a fictional incident. Support opens the customer message and receives `NOT_A_RECIPIENT` for IT’s brief. IT opens its recovery instructions from the same bundle.

## Run the checks and enable the Git hook

```sh
npm ci
npx playwright install chromium
npm run hooks:install
npm run check
```

`npm run check` runs the Node tests, TypeScript and production build, then opens the built app in Chromium. The browser tests exercise the single download in separate sender, IT and Support sessions, including a mobile viewport. They also check signed Diana cards with fixture registry replies. The pre-push hook runs this same command when enabled in a checkout. Developers using a system Chromium can set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its executable.

## Try the Diana testnet flow

Follow Workshop 3 Part 1 to register two fresh testnet accounts and generate their signed recipient cards. Confirm each public role address independently and enter the two addresses in `config/diana-recipients.json`. You can supply another trusted directory as the last argument to `seal`. The CLI checks each card against the assigned role and the keys on Diana, then creates the bundle locally.

```sh
mkdir -p .local
npm run splitbrief -- seal examples/incident.json wallets/it-card.json wallets/support-card.json .local/incident.bundle.json
npm run splitbrief -- open support .local/incident.bundle.json secrets/support.seed
```

Each recipient can export a 32-byte decryption seed from their own Workshop 3 test account. Run this locally in the SplitBrief checkout with that role’s signed public card. The command checks both encryption keys against the card and creates a new private file.

```sh
mkdir -p secrets .local
node scripts/export-reader-key.mjs ~/.config/qday-w3/support.json wallets/support-card.json secrets/support.seed
```

Use the matching paths for IT. Keep the seed with its recipient. Send the shared bundle through an authenticated team channel so recipients know who sent it.

Use fictional incident data. Keep wallet seeds, signing keys and recipient decryption keys outside the repository. Only public recipient cards, testnet addresses and transaction hashes belong in the project evidence.

## References and credits

- [Fest start guide and testnet faucet](https://build.qorechain.io/start)
- [Workshop 3 — encryption to a QoreChain address](https://docs.qorechain.io/build-before-qday/workshop-3/)
- [QoreSeal documentation](https://docs.qorechain.io/developer-tools/qoreseal/)
- The browser client uses React, TypeScript and Vite. Node’s test runner and Playwright exercise the handoff. QoreSign and @scure/bip39 provide test key material. [Dependencies and versions](package.json)
- [LeakLens](https://github.com/AvProgramm/LeakLens), the team’s earlier work on breach triage, inspired the incident-response use case.

## Licence

[MIT](LICENSE)
