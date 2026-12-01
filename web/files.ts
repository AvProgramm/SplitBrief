import { fromHex, generateSealKeys, toHex, validateMlkemPublicKey, validateX25519PublicKey } from '@qorechain/qoreseal'

export type Role = 'it' | 'support'
export const roleNames = { it: 'IT', support: 'Support' } as const
export const roles: Role[] = ['it', 'support']

export async function readLocalFile(file: File | null, limit: number) {
  if (!file) throw new Error('Choose the required file first.')
  if (!file.size || file.size > limit) throw new Error('This file is empty or exceeds the accepted size.')
  return file.text()
}

export function downloadText(name: string, text: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function createDemoIdentity(role: Role) {
  const keys = generateSealKeys()
  const publicCard = {
    format: 'splitbrief-demo-key-v1', role,
    mlkemPublicKey: toHex(keys.mlkemPublicKey), x25519PublicKey: toHex(keys.x25519PublicKey),
  }
  return { publicCard: JSON.stringify(publicCard, null, 2), seed: toHex(keys.seed) }
}

export function readDemoCard(text: string, role: Role) {
  const card = JSON.parse(text)
  if (card?.format !== 'splitbrief-demo-key-v1' || card.role !== role ||
      typeof card.mlkemPublicKey !== 'string' || typeof card.x25519PublicKey !== 'string') {
    throw new Error(`Choose the local demo public card for ${roleNames[role]}.`)
  }
  const mlkemPublicKey = fromHex(card.mlkemPublicKey)
  const x25519PublicKey = fromHex(card.x25519PublicKey)
  validateMlkemPublicKey(mlkemPublicKey)
  validateX25519PublicKey(x25519PublicKey)
  return { mlkemPublicKey, x25519PublicKey }
}

export function errorText(error: unknown) {
  if (error instanceof SyntaxError) return 'Choose a valid JSON file.'
  if (!(error instanceof Error)) return 'The operation failed.'
  const code = 'code' in error ? String(error.code) : ''
  if (code === 'NOT_A_RECIPIENT') return 'This key belongs to a different recipient. (NOT_A_RECIPIENT)'
  if (code === 'DECRYPTION_FAILED') return 'The brief could not be authenticated. (DECRYPTION_FAILED)'
  return code ? `${error.message} (${code})` : error.message
}
