# QoreChain testnet handover

Claim the registration row in the [team tracker](../jkb.md). The app already seals and opens a file. Your deliverable is the live Diana evidence and the two public addresses the app should trust.

## Register IT and Support

1. Use two fresh testnet accounts, one for each role. Have each recipient run the workshop on their own device so they retain their decryption key. In a separate checkout of the official examples, open `workshop-3/01-qoreseal` and run `npm ci`. [Workshop source](https://github.com/qorechain/build-before-qday/tree/main/workshop-3/01-qoreseal)
2. On the IT device run `node seal.mjs init it`. On the Support device run `node seal.mjs init support`. Fund each printed public address using the free testnet faucet. Then run `node seal.mjs register it` or `node seal.mjs register support` on the corresponding device. Save the public confirmation links for both key registrations per account. [Workshop steps and faucet](https://docs.qorechain.io/build-before-qday/workshop-3/)
3. Run `node seal.mjs lookup it` or `node seal.mjs lookup support` on the corresponding device. Each lookup should confirm a valid card. Have each owner confirm their public `qor1…` address separately, then copy those two addresses into [the role directory](../config/diana-recipients.json) on branch `team/diana`.
4. Add only the signed public `cards/it.json` and `cards/support.json` from the workshop under `public-cards/` in SplitBrief. Keep the workshop account files, recovery words and exported seeds on the individual devices.

## Open one file with the live cards

From the SplitBrief checkout run `npm ci` and `mkdir -p .local secrets`. Each recipient can export their own reader key locally. For example, on the Support device run

```sh
node scripts/export-reader-key.mjs ~/.config/qday-w3/support.json public-cards/support.json secrets/support.seed
```

Use the matching IT paths on the IT device. If an owner configured a different workshop account folder, use the local file from that folder. The export checks that the card matches the current encryption key. A rotation requires the matching new card.

On the sender’s device run the following, or use **Diana testnet registry** in the browser. A fresh output filename is required for each CLI seal.

```sh
npm run splitbrief -- seal examples/incident.json public-cards/it.json public-cards/support.json .local/diana.bundle.json
```

Give both recipients exactly that file. On each device run `npm run splitbrief -- open` followed by the role, bundle path and that device’s seed path. Try each key against the other role as well.

| Reader | Select IT | Select Support |
| --- | --- | --- |
| IT key | System and recovery task | `NOT_A_RECIPIENT` |
| Support key | `NOT_A_RECIPIENT` | Approved customer message |

## Evidence for the checkpoint

Open a PR with the two public cards and the directory change. In its description include the two labelled public addresses, registration receipt links, the commit tested and results for all four cells above. Link the PR in your [checkpoint row](../jkb.md) by **1 December, 16:00 Vietnam / 17:00 Malaysia**. If funding or confirmation is pending, link the public transaction already available and name the next action.
