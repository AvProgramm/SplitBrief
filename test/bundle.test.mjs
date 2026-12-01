import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { envelopeFromText, envelopeToText, generateSealKeys, recipientOf } from '@qorechain/qoreseal'
import { openBrief, sealForDiana, sealForLocalDemo } from '../src/bundle.mjs'

const incident = JSON.parse(await readFile(new URL('../examples/incident.json', import.meta.url), 'utf8'))
const it = generateSealKeys()
const support = generateSealKeys()
const recipients = { it: recipientOf(it), support: recipientOf(support) }
const bundle = JSON.parse(JSON.stringify(await sealForLocalDemo(incident, recipients)))

test('each recipient opens only the brief assigned to them', () => {
  assert.deepEqual(openBrief(bundle, 'support', support), {
    reference: incident.reference, nextUpdate: incident.nextUpdate, customerMessage: incident.customerMessage,
  })
  assert.deepEqual(openBrief(bundle, 'it', it), {
    reference: incident.reference, nextUpdate: incident.nextUpdate, system: incident.system, recovery: incident.recovery,
  })
  assert.throws(() => openBrief(bundle, 'it', support), { code: 'NOT_A_RECIPIENT' })
  assert.throws(() => openBrief(bundle, 'support', it), { code: 'NOT_A_RECIPIENT' })
  for (const field of ['reference', 'system', 'recovery', 'customerMessage']) {
    assert.ok(!JSON.stringify(bundle).includes(incident[field]))
  }
})

test('QoreSeal rejects ciphertext changes and envelopes moved between bundles', async () => {
  const changed = envelopeFromText(bundle.envelopes.it)
  changed[changed.length - 1] ^= 1
  assert.throws(() => openBrief({ ...bundle, envelopes: { ...bundle.envelopes, it: envelopeToText(changed) } }, 'it', it),
    { code: 'DECRYPTION_FAILED' })
  const other = await sealForLocalDemo(incident, recipients)
  assert.throws(() => openBrief({ ...other, envelopes: bundle.envelopes }, 'it', it),
    { code: 'DECRYPTION_FAILED' })
})

test('a single key cannot stand in for both recipients', () => {
  assert.throws(() => sealForLocalDemo(incident, { it: recipients.it, support: recipients.it }), /distinct/)
  const address = 'qor1test'
  const recipient = { address, card: { address, chainId: 'qorechain-diana' } }
  assert.throws(() => sealForDiana(incident, { it: recipient, support: recipient }), /distinct/)
})
