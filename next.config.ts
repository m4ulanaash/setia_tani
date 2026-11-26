import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Ada package-lock.json lain di C:\Users\m4ulanash (project terpisah),
  // jadi Turbopack salah menebak workspace root. Pin ke folder project ini.
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
