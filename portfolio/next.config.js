/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'placehold.co' },
    ],
  },
  reactStrictMode: true,
  async headers() {
    return [{ source: '/r/:id', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Referrer-Policy', value: 'no-referrer' }] }];
  },
};

module.exports = nextConfig;

// Cloudflare bindings (R2 "REPORTS") during `next dev`
require('@opennextjs/cloudflare').initOpenNextCloudflareForDev();
