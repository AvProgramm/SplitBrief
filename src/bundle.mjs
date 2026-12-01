import { envelopeFromText, envelopeToText, open, seal } from '@qorechain/qoreseal'
import { resolveRecipient } from '@qorechain/qoreseal/network'

export const chainId = 'qorechain-diana'
const rest = 'https://api-testnet.qore.host'
const encoder = new TextEncoder()
const decoder = new TextDecoder('utf-8', { fatal: true })
const fieldLimits = { reference: 100, nextUpdate: 160, system: 200, recovery: 4000, customerMessage: 4000 }

function purpose(role) {
  if (role !== 'it' && role !== 'support') throw new Error('Choose it or support.')
  return `splitbrief-${role}-v1`
}

export function splitIncident(incident) {
  const values = Object.fromEntries(Object.entries(fieldLimits).map(([field, limit]) => {
    const value = incident?.[field]
    if (typeof value !== 'string' || !value.trim() || value.length > limit) {
      throw new Error(`${field} must contain 1 to ${limit} characters.`)
    }
    return [field, value.trim()]
  }))
  const shared = { reference: values.reference, nextUpdate: values.nextUpdate }
  return {
    it: { ...shared, system: values.system, recovery: values.recovery },
    support: { ...shared, customerMessage: values.customerMessage },
  }
}

async function buildBundle(incident, sealBrief) {
  const briefs = splitIncident(incident)
  const id = globalThis.crypto.randomUUID()
  const [it, support] = await Promise.all(['it', 'support'].map(async role => {
    const envelope = await sealBrief(role, {
      chainId,
      purpose: purpose(role),
      aad: encoder.encode(id),
      plaintext: encoder.encode(JSON.stringify(briefs[role])),
      mode: 'hybrid',
    })
    return envelopeToText(envelope)
  }))
  return { version: 1, id, envelopes: { it, support } }
}

export function sealForDiana(incident, recipients) {
  for (const role of ['it', 'support']) {
    const { address, card } = recipients[role] ?? {}
    if (typeof address !== 'string' || !/^qor1[023456789acdefghjklmnpqrstuvwxyz]+$/.test(address)
      || card?.address !== address || card?.chainId !== chainId) {
      throw new Error(`Provide the ${role} testnet address and its signed Diana recipient card.`)
    }
  }
  if (recipients.it.address === recipients.support.address) {
    throw new Error('IT and Support need distinct recipient addresses.')
  }
  return sealForRegisteredRecipients(incident, recipients)
}

async function sealForRegisteredRecipients(incident, recipients) {
  const [it, support] = await Promise.all([recipients.it, recipients.support].map(recipient =>
    resolveRecipient({ rest, chainId, address: recipient.address, card: recipient.card, mode: 'hybrid' })))
  return sealForLocalDemo(incident, { it, support })
}

export function sealForLocalDemo(incident, recipients) {
  const { it, support } = recipients
  if (it.mlkemPublicKey.length === support.mlkemPublicKey.length
    && it.mlkemPublicKey.every((byte, index) => byte === support.mlkemPublicKey[index])) {
    throw new Error('IT and Support need distinct encryption keys.')
  }
  return buildBundle(incident, (role, options) => seal({
    ...options, recipients: [recipients[role]],
  }))
}

export function openBrief(bundle, role, keys) {
  const expectedPurpose = purpose(role)
  if (bundle?.version !== 1 || typeof bundle.id !== 'string'
    || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(bundle.id)
    || typeof bundle.envelopes?.[role] !== 'string' || bundle.envelopes[role].length > 80000) {
    throw new Error('Invalid SplitBrief bundle.')
  }
  const plaintext = open({
    chainId,
    purpose: expectedPurpose,
    aad: encoder.encode(bundle.id),
    envelope: envelopeFromText(bundle.envelopes[role]),
    keys,
  })
  return JSON.parse(decoder.decode(plaintext))
}
