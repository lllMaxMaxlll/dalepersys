import { limitar } from './onda'

// Azar con semilla: el mismo rasgado en el servidor, en el navegador y en cada visita.
const azar = (semilla: number) => () => {
  semilla = (semilla * 16807) % 2147483647
  return semilla / 2147483647
}

/** Borde de un rasgado vertical, en % de la hoja, y el mismo borde corrido para la fibra blanca del papel. */
function borde(semilla: number) {
  const r = azar(semilla)
  const n = 46
  const deriva = (r() - 0.5) * 22
  let x = 50 - deriva / 2
  const linea: [number, number][] = []
  const fibra: [number, number][] = []
  for (let i = 0; i <= n; i++) {
    x += deriva / n + (r() - 0.5) * 2.4
    x += (50 - x) * 0.04
    linea.push([x, (i / n) * 100])
    fibra.push([0.35 + r() * 1.5, 0])
  }
  return { linea, fibra }
}

const pts = (l: [number, number][]) => l.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')

/** Recortes de las dos mitades. `papel` incluye la fibra que asoma detrás de la tinta. */
export function rasgar(semilla: number) {
  const { linea, fibra } = borde(semilla)
  const izq = linea.map(([x, y], i): [number, number] => [x - fibra[i][0], y])
  const der = linea.map(([x, y], i): [number, number] => [x + fibra[(i * 7) % fibra.length][0] * 0.6, y])
  return {
    izq: { tinta: `polygon(0% 0%,${pts(izq)},0% 100%)`, papel: `polygon(0% 0%,${pts(linea)},0% 100%)` },
    der: { tinta: `polygon(100% 0%,${pts(der)},100% 100%)`, papel: `polygon(100% 0%,${pts(linea)},100% 100%)` },
  }
}

/** Mueve las mitades: primero se abren desde arriba, después cada una cae para su lado. */
export function moverMitades(izq: HTMLElement, der: HTMLElement, t: number) {
  const abre = limitar(t / 0.55)
  const a = abre * abre * (3 - 2 * abre)
  const cae = limitar((t - 0.38) / 0.62)
  const c = cae * cae
  izq.style.transform = `translate3d(${-c * 78}%,${c * 46}%,0) rotate(${-a * 13 - c * 20}deg)`
  der.style.transform = `translate3d(${c * 80}%,${c * 34}%,0) rotate(${a * 12 + c * 24}deg)`
}
