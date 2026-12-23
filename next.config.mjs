// static HTML/CSS/JS in out/, served to Electron over the app:// protocol (lib/protocol.js)
const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  devIndicators: false,
};

export default nextConfig;
