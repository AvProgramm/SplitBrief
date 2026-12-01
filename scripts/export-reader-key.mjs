import { open, readFile, unlink } from 'node:fs/promises'
import { deriveSealKeys, recipientCardFields, toHex } from '@qorechain/qoreseal'
import { chainId } from '../src/bundle.mjs'

async function readJson(path, description) {
  const text = await readFile(path, 'utf8')
  try {
    return JSON.parse(text)
  } catch {
    // A JSON parser error can quote part of a private account file.
    throw new Error(`The ${description} must be valid JSON.`)
  }
}

async function exportKey(accountPath, cardPath, outputPath) {
  const account = await readJson(accountPath, 'workshop account')
  const card = await readJson(cardPath, 'public recipient card')
  if (typeof account?.mnemonic !== 'string' || card?.version !== 1 ||
      card.chainId !== chainId || typeof card.address !== 'string') {
    throw new Error('Choose a Workshop 3 account and its Diana public recipient card.')
  }
  const index = account.kemIndex ?? 0
  if (!Number.isSafeInteger(index) || index < 0 || index > 0x7fffffff) {
    throw new Error('The workshop account has an invalid encryption key index.')
  }
  const keys = deriveSealKeys({ mnemonic: account.mnemonic, index })
  try {
    const fields = recipientCardFields({ chainId, address: card.address, keys })
    if (fields.mlkemKeySha3 !== card.mlkemKeySha3 || fields.x25519PublicKey !== card.x25519PublicKey) {
      throw new Error('The card does not match this account’s current encryption key. Check the role and key rotation.')
    }
    const file = await open(outputPath, 'wx', 0o600)
    try {
      await file.writeFile(toHex(keys.seed) + '\n', 'utf8')
    } catch (error) {
      await file.close()
      await unlink(outputPath)
      throw error
    }
    await file.close()
  } finally {
    keys.seed.fill(0)
    keys.mlkemSecretKey.fill(0)
    keys.x25519SecretKey.fill(0)
  }
}

try {
  const args = process.argv.slice(2)
  if (args.length !== 3) throw new Error('Usage: node scripts/export-reader-key.mjs <local-workshop-account.json> <public-card.json> <new-local.seed>')
  await exportKey(...args)
  console.log('Saved the recipient’s private decryption seed on this device.')
} catch (error) {
  console.error(error.code ?? error.message)
  process.exitCode = 1
}
