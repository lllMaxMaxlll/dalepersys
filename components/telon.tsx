'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ajustarLienzo, dibujarOnda } from '@/lib/onda'
import { scroll, sinMovimiento } from '@/lib/scroll'

/**
 * Los enlaces internos no recorren las escenas intermedias: la onda tapa la
 * pantalla con el color de la sección de destino, salta y se vuelve a abrir.
 */
export function Telon() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const lienzo = ref.current
    const ctx = lienzo?.getContext('2d')
    if (!lienzo || !ctx) return
    let tl: gsap.core.Timeline | null = null

    const alHacerClic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]')
      const destino = a && document.getElementById(a.hash.slice(1))
      if (!a || !destino || sinMovimiento()) return
      e.preventDefault()
      if (tl?.isActive()) return

      const color = destino.dataset.telon ?? '#0b090a'
      const estado = { t: 0 }
      const pintar = () => {
        const { w, h, dpr } = ajustarLienzo(lienzo)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, w, h)
        dibujarOnda(ctx, w, h, estado.t, color)
      }
      lienzo.style.visibility = 'visible'
      tl = gsap
        .timeline({
          onUpdate: pintar,
          onComplete: () => {
            lienzo.style.visibility = 'hidden'
          },
        })
        .to(estado, { t: 1, duration: 0.55, ease: 'power2.in' })
        .add(() => {
          const y = destino.getBoundingClientRect().top + window.scrollY
          if (scroll.lenis) scroll.lenis.scrollTo(y, { immediate: true, force: true })
          else window.scrollTo(0, y)
          history.pushState(null, '', a.hash)
          destino.focus({ preventScroll: true })
        })
        .to(estado, { t: 0, duration: 0.6, ease: 'power2.out' }, '+=0.08')
    }

    document.addEventListener('click', alHacerClic)
    return () => {
      document.removeEventListener('click', alHacerClic)
      tl?.kill()
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none invisible fixed inset-0 z-40 h-full w-full"
    />
  )
}
