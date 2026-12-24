/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: [
      'react-icons',
      '@heroicons/react',
      '@fortawesome/free-solid-svg-icons',
      'react-bootstrap',
    ],
  },
  outputFileTracingIncludes: {
    '/api/locations': ['./data/india-locations.json'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
        ],
      },
    ]
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /bootstrap\.min\.css\.map$/,
      use: 'null-loader',
    })
    return config
  },
}

export default nextConfig
