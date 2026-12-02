import path from "path";
import fs from "fs";

export function getDistPath(currentDir) {
  const candidateDistPaths = [
    path.resolve(currentDir, "../../sentrix-dashboard/dist"),
    path.resolve(currentDir, "../../../sentrix-dashboard/dist"),
    path.resolve(currentDir, "../../../../sentrix-dashboard/dist"),
    path.resolve(process.cwd(), "sentrix-dashboard/dist"),
    path.resolve(process.cwd(), "../sentrix-dashboard/dist"),
  ];
  for (const p of candidateDistPaths) {
    if (fs.existsSync(p) && fs.existsSync(path.join(p, "index.html"))) {
      console.log(`[Static] Found valid dashboard dist at: ${p}`);
      return p;
    }
  }
  console.warn(`[Static] Dashboard dist not found in candidates. Defaulting to: ${candidateDistPaths[0]}`);
  return candidateDistPaths[0];
}

export function getClientUrls() {
  const urls =
    process.env.CLIENT_URLS ||
    process.env.CLIENT_URL ||
    "https://localhost:5173,https://localhost:5174,https://sentrix.local,https://sentrix.local:4000,https://localhost:4000";
  return urls
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);
}

export function isDevDashboardOrigin(origin) {
  try {
    const { hostname, port } = new URL(origin);
    const isDashboardPort = !port || port === "4000" || port === "5173" || port === "5174" || port === "3000";
    const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1" || hostname.endsWith(".local") || hostname === "sentrix.local";
    const isPrivateLan =
      /^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
      /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
      /^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
      /^100\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname); // Tailscale CGNAT range

    return (
      isDashboardPort &&
      (isLocalhost || isPrivateLan)
    );
  } catch {
    return false;
  }
}
