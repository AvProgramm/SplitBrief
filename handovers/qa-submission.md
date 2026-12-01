# QA, video and submission handover

Claim the QA row in the [team tracker](../jkb.md), create or locate the **Encrypted Apps** project in My space, and link the project page. You can set up the entry and rehearse the video while the chain owner registers the recipients.

## Check the release

1. On a fresh checkout of the commit you will record, run `npm ci`, `npx playwright install chromium` and `npm run check`. Save the commit and the test result. The automated Diana tests use signed cards and fixture registry replies. Get the live testnet receipts from the chain owner.
2. Take one exported file through four attempts. IT and Support can each read their own brief. Keeping the same recipient key and selecting the other role gives `NOT_A_RECIPIENT` in both directions. Confirm a changed encrypted brief fails authentication and clears earlier plaintext. The [browser test](../e2e/handoff.spec.mjs) contains a reproducible one-byte tamper case.
3. Rehearse once in local demo mode. Record the live Diana mode once both public cards and addresses are on the release commit. Label any local rehearsal accurately and keep wallet recovery words, reader seeds and sensitive file contents off camera.

## Two-minute recording

| Time | Show on screen |
| --- | --- |
| 0:00–0:20 | State the incident. IT needs recovery instructions while Support needs approved wording. |
| 0:20–0:55 | Edit the fictional incident, show the two previews and seal one file with the two public cards. |
| 0:55–1:30 | Open that same file as Support, then try the IT role with the Support key. Show the refusal. |
| 1:30–1:55 | Open the same file as IT. Point out the system name and recovery task. |
| 1:55–2:15 | Show the two public testnet recipients and explorer receipts. Link the repo and the exact commit. |

## Final project-page check

- [ ] All four members individually connected GitHub, X and QoreX on testnet and accepted their project invitations.
- [ ] The category is Encrypted Apps. The public GitHub repo, MIT licence, README, build-period commits and credits are visible.
- [ ] The entry has a project description and a short account of how it works. Select only the network features and kits demonstrated by the code.
- [ ] Upload a 16:9 JPG, PNG or WebP cover, at least 1200 × 675 pixels and no more than 5 MB.
- [ ] Add the video of at most three minutes and both real `qor1…` recipient addresses. Open the video and public repository signed out.
- [ ] Put the project-page URL, video URL, cover and release commit in your checkpoint row. Record which live checks passed and which remain open.

Post progress in [jkb.md](../jkb.md) by **1 December, 16:00 Vietnam / 17:00 Malaysia**. The fest locks the project on **2 December at 23:59 UTC**, which is **3 December at 06:59 in Vietnam / 07:59 in Malaysia**. The project page locks automatically. [Fest start guide](https://build.qorechain.io/start) · [Official rules](https://build.qorechain.io/rules)
