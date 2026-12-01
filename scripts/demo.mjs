import { readFile } from 'node:fs/promises'
import { generateSealKeys, recipientOf } from '@qorechain/qoreseal'
import { openBrief, sealForLocalDemo } from '../src/bundle.mjs'

const incident = JSON.parse(await readFile(new URL('../examples/incident.json', import.meta.url), 'utf8'))
const itKeys = generateSealKeys()
const supportKeys = generateSealKeys()
const bundle = await sealForLocalDemo(incident, {
  it: recipientOf(itKeys),
  support: recipientOf(supportKeys),
})
const sharedFile = JSON.stringify(bundle)

console.log('Local demo with generated keys')
console.log('Support opens one brief', openBrief(JSON.parse(sharedFile), 'support', supportKeys))
try {
  openBrief(JSON.parse(sharedFile), 'it', supportKeys)
  throw new Error('Support opened the IT brief.')
} catch (error) {
  if (error.code !== 'NOT_A_RECIPIENT' && error.code !== 'DECRYPTION_FAILED') throw error
  console.log('Support is refused access to IT’s brief', error.code)
}
console.log('IT opens the other brief', openBrief(JSON.parse(sharedFile), 'it', itKeys))
