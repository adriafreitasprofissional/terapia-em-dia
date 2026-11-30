import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return ['/admin/clube','/admin/financeiro','/admin/sorteios'].map(source=>({
      source,
      destination:`https://www.magiaoriente.com.br${source}`,
      permanent:false,
    }));
  },
};

export default nextConfig;
