'use client'

import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { ajustarLienzo, dibujarOnda, limitar, mezclar, tramo } from '@/lib/onda'
import { DURACION, GOLPE, LETRAS, LOGO_ALTO, LOGO_ANCHO, LUCES } from '@/lib/set-data'
import { sinMovimiento } from '@/lib/scroll'
import { useEscena } from '@/lib/use-escena'

const ROJO = '#ff3324'
const FLASH = '#eef1f4'
const CAPAS = 7
// Punto de la panza de la P por donde entra la cámara, y el radio libre alrededor.
const ENTRADA = { x: 143, y: 292, r: 50 }

const rebote = (t: number) => {
  if (t <= 0) return 0
  if (t >= 1) return 1
  return 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2)
}

export function Hero() {
  const seccion = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const pie = useRef<HTMLDivElement>(null)
  const lineas = useRef<(HTMLSpanElement | null)[]>([])
  const [sonido, setSonido] = useState(false)
  const est = useRef({
    letras: [] as Path2D[],
    placa: null as Path2D | null,
    abre: -1,
    golpe: 0,
    mx: 0.35,
    my: 0.8,
    tx: 0.35,
    ty: 0.8,
  })

  useEffect(() => {
    const e = est.current
    e.letras = LETRAS.map((l) => new Path2D(l.d))

    // Las letras se perforan cuando hay video para mostrar detrás, o a lo sumo en 1,5 s.
    const abrir = () => {
      if (e.abre < 0) e.abre = performance.now() + 150
    }
    const v = video.current
    if (sinMovimiento()) {
      e.abre = -1e6
    } else if (v) {
      v.play().catch(() => {})
      if (v.readyState >= 3) abrir()
      else v.addEventListener('canplay', abrir, { once: true })
    }
    const tope = setTimeout(abrir, 1500)

    const mover = (ev: PointerEvent) => {
      if (ev.pointerType !== 'mouse') return
      e.tx = (0.5 - ev.clientX / window.innerWidth) * 2
      e.ty = (0.5 - ev.clientY / window.innerHeight) * 2
    }
    window.addEventListener('pointermove', mover)
    return () => {
      clearTimeout(tope)
      v?.removeEventListener('canplay', abrir)
      window.removeEventListener('pointermove', mover)
    }
  }, [])

  useEscena(seccion, ({ p, caja, dt }) => {
    const c = lienzo.current
    const v = video.current
    const ctx = c?.getContext('2d')
    if (!c || !v || !ctx) return
    const e = est.current
    const { w, h, dpr } = ajustarLienzo(c)

    // El video solo corre mientras se ve, y baja el volumen al salir.
    const visible = caja.bottom > 0 && p < 1
    if (!sinMovimiento()) {
      if (visible && v.paused) v.play().catch(() => {})
      else if (!visible && !v.paused) v.pause()
    }
    v.volume = 1 - tramo(p, 0.8, 1)

    // Golpe y color de luz salen del propio video, por eso late a tempo aunque esté en silencio.
    const seg = v.currentTime % DURACION
    const bajo = v.paused ? 0 : (GOLPE[Math.min(GOLPE.length - 1, Math.floor(seg * 25))] ?? 0)
    e.golpe += (bajo - e.golpe) * Math.min(1, dt * (bajo > e.golpe ? 40 : 9))
    const luz = LUCES[Math.min(LUCES.length - 1, Math.floor(seg * 5))]
    const k = Math.min(1, dt * 6)
    e.mx += (e.tx - e.mx) * k
    e.my += (e.ty - e.my) * k

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, c.width, c.height)

    const zoom = tramo(p, 0, 0.45)
    if (p < 0.45) {
      const u = Math.min((w * 0.94) / LOGO_ANCHO, (h * 0.62) / LOGO_ALTO)
      const kMax = Math.hypot(w, h) / 2 / (ENTRADA.r * u)
      const esc = u * Math.exp(Math.log(kMax) * zoom) * (1 + e.golpe * 0.022 * (1 - zoom))
      const cx = w / 2
      const cy = h * 0.49
      const foco = tramo(p, 0, 0.3)
      const px = mezclar(cx + (ENTRADA.x - LOGO_ANCHO / 2) * u, cx, foco)
      const py = mezclar(cy + (ENTRADA.y - LOGO_ALTO / 2) * u, h / 2, foco)

      // Placa con las letras caladas.
      let placa = e.placa
      if (!placa) {
        const t = (performance.now() - e.abre) / 1000
        placa = new Path2D()
        placa.rect(-9000, -9000, 19000, 19000)
        LETRAS.forEach((l, i) => {
          const s = e.abre === -1 ? 0 : rebote(limitar((t - i * 0.075) / 0.42))
          if (s <= 0) return
          placa!.addPath(e.letras[i], new DOMMatrix([s, 0, 0, s, l.cx * (1 - s), l.cy * (1 - s)]))
        })
        if (e.abre !== -1 && t > LETRAS.length * 0.075 + 0.42) e.placa = placa
      }

      const fondo = (9 + e.golpe * 7) * (1 - zoom * 0.6)
      for (let i = CAPAS; i >= 0; i--) {
        const d = (i / CAPAS) * fondo
        const s = esc * dpr
        ctx.setTransform(
          s, 0, 0, s,
          (px - ENTRADA.x * esc) * dpr + e.mx * d * s,
          (py - ENTRADA.y * esc) * dpr + e.my * d * s,
        )
        if (i === 0) ctx.fillStyle = ROJO
        else {
          const f = mezclar(0.75, 0.22, i / CAPAS)
          ctx.fillStyle = `rgb(${luz.map((n) => Math.round(n * f)).join(' ')})`
        }
        ctx.fill(placa, 'evenodd')
      }
    }

    // La onda blanca tapa el video y entrega a la sección siguiente.
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    dibujarOnda(ctx, w, h, limitar((p - 0.76) / 0.22), FLASH)

    if (pie.current) {
      pie.current.style.opacity = String(1 - tramo(p, 0.02, 0.12))
      pie.current.style.visibility = p > 0.12 ? 'hidden' : 'visible'
    }
    // Cada línea del título entra comprimida y se estira a destiempo.
    lineas.current.forEach((l, i) => {
      if (!l) return
      const entra = tramo(p, 0.36 + i * 0.05, 0.54 + i * 0.05)
      l.style.opacity = String(limitar(entra * 4))
      // En vertical la letra va más grande y angosta para que «descansa» entre siempre.
      const ancho = w < h ? 8 : 50
      l.style.fontStretch = `${50 + entra * ancho + e.golpe * 10 * entra}%`
      l.style.transform = `translate3d(${(1 - entra) * (i % 2 ? 40 : -40)}%,0,0)`
    })
  })

  const alternarSonido = () => {
    const v = video.current
    if (!v) return
    v.muted = sonido
    if (!sonido) v.play().catch(() => {})
    setSonido(!sonido)
  }

  return (
    <section
      ref={seccion}
      id="hero"
      tabIndex={-1}
      data-telon={ROJO}
      className="relative h-[440vh] bg-rojo outline-none motion-reduce:h-svh"
    >
      <h1 className="sr-only">Dale Persys, DJ y productor de RKT</h1>
      <div className="sticky top-0 h-svh overflow-hidden">
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="auto"
          poster="/movie-poster.jpg"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src="/movie-1.mp4" type="video/mp4" />
        </video>

        <p className="titular absolute inset-0 flex flex-col items-center justify-center text-[14.5vw] landscape:text-[min(11.5vw,26vh)] text-white motion-reduce:hidden">
          {['La pista', 'no', 'descansa'].map((t, i) => (
            <span
              key={t}
              ref={(el) => {
                lineas.current[i] = el
              }}
              className="block whitespace-nowrap opacity-0"
            >
              {t}
            </span>
          ))}
        </p>

        <canvas ref={lienzo} aria-hidden="true" className="absolute inset-0 h-full w-full" />

        <div
          ref={pie}
          className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-5 text-tinta md:p-8"
        >
          <p className="max-w-[15rem] text-lg font-semibold leading-tight md:max-w-xs md:text-2xl">
            RKT, turreo y remixes bolicheros. Desde Argentina.
          </p>
          <button
            type="button"
            onClick={alternarSonido}
            aria-pressed={sonido}
            className="boton shrink-0 bg-tinta text-white hover:bg-white hover:text-tinta"
          >
            {sonido ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
            {sonido ? 'Silenciar' : 'Con sonido'}
          </button>
        </div>
      </div>
    </section>
  )
}
