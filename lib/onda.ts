export const limitar = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mezclar = (a: number, b: number, t: number) => a + (b - a) * t
/** Lleva x del tramo [a, b] a [0, 1] con entrada y salida suaves. */
export const tramo = (x: number, a: number, b: number) => {
  const t = limitar((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
