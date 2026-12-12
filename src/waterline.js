// Distance in metres to the actual intersection of the static meshes and the
// lake. Rasterise just the waterline so open arches have undisturbed water.
export function waterline(meshes, level, size, span, centreZ) {
  const field = new Uint8Array(size * size).fill(255)
  const scale = size / span
  const origin = size / 2
  const bank = new Set(['cliffs', 'landscape', 'lakeshore', 'bridge', 'castle', 'western', 'eastern'])
  for (const mesh of meshes) {
    if (!bank.has(mesh.userData.area) || mesh.material.transparent) continue
    const geo = mesh.geometry
    if (!geo.boundingBox) geo.computeBoundingBox()
    if (geo.boundingBox.min.y > level || geo.boundingBox.max.y < level) continue
    const p = geo.attributes.position.array,
      ids = geo.index.array
    for (let j = 0; j < ids.length; j += 3) {
      let x0, z0
      for (let k = 0; k < 3; k++) {
        const a = ids[j + k] * 3,
          b = ids[j + ((k + 1) % 3)] * 3
        const h = p[a + 1] - level,
          v = p[b + 1] - level
        if (h > 0 === v > 0) continue
        const t = h / (h - v)
        const x = origin + (p[a] + (p[b] - p[a]) * t) * scale
        const z = origin + (p[a + 2] + (p[b + 2] - p[a + 2]) * t - centreZ) * scale
        if (x0 === undefined) {
          x0 = x
          z0 = z
          continue
        }
        const count = Math.max(1, Math.ceil(Math.max(Math.abs(x - x0), Math.abs(z - z0))))
        for (let s = 0; s <= count; s++) {
          const col = Math.floor(x0 + ((x - x0) * s) / count),
            row = Math.floor(z0 + ((z - z0) * s) / count)
          if (col >= 0 && col < size && row >= 0 && row < size) field[row * size + col] = 0
        }
        break
      }
    }
  }
  // Two chamfer passes at 5 units per texel. Saturation caps the range at
  // 51 texels, well beyond the wash and shadow bands.
  for (const step of [1, -1]) {
    const up = step * size
    for (let j = 1; j < size - 1; j++) {
      let i = step > 0 ? j * size + 1 : (size - j) * size - 2
      for (let x = 1; x < size - 1; x++, i += step)
        field[i] = Math.min(
          field[i],
          field[i - step] + 5,
          field[i - up] + 5,
          field[i - up - step] + 7,
          field[i - up + step] + 7,
        )
    }
  }
  return field
}
