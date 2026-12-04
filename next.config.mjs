/** @type {import('next').NextConfig} */
const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: isGitHubPages ? "/leadspark" : "",
  assetPrefix: isGitHubPages ? "/leadspark/" : "",
  images: { unoptimized: true },
};

export default nextConfig;
