export const fieldLimits = Object.freeze({
  reference: 100, nextUpdate: 160, system: 200, recovery: 4000, customerMessage: 4000,
})

export const roleFields = Object.freeze({
  it: Object.freeze(['reference', 'nextUpdate', 'system', 'recovery']),
  support: Object.freeze(['reference', 'nextUpdate', 'customerMessage']),
})

function project(record, fields) {
  /** @type {Record<string, string>} */
  const result = {}
  for (const name of fields) {
    const value = record?.[name]
    if (typeof value !== 'string' || !value.trim() || value.length > fieldLimits[name]) {
      throw new Error(`${name} must contain 1 to ${fieldLimits[name]} characters.`)
    }
    result[name] = value.trim()
  }
  return result
}

export function splitIncident(incident) {
  return { it: project(incident, roleFields.it), support: project(incident, roleFields.support) }
}

export function readRoleBrief(record, role) {
  const fields = roleFields[role]
  const brief = project(record, fields)
  if (Object.keys(record).length !== fields.length) throw new Error('Unexpected fields in this brief.')
  return brief
}
