'use client'

import { useEffect, useRef } from 'react'

/** Renglón de afiche: la letra crece hasta ocupar todo el ancho de su columna. */
export function Linea({ children, className = '' }: { children: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const medir = () => {
      const el = ref.current
      const col = el?.parentElement
      if (!el || !col) return
      el.style.fontSize = '100px'
      // offsetWidth ignora las rotaciones del afiche.
      el.style.fontSize = `${(9950 / el.offsetWidth).toFixed(2)}cqw`
    }
    medir()
    document.fonts.ready.then(medir)
  }, [children])

  return (
    <span className="block [container-type:inline-size]">
      <span
        ref={ref}
        className={`renglon block w-max whitespace-nowrap ${className}`}
        style={{ fontSize: `${(165 / children.length).toFixed(1)}cqw` }}
      >
        {children}
      </span>
    </span>
  )
}
