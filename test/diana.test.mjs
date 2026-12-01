import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { generateSealKeys, signRecipientCard } from '@qorechain/qoreseal'
import { addressFromPublicKey, classicalKeyFromPrivate, pqKeyFromSeed } from '@qorechain/qoresign'
import { bindRecipientCards, chainId, openBrief, sealForDiana, splitIncident } from '../src/bundle.mjs'

const incident = JSON.parse(await readFile(new URL('../examples/incident.json', import.meta.url)))

function account() {
  const classicalKey = classicalKeyFromPrivate(randomBytes(32))
  const address = addressFromPublicKey(classicalKey.publicKey, classicalKey.type).bech32
  const pqKey = pqKeyFromSeed(randomBytes(32))
  const keys = generateSealKeys()
  const card = signRecipientCard({ chainId, address, classicalKey, pqKey, keys })
  return { address, keys, card, signingPublicKey: pqKey.publicKey }
}

const it = account(), support = account()
const directory = { it: it.address, support: support.address }
const cards = { it: it.card, support: support.card }
const pinned = bindRecipientCards(directory, cards)

// Only the two public registry responses are fixtures. The SDK verifies the
// real signatures and performs the same hybrid seal/open as the live path.
function registry(t, missing = '') {
  const responses = new Map()
  for (const recipient of [it, support]) {
    const suffix = recipient.address
    responses.set(`kem/${suffix}`, { found: true, key: { algorithm_id: 2,
      public_key: Buffer.from(recipient.keys.mlkemPublicKey).toString('base64') } })
    responses.set(`account/${suffix}`, { found: true, account: { algorithm_id: 1,
      possession_proven: true, public_key: Buffer.from(recipient.signingPublicKey).toString('base64') } })
  }
  const requests = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(init?.method ?? 'GET', 'GET')
    assert.equal(init?.body, undefined)
    const base = 'https://api-testnet.qore.host/qorechain/pqc/v1/'
    assert.ok(url.startsWith(base))
    const route = url.slice(base.length)
    assert.ok(responses.has(route), 'Only registered public key lookup URLs are allowed.')
    requests.push(route)
    return Response.json(route === missing ? { found: false } : responses.get(route))
  })
  return requests
}

test('Diana adapter uses signed public cards, GET-only public lookups and a snapshot of the preview', async t => {
  const requests = registry(t)
  const edited = { ...incident }
  const sealing = sealForDiana(edited, pinned)
  edited.system = 'later change'
  const bundle = await sealing
  assert.deepEqual(openBrief(bundle, 'it', it.keys), splitIncident(incident).it)
  assert.deepEqual(openBrief(bundle, 'support', support.keys), splitIncident(incident).support)
  assert.deepEqual(requests.sort(), [`account/${it.address}`, `account/${support.address}`,
    `kem/${it.address}`, `kem/${support.address}`].sort())
})

test('swapped cards, missing pinned addresses and empty fields fail before any request', t => {
  const requests = registry(t)
  assert.throws(() => sealForDiana(incident, bindRecipientCards(directory, { it: support.card, support: it.card })), /matching/)
  assert.throws(() => sealForDiana(incident, bindRecipientCards({}, cards)), /configured/)
  assert.throws(() => sealForDiana({ ...incident, customerMessage: '' }, pinned), /customerMessage/)
  assert.equal(requests.length, 0)
})

test('a damaged ML-DSA signature prevents a bundle being returned', async t => {
  registry(t)
  const bad = structuredClone(cards)
  const sig = Buffer.from(bad.support.signature.pq.signature, 'base64')
  sig[0] ^= 1
  bad.support.signature.pq.signature = sig.toString('base64')
  await assert.rejects(sealForDiana(incident, bindRecipientCards(directory, bad)), { code: 'CARD_INVALID' })
})

test('unregistered recipient encryption key prevents export', async t => {
  registry(t, `kem/${support.address}`)
  await assert.rejects(sealForDiana(incident, pinned), { code: 'KEM_KEY_NOT_REGISTERED' })
})

test('missing registered signing key prevents export', async t => {
  registry(t, `account/${it.address}`)
  await assert.rejects(sealForDiana(incident, pinned), { code: 'CARD_INVALID' })
})
