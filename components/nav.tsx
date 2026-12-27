const links = [
  ['Sobre mí', '#sobre-mi'],
  ['Música', '#musica'],
  ['Fotos', '#fotos'],
  ['Contacto', '#contacto'],
]

/** Un pedazo de cinta de papel pegado arriba de todo. */
export function Nav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex justify-center md:top-5">
      <nav aria-label="Principal" className="cinta pointer-events-auto flex -rotate-1 items-center px-4 md:px-6">
        <a href="#hero" aria-label="Dale Persys, volver al inicio" className="hidden px-3 py-2 sm:block">
          <span className="logo-mascara block h-6 w-14 bg-current" />
        </a>
        {links.map(([t, h]) => (
          <a key={h} href={h} className="px-2.5 py-3 text-[15px] font-bold underline-offset-4 hover:underline hover:decoration-[3px] sm:px-4">
            {t}
          </a>
        ))}
      </nav>
    </header>
  )
}
