import { open } from 'fs/promises'

const MAGIC_BYTES = {
  'image/jpeg': [0xFF, 0xD8, 0xFF],
  'image/png': [0x89, 0x50, 0x4E, 0x47],
  'image/gif': [0x47, 0x49, 0x46, 0x38],
  'image/webp': [0x52, 0x49, 0x46, 0x46],
  'application/pdf': [0x25, 0x50, 0x44, 0x46]
}

export async function validateMagicBytes (filepath, mimeType) {
  const expected = MAGIC_BYTES[mimeType]
  if (!expected) return true

  const fileHandle = await open(filepath, 'r')
  try {
    const { buffer } = await fileHandle.read({ length: expected.length })
    const header = new Uint8Array(buffer.slice(0, expected.length))
    const matches = expected.every((byte, i) => header[i] === byte)
    return matches
  } finally {
    await fileHandle.close()
  }
}
