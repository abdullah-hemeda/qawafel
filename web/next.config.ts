import type { NextConfig } from 'next';

const config: NextConfig = {
  async redirects() {
    return [{ source: '/', destination: '/ar', permanent: false }];
  },
  images: { formats: ['image/avif', 'image/webp'] },
};

export default config;
