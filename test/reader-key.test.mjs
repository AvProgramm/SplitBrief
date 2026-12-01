import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { generateMnemonic } from '@scure/bip39'
import { wordlist } from '@scure/bip39/wordlists/english.js'
import { deriveSealKeys, recipientOf } from '@qorechain/qoreseal'
import { openBrief, readDecryptionSeed, sealForLocalDemo } from '../src/bundle.mjs'
import { dianaFixture } from '../test-support/diana.mjs'

const mnemonic = generateMnemonic(wordlist)
const keys = deriveSealKeys({ mnemonic, index: 1 })
const { cards, support } = dianaFixture({ itKeys: keys })
const incident = JSON.parse(await readFile(new URL('../examples/incident.json', import.meta.url)))
const bundle = await sealForLocalDemo(incident, { it: recipientOf(keys), support: recipientOf(support.keys) })

async function files(t, account, publicCard) {
  const directory = await mkdtemp(join(tmpdir(), 'splitbrief-recipient-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const accountPath = join(directory, 'test-account.json')
  const cardPath = join(directory, 'test-card.json')
  const output = join(directory, 'test.seed')
  await writeFile(accountPath, account, { mode: 0o600 })
  await writeFile(cardPath, JSON.stringify(publicCard))
  const run = () => spawnSync(process.execPath, [
    'scripts/export-reader-key.mjs', accountPath, cardPath, output,
  ], { encoding: 'utf8' })
  return { output, run }
}

test('a current Workshop key opens the downloaded brief and existing seed files are preserved', async t => {
  const { output, run } = await files(t, JSON.stringify({ mnemonic, kemIndex: 1 }), cards.it)
  const first = run()
  assert.equal(first.status, 0, first.stderr)
  const seed = (await readFile(output, 'utf8')).trim()
  assert.match(seed, /^[0-9a-f]{64}$/)
  assert.ok(!first.stdout.includes(mnemonic) && !first.stdout.includes(seed))
  if (process.platform !== 'win32') assert.equal((await stat(output)).mode & 0o777, 0o600)
  const reader = readDecryptionSeed(seed)
  assert.equal(openBrief(bundle, 'it', reader).system, incident.system)
  assert.throws(() => openBrief(bundle, 'support', reader), { code: 'NOT_A_RECIPIENT' })
  assert.notEqual(run().status, 0)
  assert.equal((await readFile(output, 'utf8')).trim(), seed)
})

test('an older rotation or another recipient’s card cannot export a mismatched seed', async t => {
  for (const [kemIndex, card] of [[0, cards.it], [1, cards.support]]) {
    const { output, run } = await files(t, JSON.stringify({ mnemonic, kemIndex }), card)
    const result = run()
    assert.notEqual(result.status, 0)
    assert.match(result.stderr, /does not match/)
    await assert.rejects(stat(output), { code: 'ENOENT' })
  }
})

test('malformed private account JSON does not reach terminal output', async t => {
  const { output, run } = await files(t, mnemonic, cards.it)
  const result = run()
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /valid JSON/)
  assert.ok(!(result.stdout + result.stderr).includes(mnemonic.split(' ')[0] + ' ' + mnemonic.split(' ')[1]))
  await assert.rejects(stat(output), { code: 'ENOENT' })
})
