import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { envelopeFromText, envelopeToText } from '@qorechain/qoreseal'
import { dianaFixture } from '../test-support/diana.mjs'

const home = 'http://127.0.0.1:4188'
const jsonFile = (name, value) => ({ name, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(value)) })
const seedFile = keys => ({ name: 'recipient.seed', mimeType: 'text/plain', buffer: Buffer.from(Buffer.from(keys.seed).toString('hex')) })

async function saveDownload(page, buttonName, output) {
  const next = page.waitForEvent('download')
  await page.getByRole('button', { name: buttonName, exact: true }).click()
  const download = await next
  await download.saveAs(output)
  return output
}

async function createIdentity(page, role, info) {
  await page.goto(home)
  await page.getByRole('button', { name: 'Demo keys', exact: true }).click()
  await page.getByLabel('Your role').selectOption(role)
  await page.getByRole('button', { name: /Generate .* keys/ }).click()
  const card = await saveDownload(page, 'Download public card', info.outputPath(role + '.public.json'))
  const seed = await saveDownload(page, 'Download private seed', info.outputPath(role + '.seed'))
  await page.getByRole('button', { name: 'Open a brief', exact: true }).click()
  return { card, seed }
}

async function openFiles(page, role, bundle, seed) {
  await page.getByLabel('Incident bundle', { exact: true }).setInputFiles(bundle)
  await page.getByLabel('Decryption seed', { exact: true }).setInputFiles(seed)
  await page.getByLabel('Brief to open').selectOption(role)
  await page.getByRole('button', { name: 'Open selected brief' }).click()
}

test('one browser download works in independent IT and Support profiles, on mobile and in the CLI', async ({ browser, page: sender }, info) => {
  const itContext = await browser.newContext()
  const supportContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true })
  const requests = []
  for (const context of [sender.context(), itContext, supportContext]) {
    context.on('request', r => requests.push({ url: r.url(), method: r.method(), data: r.postData() }))
  }
  const it = await itContext.newPage(), support = await supportContext.newPage()
  try {
    const [itFiles, supportFiles] = await Promise.all([createIdentity(it, 'it', info), createIdentity(support, 'support', info)])
    await sender.goto(home)
    const marker = 'internal-demo-system-73'
    const wording = 'Customers can sign in again after 17:30.'
    await sender.getByLabel('Affected system').fill(marker)
    await sender.getByLabel('Approved customer message').fill(wording)
    await expect(sender.getByRole('region', { name: 'IT preview' })).toContainText(marker)
    await expect(sender.getByRole('region', { name: 'Support preview' })).not.toContainText(marker)
    await sender.getByLabel('IT public card').setInputFiles(itFiles.card)
    await sender.getByLabel('Support public card').setInputFiles(supportFiles.card)
    await sender.getByRole('button', { name: 'Seal both briefs' }).click()
    const path = await saveDownload(sender, 'Download bundle', info.outputPath('incident.bundle.json'))
    const file = JSON.parse(await readFile(path, 'utf8'))
    expect(Object.keys(file).sort()).toEqual(['envelopes', 'id', 'version'])
    expect(JSON.stringify(file)).not.toContain(marker)
    expect(JSON.stringify(file)).not.toContain(wording)

    await openFiles(support, 'support', path, supportFiles.seed)
    const supportContent = support.getByRole('region', { name: 'Support brief' })
    await expect(supportContent).toContainText(wording)
    await expect(supportContent).not.toContainText(marker)
    expect(await support.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy()
    await support.getByLabel('Brief to open').selectOption('it')
    await expect(supportContent).toHaveCount(0)
    await support.getByRole('button', { name: 'Open selected brief' }).click()
    await expect(support.getByRole('alert')).toContainText('NOT_A_RECIPIENT')

    await openFiles(it, 'it', path, itFiles.seed)
    await expect(it.getByRole('region', { name: 'IT brief' })).toContainText(marker)
    await it.getByLabel('Brief to open').selectOption('support')
    await it.getByRole('button', { name: 'Open selected brief' }).click()
    await expect(it.getByRole('alert')).toContainText('NOT_A_RECIPIENT')

    const cli = execFileSync(process.execPath, ['scripts/splitbrief.mjs', 'open', 'support', path, supportFiles.seed], { encoding: 'utf8' })
    expect(JSON.parse(cli)).toEqual({ reference: 'DEMO-42', nextUpdate: '16:00 MYT', customerMessage: wording })

    const changed = envelopeFromText(file.envelopes.support)
    changed[changed.length - 1] ^= 1
    file.envelopes.support = envelopeToText(changed)
    await openFiles(support, 'support', jsonFile('changed.json', file), supportFiles.seed)
    await expect(support.getByRole('alert')).toContainText('DECRYPTION_FAILED')
    await expect(supportContent).toHaveCount(0)
    await sender.getByLabel('Incident reference').fill('DEMO-43')
    await expect(sender.getByRole('button', { name: 'Download bundle' })).toHaveCount(0)

    for (const request of requests.filter(r => !r.url.startsWith('blob:'))) {
      expect(new URL(request.url).origin).toBe(home)
      expect(request.method).toBe('GET')
      expect(request.data).toBeNull()
      expect(request.url).not.toContain(marker)
    }
  } finally {
    await itContext.close()
    await supportContext.close()
  }
})

