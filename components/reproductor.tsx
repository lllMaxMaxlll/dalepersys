'use client'

import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { scroll, sinMovimiento } from '@/lib/scroll'

export type Tema = { id: string; nombre: string; con: string; tinta: string }

const abierto = 'ellipse(120vw 120vh at 50% 50%)'
const cerrado = 'ellipse(0vw 0vh at 50% 50%)'
const finito = 'ellipse(120vw 1vh at 50% 50%)'

/** El video se abre como un párpado. */
export function Reproductor({ tema, alCerrar }: { tema: Tema | null; alCerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const cerrando = useRef(false)

  useEffect(() => {
    const d = ref.current
    if (!tema || !d) return
    d.showModal()
    cerrando.current = false
    scroll.lenis?.stop()
    if (!sinMovimiento()) d.animate({ clipPath: [cerrado, finito, abierto], offset: [0, 0.4, 1] }, { duration: 800, easing: 'cubic-bezier(.7,0,.2,1)' })
  }, [tema])

  const cerrar = async () => {
    const d = ref.current
    if (!d || cerrando.current) return
    cerrando.current = true
    if (!sinMovimiento())
      await d
        .animate({ clipPath: [abierto, finito, cerrado], offset: [0, 0.6, 1] }, { duration: 550, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' })
        .finished.catch(() => {})
    d.close()
    d.getAnimations().forEach((a) => a.cancel())
  }

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        cerrar()
      }}
      // Un segundo Escape seguido lo cierra el navegador sin avisar antes.
      onClose={() => {
        scroll.lenis?.start()
        alCerrar()
      }}
      aria-label={tema?.nombre}
      style={{ '--tinta': tema?.tinta } as React.CSSProperties}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-[var(--tinta)] p-4 text-negro backdrop:bg-transparent open:flex md:p-8"
    >
      {tema && (
        <div className="flex min-h-0 w-full flex-col gap-4 md:gap-6">
          <div className="flex items-start justify-between gap-4">
            <p className="font-tapa text-[clamp(2.4rem,7vw,6rem)] leading-none">{tema.nombre}</p>
            <button type="button" onClick={cerrar} className="boton !bg-negro !text-white">
              <X className="size-5" /> Cerrar
            </button>
          </div>
          <div className="grid min-h-0 flex-1 place-items-center">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${tema.id}?rel=0&autoplay=1&playsinline=1`}
              title={tema.nombre}
              className="aspect-video max-h-full w-full max-w-[calc((100dvh-11rem)*16/9)] border-0 bg-black"
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </dialog>
  )
}
