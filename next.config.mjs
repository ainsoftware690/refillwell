const server = process.env.VERCEL === "1" || process.argv.includes("start") || process.env.RW_SERVER === "1";
export default {
  ...(server ? { serverExternalPackages: ["@libsql/client"] } : { output: "export", pageExtensions:["tsx","ts","jsx"] }),
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { cpus: 2 },
};
