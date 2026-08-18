/** Identity of an API/local record, whichever field the backend provided. */
export function getRecordId(record) {
  return record?.id || record?.user_id || record?.email
}

export function dedupeById(records = []) {
  const seen = new Set()

  return records.filter((record) => {
    const id = getRecordId(record)
    if (!id || seen.has(id)) return false
    seen.add(id)
    return true
  })
}

/** Case-insensitive match of a lowercased query against any of `values`. */
export function matchesSearchQuery(values, query) {
  if (!query) return true

  return values.filter(Boolean).some((value) => String(value).toLowerCase().includes(query))
}
