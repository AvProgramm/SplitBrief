# SplitBrief submission

## Paste into the project form

| Field | Value |
| --- | --- |
| Project name | SplitBrief |
| Category | Encrypted Apps |
| Repository | https://github.com/AvProgramm/SplitBrief |
| Licence | MIT |
| Kit used | QoreSeal (`@qorechain/qoreseal`) |

### Description

During an outage, IT needs recovery instructions and customer support needs approved wording. SplitBrief turns a single incident form into one encrypted file that both teams can receive. Each team’s key opens its own brief. Both teams get the incident reference and next update.

### How it’s made

SplitBrief uses React and TypeScript for the browser app and shares its incident and bundle logic with a Node.js CLI. The app filters the incident to each role’s fields before QoreSeal encrypts the two briefs separately using ML-KEM-1024 and X25519. Each brief is bound to its role and bundle ID. The browser performs encryption and decryption on the device. The Diana integration verifies signed recipient cards against the configured testnet addresses and public registry keys. The current public repo includes a working local demo and automated tests with simulated Diana registry responses.

## Submission assets

- [54-second demo video](https://raw.githubusercontent.com/AvProgramm/SplitBrief/main/submission/SplitBrief-demo.mp4). Shows a real browser run with local demo keys, one downloaded bundle, both successful reads and a cross-role refusal.
- [Cover image](https://raw.githubusercontent.com/AvProgramm/SplitBrief/main/submission/SplitBrief-cover.png). 1280 × 720 PNG.

## Finish the entry

- [ ] Create or update the SplitBrief project under **My space** using the text above. Team members need their own registration and must accept project invitations. Encrypted Apps also allows individual entries if you decide to enter solo.
- [ ] Add the real `qor1…` addresses the project uses once the two recipients have been registered and the live handoff verified. Record the public receipts in the tracker. [Diana setup](handovers/testnet.md)
- [ ] Add a public demo video of three minutes or less. The project guide also offers an automatically generated cover. [Fest start guide](https://build.qorechain.io/start)
- [ ] Open the repository, video and project page signed out. Fill in the entry before **2 December 2026 at 23:59 UTC**. [Official rules](https://build.qorechain.io/rules)

## Recording cues for the team

Aim for about 90 seconds. Show one fictional incident, then show the different previews for IT and Support. Download one encrypted file and open it as Support. Try the same key on the IT brief and show the refusal. Open the same file as IT and point out the recovery instructions. If you record with live Diana cards, include the public registration receipts. If you record the local workflow, label it **Local demo keys**.

Add the video link and commit you recorded to the [team tracker](jkb.md).
