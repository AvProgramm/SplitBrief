import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { generateSealKeys, recipientOf, seal, envelopeToText } from '@qorechain/qoreseal'
import {
  chainId, maxBundleBytes, openBrief, parseBundle, readDecryptionSeed,
  sealForLocalDemo, serializeBundle, splitIncident,
} from '../src/bundle.mjs'

const source = JSON.parse(await readFile(new URL('../examples/incident.json', import.meta.url)))
const it = generateSealKeys(), support = generateSealKeys()
const recipients = { it: recipientOf(it), support: recipientOf(support) }
const bundle = await sealForLocalDemo(source, recipients)

test('preview is the exact allowlist for each role, even with extra input fields', async () => {
  const draft = { ...source, reference: '  CASE-23  ', system: '服务-π', internalNote: 'discard this' }
  const expected = splitIncident(draft)
  assert.equal(expected.it.reference, 'CASE-23')
  assert.deepEqual(Object.keys(expected.support), ['reference', 'nextUpdate', 'customerMessage'])
  assert.deepEqual(Object.keys(expected.it), ['reference', 'nextUpdate', 'system', 'recovery'])
  const file = parseBundle(serializeBundle(await sealForLocalDemo(draft, recipients)))
  assert.deepEqual(openBrief(file, 'it', it), expected.it)
  assert.deepEqual(openBrief(file, 'support', support), expected.support)
})

test('empty, missing, non-string and oversized inputs fail before sealing', () => {
  for (const value of [undefined, null, [], '  ', 'x'.repeat(4001)]) {
    assert.throws(() => splitIncident({ ...source, recovery: value }), /recovery/)
  }
  assert.equal(splitIncident({ ...source, recovery: 'x'.repeat(4000) }).it.recovery.length, 4000)
})

test('v1 import accepts the original CLI JSON and rejects incomplete, extended or oversized files', () => {
  assert.deepEqual(parseBundle(JSON.stringify(bundle)), bundle)
  for (const invalid of [null, [], { ...bundle, version: 2 }, { ...bundle, id: 'incident-title' },
    { ...bundle, system: 'extra metadata' }, { ...bundle, envelopes: { it: bundle.envelopes.it } }]) {
    assert.throws(() => parseBundle(JSON.stringify(invalid)), /Invalid/)
  }
  assert.throws(() => parseBundle('{'), /valid SplitBrief/)
  assert.throws(() => parseBundle(' '.repeat(maxBundleBytes + 1)), /limit/)
  assert.throws(() => parseBundle('π'.repeat(maxBundleBytes / 2 + 1)), /limit/)
  assert.throws(() => readDecryptionSeed('ab12'), /32-byte/)
})

test('reader refuses an over-disclosing payload even when it is correctly encrypted', () => {
  const data = { ...splitIncident(source).support, system: source.system }
  const bytes = seal({ chainId, purpose: 'splitbrief-support-v1', mode: 'hybrid',
    aad: new TextEncoder().encode(bundle.id), recipients: [recipientOf(support)],
    plaintext: new TextEncoder().encode(JSON.stringify(data)) })
  const file = { ...bundle, envelopes: { ...bundle.envelopes, support: envelopeToText(bytes) } }
  assert.throws(() => openBrief(file, 'support', support), /Unexpected fields/)
})
