import { readFile, writeFile } from 'node:fs/promises'
import {
  bindRecipientCards, openBrief, parseBundle, readDecryptionSeed, sealForDiana, serializeBundle,
} from '../src/bundle.mjs'

const readJson = async path => JSON.parse(await readFile(path, 'utf8'))
const [command, ...args] = process.argv.slice(2)
const defaultDirectory = new URL('../config/diana-recipients.json', import.meta.url)

async function main() {
  if (command === 'seal' && (args.length === 4 || args.length === 5)) {
    const [incidentPath, itCardPath, supportCardPath, outputPath, directoryPath = defaultDirectory] = args
    const [incident, it, support, directory] = await Promise.all([
      readJson(incidentPath), readJson(itCardPath), readJson(supportCardPath), readJson(directoryPath),
    ])
    const bundle = await sealForDiana(incident, bindRecipientCards(directory, { it, support }))
    await writeFile(outputPath, serializeBundle(bundle), { flag: 'wx', mode: 0o600 })
    console.log(`Wrote ${outputPath} for both registered recipients.`)
    return
  }
  if (command === 'open' && args.length === 3) {
    const [role, bundlePath, seedPath] = args
    const bundle = parseBundle(await readFile(bundlePath, 'utf8'))
    const keys = readDecryptionSeed(await readFile(seedPath, 'utf8'))
    console.log(JSON.stringify(openBrief(bundle, role, keys), null, 2))
    return
  }
  throw new Error('Usage\n  splitbrief seal <incident.json> <it-card.json> <support-card.json> <bundle.json> [trusted-directory.json]\n  splitbrief open <it|support> <bundle.json> <local-decryption-seed-file>')
}

try {
  await main()
} catch (error) {
  console.error(error.code ?? error.message)
  process.exitCode = 1
}
