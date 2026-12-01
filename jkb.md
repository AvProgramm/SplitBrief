# SplitBrief team handoff

We are building one incident file for two recipients. IT opens the system name and recovery task. Support opens the approved customer message. Both can read the incident reference and next update.

**Team checkpoint — Tuesday, 1 December at 16:00 in Vietnam / 17:00 in Malaysia.** Put your GitHub handle in your row and link your work. A draft pull request, testnet receipt, accessible video or project-page link lets the rest of the team see progress before the merge. If blocked, add the blocker and what you need. Take any one unclaimed row.

| Role | Owner | What to deliver | Evidence |
| --- | --- | --- | --- |
| Product logic and integration | Yash (@AvProgramm) | One editable incident, two field lists, one versioned file, independent recipient reads and automated checks. | [Core and initial tests](https://github.com/AvProgramm/SplitBrief/commit/cae199512b20edf47b6c569c69f36d4b9544fe9c) |
| QoreChain registration | Unclaimed | Register distinct IT and Support recipients on Diana. Give the interface owner both public addresses and signed recipient cards. | Add your branch or PR and public explorer receipts here. |
| Interface and demo experience | Unclaimed | Make compose, preview, download and open easy to demonstrate on a laptop and phone. Use the shared bundle functions. | Add your PR, screenshots or demo URL here. |
| QA, video and submission | Unclaimed | Collect the four registrations, project-page link, public cover, video and verified kit evidence. Check all links signed out. | Add the project page, test results and video here. |

## Start working

Clone the repo, install Node.js 20.19+ and run these from its root. Choose a branch name that describes your role.

```sh
git switch -c team/your-role
npm ci
npm test
npm run demo
```

### QoreChain owner

1. Work through Part 1 of the official workshop using two new testnet accounts. Fund them with free test QOR. Register their ML-DSA-87 and ML-KEM-1024 keys, then check each signed recipient card.
2. Supply the two public role-to-address assignments separately from the card files. Keep each decryption seed on its recipient’s device. Public addresses, signed public cards and explorer links are safe handoff material. [Workshop 3](https://docs.qorechain.io/build-before-qday/workshop-3/)
3. Demonstrate both successful reads and one failed cross-role read on a bundle sealed against the live registry. Put the public transaction links and the tested commit in your PR.

### Interface owner

1. The fixture is in `examples/incident.json`. Use `splitIncident` for preview and the shared seal/open functions in `src/bundle.mjs`. Show both exact previews before the lead downloads.
2. Open the exact same download in two separate recipient sessions. A failed attempt must clear the previous plaintext. Show a useful message for a wrong key, changed file or invalid card.
3. Test the narrow phone layout, keyboard controls and download/import journey. Link your PR and proof in the table.

### QA and submission owner

1. Have all four members finish GitHub, X and QoreX testnet registration, then accept invitations. Create the fest project in Encrypted Apps and link this public repo.
2. From a clean checkout, confirm both intended reads, both wrong-key refusals, a tampered envelope refusal and live testnet card verification. Record a single working example in under three minutes.
3. Upload a 16:9 cover of at least 1200 × 675 pixels and at most 5 MB. Add the video, real project addresses, credits and actual kits used. Open all public links signed out. The project locks on **2 December 2026 at 23:59 UTC**, or **3 December at 06:59 in Vietnam / 07:59 in Malaysia**. [Fest start guide](https://build.qorechain.io/start) · [Eligibility and prizes](https://build.qorechain.io/prizes)
