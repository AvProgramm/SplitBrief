import {
  envelopeFromText, envelopeToText, fromHex, open, parseEnvelope, seal, sealKeysFromSeed,
} from '@qorechain/qoreseal'
import { resolveRecipient } from '@qorechain/qoreseal/network'
import { readRoleBrief, splitIncident } from './incident.mjs'

export { splitIncident } from './incident.mjs'
export const chainId = 'qorechain-diana'
export const maxBundleBytes = 170_000
const rest = 'https://api-testnet.qore.host'
const roles = ['it', 'support']
const encoder = new TextEncoder()
const decoder = new TextDecoder('utf-8', { fatal: true })
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

function purpose(role) {
  if (!roles.includes(role)) throw new Error('Choose it or support.')
  return `splitbrief-${role}-v1`
}

function exactKeys(value, names) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === names.length && names.every(name => Object.hasOwn(value, name))
}

function validateBundle(bundle) {
  if (!exactKeys(bundle, ['version', 'id', 'envelopes']) || bundle.version !== 1 ||
      typeof bundle.id !== 'string' || !uuid.test(bundle.id) || !exactKeys(bundle.envelopes, roles)) {
    throw new Error('Invalid SplitBrief v1 file.')
  }
  for (const role of roles) {
    const text = bundle.envelopes[role]
    if (typeof text !== 'string' || !text.startsWith('qoreseal:') || text.length > 80_000) {
      throw new Error('Invalid encrypted brief.')
    }
  }
  return bundle
}

export function serializeBundle(bundle) {
  return JSON.stringify(validateBundle(bundle), null, 2) + '\n'
}

export function parseBundle(text) {
  if (typeof text !== 'string' || text.length > maxBundleBytes || encoder.encode(text).length > maxBundleBytes) {
    throw new Error('Bundle exceeds the SplitBrief file limit.')
  }
  try {
    return validateBundle(JSON.parse(text))
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('Choose a valid SplitBrief JSON file.')
    throw error
  }
}

export function readDecryptionSeed(text) {
  const hex = text.trim()
  if (!/^[0-9a-f]{64}$/i.test(hex)) throw new Error('Choose a file containing a 32-byte hex QoreSeal decryption seed.')
  const bytes = fromHex(hex)
  try {
    return sealKeysFromSeed(bytes)
  } finally {
    bytes.fill(0)
  }
}

function buildBundle(briefs, recipients) {
  const { it, support } = recipients
  if (it.mlkemPublicKey.length === support.mlkemPublicKey.length &&
      it.mlkemPublicKey.every((byte, index) => byte === support.mlkemPublicKey[index])) {
    throw new Error('IT and Support need distinct encryption keys.')
  }
  const id = crypto.randomUUID()
  const envelopes = {}
  for (const role of roles) {
    envelopes[role] = envelopeToText(seal({
      chainId, purpose: purpose(role), aad: encoder.encode(id), mode: 'hybrid',
      plaintext: encoder.encode(JSON.stringify(briefs[role])), recipients: [recipients[role]],
    }))
  }
  return { version: 1, id, envelopes }
}

// Keep the original public demo API and its synchronous validation errors.
export function sealForLocalDemo(incident, recipients) {
  return Promise.resolve(buildBundle(splitIncident(incident), recipients))
}

export function bindRecipientCards(directory, cards) {
  return Object.fromEntries(roles.map(role => [role, { address: directory?.[role], card: cards?.[role] }]))
}

export function sealForDiana(incident, recipients) {
  // Snapshot exactly the previewed fields before reading the network.
  const briefs = splitIncident(incident)
  for (const role of roles) {
    const { address, card } = recipients?.[role] ?? {}
    if (typeof address !== 'string' || !/^qor1[023456789acdefghjklmnpqrstuvwxyz]+$/.test(address) ||
        card?.address !== address || card?.chainId !== chainId) {
      throw new Error(`Provide the configured ${role} testnet address and its matching signed Diana card.`)
    }
  }
  if (recipients.it.address === recipients.support.address) throw new Error('IT and Support need distinct recipient addresses.')
  // Only the expected addresses are sent to the public registry.
  return Promise.all(roles.map(role => resolveRecipient({
    rest, chainId, address: recipients[role].address, card: recipients[role].card, mode: 'hybrid',
    fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(15000) }),
  }))).then(([it, support]) => buildBundle(briefs, { it, support }))
}

export function openBrief(bundle, role, keys) {
  const expectedPurpose = purpose(role)
  validateBundle(bundle)
  const envelope = envelopeFromText(bundle.envelopes[role])
  const { mode, entries } = parseEnvelope(envelope)
  if (mode !== 'hybrid' || entries.length !== 1) throw new Error('Each brief needs one hybrid recipient.')
  const plaintext = open({ chainId, purpose: expectedPurpose, aad: encoder.encode(bundle.id), envelope, keys })
  return readRoleBrief(JSON.parse(decoder.decode(plaintext)), role)
}