test('Diana browser flow verifies signed cards against pinned addresses and only requests public keys', async ({ page }, info) => {
  const { it, cards, directory, responses } = dianaFixture()
  const reads = []
  await page.route(/\/assets\/diana-recipients-[^/]+\.json$/, route => route.fulfill({ json: directory }))
  await page.route('https://api-testnet.qore.host/**', route => {
    const request = route.request()
    expect(request.method()).toBe('GET')
    expect(request.postData()).toBeNull()
    const resource = request.url().split('/pqc/v1/')[1]
    expect(responses.has(resource)).toBeTruthy()
    reads.push(resource)
    return route.fulfill({ json: responses.get(resource), headers: { 'access-control-allow-origin': '*' } })
  })
  await page.goto('/')
  await page.getByLabel('Key source').selectOption('diana')
  await page.getByLabel('IT public card').setInputFiles(jsonFile('it.json', cards.it))
  await page.getByLabel('Support public card').setInputFiles(jsonFile('wrong.json', cards.it))
  await page.getByRole('button', { name: 'Seal both briefs' }).click()
  await expect(page.getByRole('alert')).toContainText('matching')
  expect(reads).toHaveLength(0)
  await expect(page.getByRole('button', { name: 'Download bundle' })).toHaveCount(0)

  await page.getByLabel('Support public card').setInputFiles(jsonFile('support.json', cards.support))
  await page.getByRole('button', { name: 'Seal both briefs' }).click()
  const path = await saveDownload(page, 'Download bundle', info.outputPath('diana-fixture.bundle.json'))
  expect(new Set(reads).size).toBe(4)
  await page.getByRole('button', { name: 'Open a brief', exact: true }).click()
  await openFiles(page, 'it', path, seedFile(it.keys))
  await expect(page.getByRole('region', { name: 'IT brief' })).toContainText('lab-sso-03')
})

test('an unconfigured Diana directory cannot silently produce a local demo download', async ({ page }) => {
  const { cards } = dianaFixture()
  await page.route(/\/assets\/diana-recipients-[^/]+\.json$/, route => route.fulfill({ json: { it: null, support: null } }))
  await page.goto('/')
  await page.getByLabel('Key source').selectOption('diana')
  await page.getByLabel('IT public card').setInputFiles(jsonFile('it.json', cards.it))
  await page.getByLabel('Support public card').setInputFiles(jsonFile('support.json', cards.support))
  await page.getByRole('button', { name: 'Seal both briefs' }).click()
  await expect(page.getByRole('alert')).toContainText('set both addresses')
  await expect(page.getByRole('button', { name: 'Download bundle' })).toHaveCount(0)
})


test('a phone-sized rehearsal opens both sample briefs locally and rejects both cross-role reads', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const registryRequests = []
  page.on('request', request => {
    if (new URL(request.url()).origin !== home) registryRequests.push(request.url())
  })
  await page.goto(home)
  await page.getByRole('button', { name: 'Rehearse', exact: true }).click()
  await expect(page.getByRole('status')).toHaveCount(0)
  await page.getByRole('button', { name: 'Run sample handoff' }).click()
  await expect(page.getByRole('status')).toContainText('Both attempts to open the other brief were refused.')
  const it = page.getByRole('region', { name: 'IT rehearsal brief' })
  const support = page.getByRole('region', { name: 'Support rehearsal brief' })
  await expect(it).toContainText('lab-sso-03')
  await expect(it).not.toContainText('Approved customer message')
  await expect(support).toContainText('Approved customer message')
  await expect(support).not.toContainText('lab-sso-03')
  expect(registryRequests).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy()
})
