# SplitBrief team handoff

**Pick one open role, add your GitHub handle to that row and follow its handover.** We have one editable incident and one encrypted file. IT can open the system name and recovery task. Support can open the approved customer message. Both get the incident reference and next update.

The team checkpoint is **Tuesday, 1 December 2026 at 16:00 Vietnam / 17:00 Malaysia (09:00 UTC)**. Link a PR, tested commit or public deliverable before then. A draft PR counts as visible progress. If blocked, write what you tried, who or what you need and your next step.

| Role | Owner | Status and next action | Evidence |
| --- | --- | --- | --- |
| Product logic and integration | Yash (@AvProgramm) | Complete. The sender exports one file. Separate IT and Support sessions can read their own fields, and both cross-role attempts fail. | [Role and file validation](https://github.com/AvProgramm/SplitBrief/commit/db95420dcc4765eb72e1d47e6408a93eb0369e60) · [Browser handoff](https://github.com/AvProgramm/SplitBrief/commit/77aed9b941994bfde9db0df0d80241905b11f58b) · [Workshop reader key](https://github.com/AvProgramm/SplitBrief/commit/cec71326e94eec1e27c113f0d0c5f7cb9742320d) · [Pre-push check](.githooks/pre-push) |
| [QoreChain testnet registration](handovers/testnet.md) | Unclaimed | Register the two Diana recipients and verify one shared file against the live registry. | Add your PR, both labelled addresses and public receipts here. |
| [Interface and demo experience](handovers/interface.md) | Unclaimed | Rehearse the existing browser app on desktop and phone. Fix any issue that would interrupt the demo. | Add your tested commit or PR, device and screenshots here. |
| [QA, video and submission](handovers/qa-submission.md) | Unclaimed | Create the fest project, collect the four registrations, test the release and record the demo. | Add your release commit, project page, cover and video here. |

The testnet role is on the critical path for the live recording. The interface and QA roles can start immediately with **Local demo keys**. The automated suite exercises the real QoreSeal crypto and uses fixture replies for the public Diana registry. The chain owner supplies the real registration receipts.

On 1 December, a fresh clone passed 15 Node tests and three Chromium scenarios. A Git push to a disposable local remote succeeded, and a second push containing a deliberately failing test was blocked. GitHub Actions independently passed the install, build and test run. [Verified run for this handoff](https://github.com/AvProgramm/SplitBrief/actions/runs/46572917115)

## Start a contribution

From a checkout of `main` with Node.js 24, run the following commands.

```sh
git switch -c team/your-role
npm ci
npx playwright install chromium
npm run hooks:install
npm run check
```

Use a branch name such as `team/diana`, `team/interface` or `team/submission`. Push your branch and link your PR in your own row. When working from a phone, open this file on GitHub, tap the pencil, enter your handle and use the option to propose a change on a new branch.

## Submission deadline

The project page locks on **2 December at 23:59 UTC**, or **3 December at 06:59 in Vietnam / 07:59 in Malaysia**. The QA handover contains the submission checklist and a 2 minute 15 second recording outline. [Fest start guide](https://build.qorechain.io/start) · [Official rules](https://build.qorechain.io/rules)
