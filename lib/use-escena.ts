import { useEffect, useRef, type RefObject } from 'react'
import { gsap } from 'gsap'
import { limitar } from './onda'
import { sinMovimiento } from './scroll'

type Cuadro = {
  /** Avance del scroll dentro de la escena, de 0 a 1. */
  p: number
  /** Posición de la escena respecto de la ventana. */
  caja: DOMRect
  /** Segundos desde el cuadro anterior. */
  dt: number
}

/** Llama a `dibujar` en cada cuadro mientras la escena está en pantalla. */
export function useEscena(ref: RefObject<HTMLElement | null>, dibujar: (c: Cuadro) => void) {
  const fn = useRef(dibujar)
  useEffect(() => {
    fn.current = dibujar
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const quieto = sinMovimiento()
    const cuadro = (_: number, ms: number) => {
      const caja = el.getBoundingClientRect()
      const largo = caja.height - window.innerHeight
      const p = quieto || largo <= 0 ? 0 : limitar(-caja.top / largo)
      fn.current({ p, caja, dt: Math.min(0.05, ms / 1000) })
    }
    const io = new IntersectionObserver(([e]) => {
      gsap.ticker.remove(cuadro)
      if (e.isIntersecting) gsap.ticker.add(cuadro)
      // Un último cuadro para que la escena quede en su extremo aunque el scroll haya sido un salto.
      else cuadro(0, 16)
    }, { rootMargin: '10% 0px' })
    io.observe(el)
    return () => {
      io.disconnect()
      gsap.ticker.remove(cuadro)
    }
  }, [ref])
}
