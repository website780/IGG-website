import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Brand logos are still served from the current site. Copy them into /public before launch.
    remotePatterns: [{ protocol: 'https', hostname: 'iggtechnology.com', pathname: '/supabase/storage/v1/object/public/**' }],
  },
};

export default nextConfig;
