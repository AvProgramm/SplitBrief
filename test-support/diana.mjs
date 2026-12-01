import { randomBytes } from 'node:crypto'
import { generateSealKeys, signRecipientCard } from '@qorechain/qoreseal'
import { addressFromPublicKey, classicalKeyFromPrivate, pqKeyFromSeed } from '@qorechain/qoresign'

// These throwaway accounts exist only in the test process. Registry responses
// are fixtures. Key generation, card signing, verification and sealing are real.
export function dianaFixture({ itKeys } = {}) {
  function account(keys = generateSealKeys()) {
    const classicalKey = classicalKeyFromPrivate(randomBytes(32))
    const address = addressFromPublicKey(classicalKey.publicKey, classicalKey.type).bech32
    const pqKey = pqKeyFromSeed(randomBytes(32))
    const card = signRecipientCard({ chainId: 'qorechain-diana', address, classicalKey, pqKey, keys })
    return { address, keys, card, signingPublicKey: pqKey.publicKey }
  }
  const it = account(itKeys), support = account()
  const responses = new Map()
  for (const recipient of [it, support]) {
    responses.set(`kem/${recipient.address}`, { found: true, key: { algorithm_id: 2,
      public_key: Buffer.from(recipient.keys.mlkemPublicKey).toString('base64') } })
    responses.set(`account/${recipient.address}`, { found: true, account: { algorithm_id: 1,
      possession_proven: true, public_key: Buffer.from(recipient.signingPublicKey).toString('base64') } })
  }
  return {
    it, support, responses,
    directory: { it: it.address, support: support.address },
    cards: { it: it.card, support: support.card },
  }
}
