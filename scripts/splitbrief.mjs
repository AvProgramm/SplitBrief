import { readFile, writeFile } from 'node:fs/promises'
import { fromHex, sealKeysFromSeed } from '@qorechain/qoreseal'
import { openBrief, sealForDiana } from '../src/bundle.mjs'

const readJson = async path => JSON.parse(await readFile(path, 'utf8'))
const [command, ...args] = process.argv.slice(2)

async function main() {
  if (command === 'seal' && args.length === 4) {
    const [incidentPath, itCardPath, supportCardPath, outputPath] = args
    const [incident, it, support] = await Promise.all([
      readJson(incidentPath), readJson(itCardPath), readJson(supportCardPath),
    ])
    const bundle = await sealForDiana(incident, {
      it: { address: it.address, card: it },
      support: { address: support.address, card: support },
    })
    await writeFile(outputPath, JSON.stringify(bundle, null, 2) + '\n', { flag: 'wx', mode: 0o600 })
    console.log(`Wrote ${outputPath} for both registered recipients.`)
    return
  }
  if (command === 'open' && args.length === 3) {
    const [role, bundlePath, seedPath] = args
    const seed = (await readFile(seedPath, 'utf8')).trim()
    if (!/^[0-9a-f]{64}$/i.test(seed)) throw new Error('Expected a local 32-byte hex QoreSeal decryption seed.')
    const bytes = fromHex(seed)
    try {
      const brief = openBrief(await readJson(bundlePath), role, sealKeysFromSeed(bytes))
      console.log(JSON.stringify(brief, null, 2))
    } finally {
      bytes.fill(0)
    }
    return
  }
  throw new Error('Usage\n  splitbrief seal <incident.json> <it-card.json> <support-card.json> <bundle.json>\n  splitbrief open <it|support> <bundle.json> <local-decryption-seed-file>')
}

try {
  await main()
} catch (error) {
  console.error(error.code ?? error.message)
  process.exitCode = 1
}
