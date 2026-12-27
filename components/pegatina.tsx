'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { moverMitades, rasgar } from '@/lib/papel'
import { scroll, sinMovimiento } from '@/lib/scroll'

type Opciones = { tinta?: string; alTapar: () => void }

/** Pega un afiche encima de todo, cambia lo que hay detrás y lo rasga. */
export function empapelar(o: Opciones) {
  window.dispatchEvent(new CustomEvent('empapelar', { detail: o }))
}

export function Pegatina() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const [a, b] = Array.from(el.children) as HTMLElement[]
    let tl: gsap.core.Timeline | null = null
    let vuelta = 0

    const correr = (e: Event) => {
      const { tinta, alTapar } = (e as CustomEvent<Opciones>).detail
      if (sinMovimiento()) return alTapar()
      if (tl?.isActive()) return
      const c = rasgar(101 + (vuelta++ % 5) * 37)
      ;([[a, c.izq], [b, c.der]] as const).forEach(([m, k]) => {
        const papel = m.firstElementChild as HTMLElement
        papel.style.clipPath = k.papel
        ;(papel.firstElementChild as HTMLElement).style.clipPath = k.tinta
        ;(papel.firstElementChild as HTMLElement).style.background = tinta ?? 'var(--flu-1)'
      })
      const s = { t: 0 }
      moverMitades(a, b, 0)
      // En la capa superior del navegador, para quedar también sobre el reproductor.
      el.showPopover()
      tl = gsap
        .timeline({ onComplete: () => el.hidePopover() })
        .fromTo(el, { scale: 1.35, rotation: 5, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.26, ease: 'power3.in' })
        .add(() => {
          alTapar()
          // Lo que se abre en la capa superior durante el salto queda debajo del afiche.
          el.hidePopover()
          el.showPopover()
        })
        .fromTo(document.querySelector('main'), { y: 7 }, { y: 0, duration: 0.3, ease: 'elastic.out(1,.3)', clearProps: 'transform' })
        .to(s, { t: 1, duration: 0.95, ease: 'power1.in', onUpdate: () => moverMitades(a, b, s.t) }, '-=0.12')
    }

    const alHacerClic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]')
      const destino = link && document.getElementById(link.hash.slice(1))
      if (!link || !destino) return
      e.preventDefault()
      empapelar({
        alTapar: () => {
          const extra = sinMovimiento() ? 0 : Number(destino.dataset.llegada ?? 0) * window.innerHeight
          const y = destino.getBoundingClientRect().top + window.scrollY + extra + 2
          if (scroll.lenis) scroll.lenis.scrollTo(y, { immediate: true, force: true })
          else window.scrollTo(0, y)
          history.pushState(null, '', link.hash)
          destino.focus({ preventScroll: true })
        },
      })
    }

    window.addEventListener('empapelar', correr)
    document.addEventListener('click', alHacerClic)
    return () => {
      window.removeEventListener('empapelar', correr)
      document.removeEventListener('click', alHacerClic)
      tl?.kill()
    }
  }, [])

  const mitad = (origen: string) => (
    <div className={`mitad absolute inset-0 ${origen}`}>
      <div className="h-full w-full bg-white">
        <div className="grid h-full w-full place-items-center">
          <span className="logo-mascara block aspect-[1000/412] w-[min(86vw,150vh)] bg-tinta" />
          <span className="papel" />
        </div>
      </div>
    </div>
  )

  return (
    <div ref={ref} popover="manual" aria-hidden="true" className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-clip border-0 bg-transparent p-0">
      {mitad('origin-[42%_100%]')}
      {mitad('origin-[58%_100%]')}
    </div>
  )
}
