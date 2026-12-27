'use client'

import { useEffect, useState } from 'react'

const links = [
  { label: 'Sobre mí', id: 'sobre-mi' },
  { label: 'Música', id: 'musica' },
  { label: 'Fotos', id: 'fotos' },
  { label: 'Contacto', id: 'contacto' },
]

export function Nav() {
  const [activa, setActiva] = useState('')

  useEffect(() => {
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) setActiva(e.target.id)
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    document.querySelectorAll('main > section[id]').forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 md:top-5">
      <nav
        aria-label="Principal"
        className="pointer-events-auto flex items-center rounded-full border border-white/10 bg-tinta p-1 text-[13px] font-medium text-white md:text-sm"
      >
        <a href="#hero" aria-label="Dale Persys, volver al inicio" className="hidden px-4 py-2 sm:block">
          <span className="logo-mascara block h-5 w-12 bg-current" />
        </a>
        {links.map((l) => (
          <a
            key={l.id}
            href={`#${l.id}`}
            aria-current={activa === l.id ? 'true' : undefined}
            className="rounded-full px-3 py-2.5 transition-colors duration-300 hover:text-rojo aria-[current]:bg-white aria-[current]:text-tinta sm:px-4 md:py-2"
          >
            {l.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
