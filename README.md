# SplitBrief

During an incident, IT needs a system name and a recovery task. Customer support needs wording it can share with customers. SplitBrief is a prototype for sending both teams one file, with each brief encrypted for its intended recipient.

**Project status** — The Node.js prototype performs real local QoreSeal encryption and decryption. The registry-backed command is implemented. Live recipient registration and the browser interface are pending.

## Run the local demo

Use Node.js 20.19 or newer.

```sh
npm ci
npm run demo
npm test
```

The demo generates two temporary encryption keys and builds one bundle from a fictional incident. Support opens the customer message and receives `NOT_A_RECIPIENT` for IT’s brief. IT opens its recovery instructions from the same bundle.

## Try the Diana testnet flow

Follow Workshop 3 Part 1 to register two fresh testnet accounts and generate their signed recipient cards. Confirm each public role address independently and enter the two addresses in `config/diana-recipients.json`. You can supply another trusted directory as the last argument to `seal`. The CLI checks each card against the assigned role and the keys on Diana, then creates the bundle locally.

```sh
npm run splitbrief -- seal examples/incident.json wallets/it-card.json wallets/support-card.json .local/incident.bundle.json
npm run splitbrief -- open support .local/incident.bundle.json secrets/support.seed
```

Create the local parent folders first. Each recipient needs a file with the 32-byte hex QoreSeal seed for their registered encryption key. Derive the seed locally with QoreSeal’s `sealSeedFromMnemonic` using the same testnet mnemonic and index that produced the recipient card. Each recipient keeps their own seed file. Use an authenticated team channel to establish who shared the bundle.

Use fictional incident data. Keep wallet seeds, signing keys and recipient decryption keys outside the repository. Only public recipient cards, testnet addresses and transaction hashes belong in the project evidence.

## References and credits

- [Fest start guide and testnet faucet](https://build.qorechain.io/start)
- [Workshop 3 — encryption to a QoreChain address](https://docs.qorechain.io/build-before-qday/workshop-3/)
- [QoreSeal documentation](https://docs.qorechain.io/developer-tools/qoreseal/)
- [LeakLens](https://github.com/AvProgramm/LeakLens), the team’s earlier work on breach triage, inspired the incident-response use case.

## Licence

[MIT](LICENSE)
