# SplitBrief progress

**The browser demo and encryption are built and tested. The live QoreChain Diana demo is still pending.**

## What’s done

| Area | What works today |
| --- | --- |
| Browser app | Edit one incident, preview the IT and Support versions, attach their public cards and download one encrypted JSON file. |
| One-click rehearsal | The **Rehearse** tab creates temporary keys and seals a fictional incident. It checks both successful reads and both cross-role refusals in the browser. |
| Separate access | IT opens the system name and recovery task. Support opens the approved customer message. Both receive the incident reference and next update. Each recipient’s key was refused when used to open the other brief. |
| Testnet integration | Diana mode checks the two signed public cards against the configured role addresses and the registry before sealing. The browser and CLI can both open the file. |
| Automated checks | 15 Node tests and 4 Chromium scenarios passed, covering file download and import, a mobile viewport, incorrect keys, tampered ciphertext and invalid cards. A fresh clone confirmed that the pre-push hook allows a passing push and blocks one with a failing test. [GitHub Actions run](https://github.com/AvProgramm/SplitBrief/actions/runs/46574996022) |

Code and tests are on [`main`](https://github.com/AvProgramm/SplitBrief/commits/main/).

## Try it now

Run `npm ci` and `npm run dev` from the repo with Node.js 24. Select **Rehearse → Run sample handoff** for a quick check. To try the full download and import flow, use **Compose** and **Open a brief**. In two separate browser profiles, have IT and Support each generate their own **Demo keys**. Give the sender both public cards. The sender seals one file, then each recipient opens that same file with their own private seed. [Full demo instructions](README.md#run-the-browser-handoff)

## What’s still open

The category, description and implementation text are ready to paste into the project form. [Submission packet](SUBMISSION.md)

- **Live Diana demo.** Tests used simulated registry responses. Register the two testnet recipients, fill in their public addresses, add the signed public cards and verify that both recipients can open the same live-mode bundle. Record the registration receipts. [Testnet handover](handovers/testnet.md)
- **Demo rehearsal.** Try the existing app on an actual phone and desktop, and add screenshots or a short clip to the team tracker. [Interface handover](handovers/interface.md)
- **Fest submission.** Confirm team registration, record the demo, and add the video, cover, repository and testnet addresses to the project page. [QA and submission handover](handovers/qa-submission.md)

Claim a role and post your evidence or blocker in the [team tracker](jkb.md).
