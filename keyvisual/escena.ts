// El key visual usa el mismo motor que el sitio, con un cuadro fijo.
import type { Motor } from '@/components/recorrido'
import { crearLaser } from '@/lib/laser-gl'
const cuadro = { seg: 5, dt: 0.016, vel: 0, px: 0, py: 0 }
async function mostrar(m: Motor | null, s: number, golpe: number) {
  for (let i = 0; i < 8; i++) {
    m!.cuadro({ ...cuadro, s, golpe })
    await new Promise((r) => setTimeout(r, 120))
  }
  await document.fonts.ready
  document.title += ' ok'
}
const lienzo = document.querySelector('canvas')!
const pase = { figura: 'logo', color: [0.1, 1, 0.22] as [number, number, number], fondo: '/foto-6.jpg' }
crearLaser(lienzo, null, [pase, pase], { base: '../public' }).then((m) => mostrar(m, 0, 1))
