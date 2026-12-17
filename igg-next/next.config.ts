import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // dev only: lets a browser on another computer in the office open the dev server by this machine's network address
  allowedDevOrigins: ['192.168.1.9'],
  // the photos' and logo's sizes in public/img carry a fingerprint of the file in their names (scripts/photos.mjs),
  // so a browser or the CDN can keep each one for a year: a changed photo gets a new name. The same goes for public/video
  async headers() {
    const headers = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
    return [{ source: '/img/:file', headers }, { source: '/video/:file', headers }];
  },
  // the clientele page used to live at /client-logos; old links and search results land on the new address
  async redirects() {
    return [{ source: '/client-logos', destination: '/clientele', permanent: true }];
  },
};

export default nextConfig;
