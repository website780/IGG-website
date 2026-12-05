import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // 75 is the default; the full-width hero photos ask for 85
  images: { qualities: [75, 85] },
  // the clientele page used to live at /client-logos; old links and search results land on the new address
  async redirects() {
    return [{ source: '/client-logos', destination: '/clientele', permanent: true }];
  },
};

export default nextConfig;
