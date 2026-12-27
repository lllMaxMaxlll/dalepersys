'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Pause, Play } from 'lucide-react'
import { scroll, sinMovimiento } from '@/lib/scroll'
import { useEscena } from '@/lib/use-escena'

const RPM33 = 200 // grados por segundo a velocidad normal

/** Vinilo que se puede agarrar y scratchear con el audio real de un set. */
export function Bandeja({ tapa, clave, frenado }: { tapa: string; clave: string; frenado: boolean }) {
  const caja = useRef<HTMLDivElement>(null)
  const disco = useRef<HTMLDivElement>(null)
  const etiqueta = useRef<HTMLDivElement>(null)
  const [motor, setMotor] = useState(false)
  const est = useRef({
    ang: 0,
    vel: 0,
    motor: false,
    agarrado: false,
    ultimo: 0,
    pendiente: 0,
    ctx: null as AudioContext | null,
    nodo: null as AudioWorkletNode | null,
  })

  // Cambiar de tema es un backspin: el disco gira hacia atrás y vuelve con otra etiqueta.
  useEffect(() => {
    if (sinMovimiento() || !etiqueta.current) return
    const tw = gsap.fromTo(
      etiqueta.current,
      { rotation: 420, scale: 0.86 },
      { rotation: 0, scale: 1, duration: 0.9, ease: 'power4.out' },
    )
    return () => {
      tw.progress(1).kill()
    }
  }, [clave])

  useEffect(() => {
    const e = est.current
    return () => {
      e.ctx?.close()
      e.ctx = null
      e.nodo = null
    }
  }, [])

  // Con un video abierto el disco se calla.
  useEffect(() => {
    if (!frenado) return
    est.current.motor = false
    setMotor(false)
  }, [frenado])

  const prenderAudio = async () => {
    const e = est.current
    if (e.ctx) {
      e.ctx.resume()
      return
    }
    try {
      const ctx = new AudioContext()
      e.ctx = ctx
      const [datos] = await Promise.all([
        fetch('/set.mp3').then((r) => r.arrayBuffer()),
        ctx.audioWorklet.addModule('/plato.worklet.js'),
      ])
      const audio = (await ctx.decodeAudioData(datos)).getChannelData(0).slice()
      const nodo = new AudioWorkletNode(ctx, 'plato', { numberOfInputs: 0, outputChannelCount: [2] })
      nodo.port.postMessage({ audio }, [audio.buffer])
      nodo.connect(ctx.destination)
      e.nodo = nodo
    } catch {
      // Sin audio el disco igual gira.
    }
  }

  useEscena(caja, ({ dt, caja: r }) => {
    const e = est.current
    if (!disco.current || dt <= 0) return
    const fuera = r.bottom < 0 || r.top > window.innerHeight
    if (fuera && e.motor) {
      e.motor = false
      setMotor(false)
    }
    if (e.agarrado) {
      e.vel += (e.pendiente / dt - e.vel) * 0.55
      e.ang += e.pendiente
      e.pendiente = 0
    } else {
      // Al soltar, el motor lo retoma o el plato frena solo.
      const meta = e.motor ? RPM33 : 0
      e.vel += (meta - e.vel) * Math.min(1, dt * (e.motor ? 5 : 2.6))
      if (Math.abs(e.vel) < 1) e.vel = 0
      e.ang += e.vel * dt + (e.motor ? 0 : scroll.v * 0.35)
    }
    e.nodo?.port.postMessage({ vel: fuera ? 0 : e.vel / RPM33 })
    disco.current.style.transform = `rotate(${e.ang}deg)`
  })

  const angulo = (ev: React.PointerEvent) => {
    const r = caja.current!.getBoundingClientRect()
    return (Math.atan2(ev.clientY - r.top - r.height / 2, ev.clientX - r.left - r.width / 2) * 180) / Math.PI
  }

  const soltar = () => {
    est.current.agarrado = false
  }

  return (
    <div>
      <div
        ref={caja}
        onPointerDown={(ev) => {
          ev.currentTarget.setPointerCapture(ev.pointerId)
          est.current.agarrado = true
          est.current.pendiente = 0
          est.current.ultimo = angulo(ev)
          prenderAudio()
        }}
        onPointerMove={(ev) => {
          const e = est.current
          if (!e.agarrado) return
          const a = angulo(ev)
          e.pendiente += ((a - e.ultimo + 540) % 360) - 180
          e.ultimo = a
        }}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        className="relative aspect-square w-full cursor-grab touch-pan-y select-none rounded-full active:cursor-grabbing"
      >
        <div ref={disco} className="vinilo absolute inset-0 rounded-full will-change-transform">
          <div ref={etiqueta} className="absolute inset-[27%] overflow-hidden rounded-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tapa} alt="" draggable={false} className="h-full w-full scale-[1.02] object-cover" />
          </div>
          <div className="absolute inset-[48.6%] rounded-full bg-tinta" />
        </div>
        <div className="brillo pointer-events-none absolute inset-0 rounded-full" />
      </div>
      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-base text-white/70 md:text-lg">Agarrá el disco y scratcheá.</p>
        <button
          type="button"
          aria-pressed={motor}
          onClick={() => {
            const e = est.current
            e.motor = !e.motor
            setMotor(e.motor)
            if (e.motor) prenderAudio()
          }}
          className="boton bg-white text-tinta hover:bg-rojo"
        >
          {motor ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current" />}
          {motor ? 'Frenar' : 'Soltar el set'}
        </button>
      </div>
    </div>
  )
}
