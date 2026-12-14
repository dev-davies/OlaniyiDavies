/**
 * Reads an image's width and height from its file header, without decoding
 * it. Covers the formats the site uses: JPEG, PNG, WebP, AVIF and SVG.
 *
 * Used at build time (vite.config.ts) to give blog images width/height
 * attributes, so the page doesn't jump as they load.
 */
export interface Dimensions {
  width: number
  height: number
}

const ascii = (bytes: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...bytes.subarray(start, start + length))

export function imageDimensions(bytes: Uint8Array): Dimensions | undefined {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)

  // PNG: IHDR is the first chunk
  if (ascii(bytes, 1, 3) === 'PNG') {
    return { width: view.getUint32(16), height: view.getUint32(20) }
  }

  // JPEG: walk the segments until a start-of-frame marker
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) return undefined
      const marker = bytes[offset + 1]!
      const isStartOfFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)
      if (isStartOfFrame) {
        return { height: view.getUint16(offset + 5), width: view.getUint16(offset + 7) }
      }
      offset += 2 + view.getUint16(offset + 2)
    }
    return undefined
  }

  // WebP: lossy (VP8), lossless (VP8L) or extended (VP8X)
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') {
    const chunk = ascii(bytes, 12, 4)
    if (chunk === 'VP8 ') {
      return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff }
    }
    if (chunk === 'VP8L') {
      const bits = view.getUint32(21, true)
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
    }
    if (chunk === 'VP8X') {
      const read24 = (at: number) => bytes[at]! | (bytes[at + 1]! << 8) | (bytes[at + 2]! << 16)
      return { width: read24(24) + 1, height: read24(27) + 1 }
    }
    return undefined
  }

  // AVIF (and HEIF): the "ispe" box holds the image size
  if (ascii(bytes, 4, 4) === 'ftyp') {
    for (let i = 8; i + 16 <= bytes.length; i++) {
      if (bytes[i] === 0x69 && ascii(bytes, i, 4) === 'ispe') {
        // box type, then 4 bytes of version/flags, then width and height
        return { width: view.getUint32(i + 8), height: view.getUint32(i + 12) }
      }
    }
    return undefined
  }

  // SVG: width/height attributes, else the viewBox
  const head = new TextDecoder().decode(bytes.subarray(0, 2048))
  const svg = head.match(/<svg[^>]*>/)?.[0]
  if (svg) {
    const width = svg.match(/\swidth="(\d+(?:\.\d+)?)(?:px)?"/)?.[1]
    const height = svg.match(/\sheight="(\d+(?:\.\d+)?)(?:px)?"/)?.[1]
    if (width && height) return { width: Math.round(+width), height: Math.round(+height) }
    const box = svg.match(/viewBox="[\d.\-]+[\s,]+[\d.\-]+[\s,]+([\d.]+)[\s,]+([\d.]+)"/)
    if (box) return { width: Math.round(+box[1]!), height: Math.round(+box[2]!) }
  }

  return undefined
}
