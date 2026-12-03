import https from "https";
import http from "http";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import express from "express";
import { get404Html } from "../middlewares/error.middleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VITE_DEV_SERVER = process.env.VITE_DEV_SERVER_URL || "https://localhost:5173";
import { getDistPath } from "./path.util.js";

const httpsAgent = new https.Agent({
  rejectUnauthorized: false,
});

export function handleViteProxy(req, res, next) {
  const url = req.originalUrl || req.url;
  if (
    url.startsWith("/api") ||
    url.startsWith("/health") ||
    url.startsWith("/trust") ||
    url.startsWith("/404") ||
    url.startsWith("/socket.io")
  ) {
    return next();
  }

  const distPath = getDistPath(__dirname);
  const hasDist = fs.existsSync(distPath) && fs.existsSync(path.join(distPath, "index.html"));

  // If built static dist exists, use Express static middleware correctly
  if (hasDist) {
    let pathname;
    try {
      const parsedUrl = new URL(url, "http://localhost");
      pathname = decodeURIComponent(parsedUrl.pathname);
    } catch {
      return res.status(400).send("Bad Request");
    }
    if (pathname === "/") pathname = "/index.html";
    const resolvedDistPath = path.resolve(distPath);
    const filePath = path.resolve(resolvedDistPath, "." + pathname);

    const isWithinDist = filePath === resolvedDistPath || filePath.startsWith(resolvedDistPath + path.sep);

    if (isWithinDist && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const staticHandler = express.static(resolvedDistPath);
      return staticHandler(req, res, next);
    } else {
      const isAssetRequest = pathname.startsWith("/assets/") || /\.(js|css|ico|png|jpg|svg|json|map|woff|woff2|ttf|eot)$/i.test(pathname);
      if (isAssetRequest) {
        return res.status(404).send("Not Found");
      }

      // SPA fallback for valid app routes / dashboard
      if (pathname === "/" || pathname === "/index.html" || pathname.startsWith("/dashboard")) {
        const indexPath = path.join(resolvedDistPath, "index.html");
        if (fs.existsSync(indexPath)) {
          return res.sendFile(indexPath);
        }
      }

      // Otherwise serve branded 404 page for unknown random routes (e.g. /hjkhhjghghj)
      return res.status(404).send(get404Html());
    }
  }

  // Otherwise, proxy to Vite dev server (development mode)
  const targetUrl = new URL(url, VITE_DEV_SERVER);
  const client = targetUrl.protocol === "https:" ? https : http;

  const proxyReq = client.request(
    targetUrl,
    {
      method: req.method,
      headers: {
        ...req.headers,
        host: "localhost:5173",
        "accept-encoding": "identity",
      },
      agent: targetUrl.protocol === "https:" ? httpsAgent : undefined,
    },
    (proxyRes) => {
      const headers = { ...proxyRes.headers };
      delete headers["content-encoding"];
      delete headers["content-length"];
      delete headers["transfer-encoding"];
      delete headers["content-security-policy"];
      delete headers["x-frame-options"];
      delete headers["x-content-type-options"];

      res.writeHead(proxyRes.statusCode, headers);
      proxyRes.pipe(res, { end: true });
    }
  );

  proxyReq.on("error", (err) => {
    console.error(`[Proxy] Error proxying to Vite dev server (${targetUrl.href}):`, err.message);
    res.status(502).send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Sentrix Dashboard Starting...</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #0f172a; color: #f8fafc; text-align: center; }
            .box { background: #1e293b; padding: 3rem 2rem; border-radius: 1.5rem; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3); max-width: 420px; }
            h2 { color: #38bdf8; margin-top: 0; font-size: 1.5rem; }
            p { color: #94a3b8; line-height: 1.6; }
            code { background: #334155; padding: 0.2rem 0.4rem; border-radius: 0.25rem; color: #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="box">
            <h2>Sentrix Dashboard</h2>
            <p>The frontend dev server (Vite) is not running on port 5173 yet.</p>
            <p>Please start the dashboard with <code>npm run dev</code> in sentrix-dashboard.</p>
          </div>
        </body>
      </html>
    `);
  });

  req.pipe(proxyReq, { end: true });
}
