'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { limitar, tramo } from '@/lib/onda'
import { DURACION, GOLPE } from '@/lib/set-data'
import { scroll, sinMovimiento } from '@/lib/scroll'

export type Cuadro = {
  /** Posición en el recorrido: 0 es la primera escena, 1 la segunda, y los decimales el paso entre ambas. */
  s: number
  seg: number
  dt: number
  /** Graves del set en este instante, de 0 a 1. */
  golpe: number
  /** Velocidad del scroll, de -2 a 2. */
  vel: number
  /** Puntero, de -1 a 1 con y hacia arriba. */
  px: number
  py: number
}
export type Motor = { cuadro: (c: Cuadro) => void; destruir: () => void }
export type Ayuda = { ir: (escena: number) => void; activa: number; sonido: boolean; alternarSonido: () => void }

export type Escena = {
  /** Si abre una sección, su ancla para el menú. */
  id?: string
  /** Pantallas de scroll hasta la escena siguiente. */
  largo?: number
  titulo: string
  clase?: string
  /** Foto que muestra la escena; sin WebGL ocupa el fondo. */
  imagen?: string
  contenido?: (a: Ayuda) => ReactNode
}

/**
 * Un mundo dibujado en un lienzo fijo que el scroll recorre de escena en escena.
 * Los textos son HTML común encima, y aparecen cuando el mundo llega a su escena.
 */
export function Recorrido({
  escenas,
  crear,
  menu,
  conVideo = true,
  respaldo,
}: {
  escenas: Escena[]
  crear: (lienzo: HTMLCanvasElement, video: HTMLVideoElement, alFallar: () => void) => Promise<Motor | null>
  menu: (a: Ayuda) => ReactNode
  conVideo?: boolean
  /** Imagen fija para equipos sin WebGL. */
  respaldo: string
}) {
  const raiz = useRef<HTMLElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const textos = useRef<(HTMLElement | null)[]>([])
  const [activa, setActiva] = useState(0)
  const [sonido, setSonido] = useState(false)
  const [plano, setPlano] = useState(false)
  const conSonido = useRef(false)

  // Inicio de cada escena, en pantallas.
  const inicios = escenas.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + (escenas[i - 1].largo ?? 1) : 0], [])
  const total = inicios[inicios.length - 1]

  useEffect(() => {
    const c = lienzo.current
    const v = video.current
    if (!c || !v) return
    const quieto = sinMovimiento()
    let motor: Motor | null = null
    let baja = false
    let ult = -1
    const est = { vel: 0, golpe: 0, px: 0, py: 0, tx: 0, ty: 0 }
    const mover = (e: PointerEvent) => {
      est.tx = (e.clientX / window.innerWidth) * 2 - 1
      est.ty = 1 - (e.clientY / window.innerHeight) * 2
    }
    window.addEventListener('pointermove', mover)
    if (!quieto && conVideo) v.play().catch(() => {})

    const cuadro = (seg: number, ms: number) => {
      const dt = Math.min(0.05, ms / 1000)
      const y = limitar(window.scrollY / window.innerHeight, 0, total)
      let i = inicios.length - 2
      while (i > 0 && inicios[i] > y) i--
      let s = i + limitar((y - inicios[i]) / (escenas[i].largo ?? 1))
      if (quieto) s = Math.round(s)
      const k = Math.min(1, dt * 7)
      est.vel += (limitar(scroll.v / 60, -2, 2) - est.vel) * k
      est.px += (est.tx - est.px) * k
      est.py += (est.ty - est.py) * k
      const bajo = v.paused ? 0 : (GOLPE[Math.min(GOLPE.length - 1, Math.floor((v.currentTime % DURACION) * 25))] ?? 0)
      est.golpe += (bajo - est.golpe) * Math.min(1, dt * (bajo > est.golpe ? 40 : 8))
      motor?.cuadro({ s, seg: quieto ? 5 : seg, dt, golpe: est.golpe, vel: est.vel, px: est.px, py: est.py })

      textos.current.forEach((el, n) => {
        if (!el) return
        const d = 1 - tramo(Math.abs(s - n), 0.16, 0.34)
        el.style.opacity = String(d)
        el.style.visibility = d > 0.02 ? 'visible' : 'hidden'
        el.style.setProperty('--d', String(limitar((s - n) * 3, -1, 1)))
      })
      const cual = Math.round(s)
      if (cual !== ult) {
        ult = cual
        setActiva(cual)
      }
      if (document.hidden && !v.paused && !conSonido.current) v.pause()
      else if (!document.hidden && v.paused && !quieto && conVideo) v.play().catch(() => {})
    }
    gsap.ticker.add(cuadro)
    crear(c, v, () => setPlano(true)).then(
      (m) => {
        if (baja) return m?.destruir()
        if (m) motor = m
        else setPlano(true)
      },
      (e) => {
        console.error(e)
        setPlano(true)
      },
    )
    return () => {
      baja = true
      gsap.ticker.remove(cuadro)
      window.removeEventListener('pointermove', mover)
      motor?.destruir()
    }
    // El mundo se arma una sola vez; escenas y crear son constantes del módulo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const ayuda: Ayuda = {
    activa,
    sonido,
    ir: (n) => {
      const y = inicios[n] * window.innerHeight
      const lejos = Math.abs(y - window.scrollY) / window.innerHeight
      if (escenas[n].id) history.pushState(null, '', `#${escenas[n].id}`)
      if (scroll.lenis) scroll.lenis.scrollTo(y, { duration: limitar(0.8 + lejos * 0.16, 1, 2.4), easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), force: true })
      else window.scrollTo(0, y)
    },
    alternarSonido: () => {
      const v = video.current
      if (!v) return
      v.muted = sonido
      conSonido.current = !sonido
      if (!sonido) v.play().catch(() => {})
      setSonido(!sonido)
    },
  }

  return (
    <>
      <header>{menu(ayuda)}</header>
      <main ref={raiz} className="relative" style={{ height: `${(total + 1) * 100}vh` }}>
        {escenas.map((e, i) => e.id && <span key={e.id} id={e.id} className="absolute left-0" style={{ top: `${inicios[i] * 100}vh` }} />)}
        <div className="escenario sticky top-0 h-svh overflow-hidden">
          {plano && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={escenas[activa].imagen ?? respaldo} alt="" className={`absolute inset-0 h-full w-full ${escenas[activa].imagen ? 'object-contain' : 'object-cover opacity-50'}`} />
          )}
          <canvas ref={lienzo} aria-hidden="true" className={`absolute inset-0 h-full w-full ${plano ? 'hidden' : ''}`} />
          <h1 className="sr-only">Dale Persys, DJ y productor de RKT de Neuquén, Argentina</h1>
          {escenas.map((e, i) => (
            <section
              key={i}
              ref={(el) => {
                textos.current[i] = el
              }}
              className={`texto ${e.clase ?? ''}`}
              style={{ visibility: i ? 'hidden' : undefined }}
            >
              <h2 className={plano && !e.imagen ? 'titulo-plano' : 'sr-only'}>{e.titulo}</h2>
              {e.contenido?.(ayuda)}
            </section>
          ))}
        </div>
      </main>
      <video ref={video} src="/movie-1.mp4" muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} className="pointer-events-none fixed left-0 top-0 size-px opacity-0" />
    </>
  )
}
