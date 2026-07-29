import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Disabled so the per-card render-count badges (Topic 11: useShallow) show
  // exact render counts during the live demo. React StrictMode intentionally
  // double-invokes renders in development, which would make the counters jump
  // by two and obscure the useShallow re-render comparison.
  reactStrictMode: false,
};

export default nextConfig;
