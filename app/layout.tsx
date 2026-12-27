import type { Metadata, Viewport } from 'next'
import { Saira, Unbounded } from 'next/font/google'
import './globals.css'

const titulo = Unbounded({ variable: '--font-titulo', subsets: ['latin'] })
const texto = Saira({ variable: '--font-texto', subsets: ['latin'] })

const BASE_URL = 'https://dalepersys.com'
const TITLE = 'DALE PERSYS — RKT, Turreo y Remixes Bolicheros'
const DESCRIPTION =
  'DALE PERSYS — DJ y productor de RKT de Neuquén, Argentina. Sets bolicheros, remixes exclusivos y colaboraciones con la movida urbana. Puro perreo, pura pista.'

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'Dale Persys',
    'DJ RKT',
    'RKT',
    'turreo',
    'remixes bolicheros',
    'DJ Argentina',
    'DJ boliche',
    'música urbana argentina',
  ],
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: {
    title: TITLE,
    description:
      'DJ y productor de RKT de Neuquén, Argentina. Sets bolicheros, remixes exclusivos y la energía de la pista al límite.',
    type: 'website',
    url: '/',
    siteName: 'Dale Persys',
    locale: 'es_AR',
    images: [
      {
        url: '/og.jpg',
        width: 1200,
        height: 630,
        alt: 'Dale Persys — DJ de RKT en vivo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/og.jpg'],
  },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MusicGroup',
  name: 'Dale Persys',
  description: DESCRIPTION,
  url: BASE_URL,
  image: `${BASE_URL}/og.jpg`,
  genre: ['RKT', 'Turreo', 'Música urbana'],
  email: 'booking@dalepersys.com',
  sameAs: [
    'https://open.spotify.com/artist/1ovNq4y5Rd0pp4PKdxdc2y',
    'https://instagram.com/dale.persys',
  ],
}

export const viewport: Viewport = {
  themeColor: '#020403',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es"
      className={`${titulo.variable} ${texto.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  )
}
