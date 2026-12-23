import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

// the landing page, published to GitHub Pages under /moblog; it runs the app's own UI from ../app and ../src
const nextConfig = {
  output: "export",
  basePath: "/moblog",
  images: { unoptimized: true },
  devIndicators: false,
  turbopack: { root },
};

export default nextConfig;
