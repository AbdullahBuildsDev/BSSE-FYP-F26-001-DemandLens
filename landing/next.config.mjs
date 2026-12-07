/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",            // static site for Cloudflare Pages
  images: { unoptimized: true },
  trailingSlash: true,         // serve /services/ etc. as folders
};
export default nextConfig;
