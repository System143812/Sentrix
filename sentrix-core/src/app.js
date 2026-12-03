import cookieParser from "cookie-parser";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import router from "./routes/main.route.js";
import { notFound, errorHandler } from "./middlewares/error.middleware.js";
import { handleViteProxy } from "./lib/proxy.js";
import jwt from "jsonwebtoken";
import path from "path";
import fs from "fs";
import { getDistPath } from "./lib/path.util.js";
import { fileURLToPath } from "url";
import {
  isUserRateLimited,
  isRequestRateLimited,
  isRequestAuthorized,
} from "./modules/security/security.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "sentrix-secret";

function getClientUrls() {
  const urls =
    process.env.CLIENT_URLS ||
    process.env.CLIENT_URL ||
    "https://localhost:5173,https://localhost:5174,https://sentrix.local,https://sentrix.local:4000,https://localhost:4000";
  return urls
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);
}

function isDevDashboardOrigin(origin) {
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

function createCorsOrigin(clientUrls) {
  return (origin, callback) => {
    if (!origin || clientUrls.includes(origin) || isDevDashboardOrigin(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origin ${origin} is not allowed by CORS.`));
  };
}

function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );

  const clientUrls = getClientUrls();
  app.use(
    cors({
      origin: createCorsOrigin(clientUrls),
      credentials: true,
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    }),
  );

  app.use(express.json({ limit: "500mb" }));
  app.use(express.urlencoded({ extended: false, limit: "500mb" }));
  app.use(cookieParser());

  // Serve built dashboard static files directly (MUST be before security middleware)
  const staticDistPath = getDistPath(__dirname);
  if (fs.existsSync(staticDistPath) && fs.existsSync(path.join(staticDistPath, "index.html"))) {
    console.log(`[Static] Mounting express.static for: ${staticDistPath}`);
    app.use(express.static(staticDistPath));
  }

  app.use(async (req, res, next) => {
    try {
      const path = req.path.toLowerCase();

      // Absolute top bypass for static assets and frontend routes
      const isStaticAsset =
        path.startsWith("/assets/") ||
        path.endsWith(".js") ||
        path.endsWith(".css") ||
        path.endsWith(".ico") ||
        path.endsWith(".png") ||
        path.endsWith(".jpg") ||
        path.endsWith(".svg") ||
        path.endsWith(".json") ||
        path === "/" ||
        path === "/index.html";

      if (!path.startsWith("/api") && path !== "/health" && !path.startsWith("/trust") && isStaticAsset) {
        return next();
      }

      // Pre-auth: Try to identify the user if a token is present
      const authHeader = req.headers.authorization || "";
      const token = (authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null) || req.cookies?.sentrix_token;

      if (token) {
        try {
          const decoded = jwt.verify(token, JWT_SECRET);
          if (decoded && !(await isUserRateLimited(decoded))) {
            req.user = decoded;
          }
        } catch (err) {
          // Token invalid or expired, proceed as guest for now
        }
      }

      if (await isRequestRateLimited(req)) {
        return res.status(403).json({ success: false, message: "Blocked" });
      }

      if (!path.startsWith("/api") && path !== "/health" && !path.startsWith("/trust")) {
        return next();
      }

      // Ensure we check for both the raw path and the /api prefixed path
      const isOpenPath =
        path.includes("/auth/login") ||
        path.includes("/auth/logout") ||
        path.includes("/auth/register") ||
        path.includes("/auth/me") ||
        path.includes("/health") ||
        path.includes("/trust");

      if (path === "/health" || path === "/api/health") {
        return res.send(`
          <!DOCTYPE html>
          <html lang="en">
            <head>
              <title>Sentrix | Connection Authorized</title>
              <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0">
              <link rel="preconnect" href="https://fonts.googleapis.com">
              <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
              <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
              <style>
                :root {
                  --ink: #172033;
                  --line: #d9e1ee;
                  --mist: #f5f7fb;
                  --ocean: #0f766e;
                  --slate-500: #64748b;
                  --slate-700: #334155;
                  --slate-900: #0f172a;
                  --white: #ffffff;
                  --font-ui: "Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
                }
                * { box-sizing: border-box; }
                body {
                  font-family: var(--font-ui);
                  display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0;
                  background: var(--mist); color: var(--ink); text-align: center;
                  padding: 24px;
                  -webkit-font-smoothing: antialiased;
                }
                .wrapper {
                  display: flex; flex-direction: column; align-items: center; gap: 1.5rem;
                  max-width: 400px; width: 100%;
                }
                .card {
                  background: var(--white); padding: 3rem 2.5rem; border: 1px solid var(--line);
                  box-shadow: 0 20px 40px -12px rgba(15, 23, 42, 0.08);
                  width: 100%; border-radius: 1rem;
                  animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
                }
                @keyframes slideUp {
                  from { opacity: 0; transform: translateY(16px); }
                  to { opacity: 1; transform: translateY(0); }
                }
                h1 { font-size: 1.5rem; margin: 0 0 0.625rem 0; font-weight: 800; letter-spacing: -0.02em; color: var(--slate-900); }
                .icon {
                  display: inline-grid; place-items: center; width: 56px; height: 56px;
                  border-radius: 50%; background: #f0fdf4; color: var(--ocean);
                  border: 1px solid #dcfce7; margin: 0 0 1.25rem 0;
                }
                p { font-size: 0.9375rem; color: var(--slate-500); line-height: 1.6; margin: 0; }
                .card-footer-link {
                  display: inline-flex; align-items: center; gap: 0.5rem;
                  font-size: 0.875rem; font-weight: 600; color: var(--slate-700);
                  text-decoration: none; transition: color 160ms ease;
                  margin-top: 1.5rem;
                }
                .card-footer-link span {
                  display: inline-block;
                  transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
                }
                .card-footer-link:hover { color: var(--ocean); }
                .card-footer-link:hover span { transform: translateX(-4px); }
              </style>
            </head>
            <body>
              <div class="wrapper">
                <div class="card">
                  <div class="icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="m9 12 2 2 4-4"></path></svg>
                  </div>
                  <h1>Ready to go!</h1>
                  <p>Connection authorized successfully. You can now access the Sentrix Dashboard over your secure local network.</p>
                  <div>
                    <a href="/" class="card-footer-link"><span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg></span> Go back to Dashboard</a>
                  </div>
                </div>
              </div>
            </body>
          </html>
        `);
      }

      if (isOpenPath) return next();

      if (await isRequestAuthorized(req)) return next();

      console.warn(`[SECURITY] Unauthorized access attempt to: ${req.method} ${req.originalUrl} from IP: ${req.ip}`);
      res.status(403).json({ success: false, message: "Unauthorized" });
    } catch (error) {
      console.error("[SECURITY] Middleware error:", error);
      res.status(403).json({ success: false, message: "Failed" });
    }
  });

  if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
  }

  const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many authentication attempts. Please try again later.",
    },
  });

  app.use("/api/auth", authRateLimiter);

  app.use((req, res, next) => {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
      const requestedWith = req.get("X-Requested-With");
      if (requestedWith !== "XMLHttpRequest") {
        return res.status(403).json({
          success: false,
          message: "Missing required request headers.",
        });
      }
    }
    next();
  });

  app.use("/", router);
  app.use(handleViteProxy);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export default createApp;
