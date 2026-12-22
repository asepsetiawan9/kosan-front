import type { NextConfig } from 'next';
import { getBackendApiUrl } from './src/lib/server-api';

const nextConfig: NextConfig = {
  async rewrites() {
    const backendUrl = getBackendApiUrl();
    return [
      {
        source: '/api/admin/:path*',
        destination: '/api/proxy/admin/:path*',
      },
      {
        source: '/api/tenant/:path*',
        destination: '/api/proxy/tenant/:path*',
      },
      {
        source: '/storage/:path*',
        destination: `${backendUrl}/storage/:path*`,
      },
    ];
  },
};

export default nextConfig;
