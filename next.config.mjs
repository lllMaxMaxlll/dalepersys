/** @type {import('next').NextConfig} */
const nextConfig = {
  // Sitio estático: `next build` deja todo en out/, listo para Cloudflare Pages.
  output: 'export',
  images: {
    unoptimized: true,
  },
}

export default nextConfig
