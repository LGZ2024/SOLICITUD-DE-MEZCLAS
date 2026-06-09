export function sanitizeFields (data, allowedFields) {
  const filtered = {}
  for (const field of allowedFields) {
    if (data[field] !== undefined) filtered[field] = data[field]
  }
  return filtered
}
