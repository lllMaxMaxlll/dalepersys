import { ONDA } from './set-data'

export const limitar = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mezclar = (a: number, b: number, t: number) => a + (b - a) * t
/** Lleva x del tramo [a, b] a [0, 1] con entrada y salida suaves. */
export const tramo = (x: number, a: number, b: number) => {
  const t = limitar((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Alto (0 a 1) de una barra de volumen `a` cuando la transición va por `t`. El shader de fotos usa la misma cuenta. */
export const altoBarra = (t: number, a: number) => {
  const x = limitar(t * 1.75 - (1 - a) * 0.75)
  return x * x * (3 - 2 * x)
}

export const volumen = (i: number, n: number) =>
  ONDA[Math.min(ONDA.length - 1, Math.floor(((i + 0.5) / n) * ONDA.length))]

/** La transición de la casa: la forma de onda del set se abre desde el centro hasta tapar todo. */
export function dibujarOnda(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  color: string,
) {
  if (t <= 0) return
  ctx.fillStyle = color
  if (t >= 1) {
    ctx.fillRect(0, 0, w, h)
    return
  }
  const n = Math.max(24, Math.round(w / 24))
  const paso = w / n
  // Las barras arrancan separadas y se juntan al crecer.
  const ancho = paso * mezclar(0.45, 1, tramo(t, 0.15, 0.75)) + (t > 0.7 ? 1 : 0)
  for (let i = 0; i < n; i++) {
    const alto = altoBarra(t, volumen(i, n)) * h
    if (alto > 0) ctx.fillRect(i * paso + (paso - ancho) / 2, (h - alto) / 2, ancho, alto)
  }
}

/** Ajusta el lienzo a su tamaño en pantalla y devuelve las medidas en px CSS. */
export function ajustarLienzo(c: HTMLCanvasElement, topeDpr = 1.5) {
  const dpr = Math.min(topeDpr, window.devicePixelRatio || 1)
  const w = c.clientWidth
  const h = c.clientHeight
  const W = Math.round(w * dpr)
  const H = Math.round(h * dpr)
  if (c.width !== W || c.height !== H) {
    c.width = W
    c.height = H
  }
  return { w, h, dpr }
}
