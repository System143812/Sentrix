import { describe, it, expect } from "vitest";
import request from "supertest";
import fs from "fs";
import path from "path";
import createApp from "../../../src/app.js";

const app = createApp();

// Find actual built asset filenames dynamically to prevent hash mismatch
const assetsDir = path.resolve(process.cwd(), "../sentrix-dashboard/dist/assets");
let cssAsset = "index-PsQImkdc.css";
let jsAsset = "index-DXiPyKkS.js";

try {
  if (fs.existsSync(assetsDir)) {
    const files = fs.readdirSync(assetsDir);
    const foundCss = files.find(f => f.startsWith("index-") && f.endsWith(".css"));
    const foundJs = files.find(f => f.startsWith("index-") && f.endsWith(".js"));
    if (foundCss) cssAsset = foundCss;
    if (foundJs) jsAsset = foundJs;
  }
} catch {}

describe("Server Accessibility & Endpoint Verification", () => {
  it("GET /health returns 200 OK and authorized HTML page", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.text).toContain("Ready to go!");
  });

  it("GET /api/trust/metadata returns 200 OK with CA fingerprint", async () => {
    const res = await request(app).get("/api/trust/metadata");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty("fingerprintSha256");
  });

  it("GET /trust returns 200 OK with Trust Center HTML", async () => {
    const res = await request(app).get("/trust");
    expect(res.status).toBe(200);
    expect(res.text).toContain("Sentrix Trust Center");
  });

  it("GET / serves the dashboard static files or fallback successfully", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.text).toContain("html");
  });

  it(`GET /assets/${cssAsset} returns 200 OK with stylesheet content`, async () => {
    const res = await request(app).get(`/assets/${cssAsset}`);
    expect(res.status).toBe(200);
    expect(res.header["content-type"]).toContain("css");
  });

  it(`GET /assets/${jsAsset} returns 200 OK with JavaScript content`, async () => {
    const res = await request(app).get(`/assets/${jsAsset}`);
    expect(res.status).toBe(200);
    expect(res.header["content-type"]).toMatch(/javascript/);
  });

  it("GET /assets/nonexistent-bundle.js returns 404", async () => {
    const res = await request(app).get("/assets/nonexistent-bundle.js");
    expect(res.status).toBe(404);
  });

  it("GET /404 returns 404 status and branded 404 HTML page", async () => {
    const res = await request(app).get("/404");
    expect(res.status).toBe(404);
    expect(res.text).toContain("Page not found");
    expect(res.text).toContain("Sentrix");
  });

  it("GET /hjkhhjghghj returns 404 status and branded 404 HTML page", async () => {
    const res = await request(app).get("/hjkhhjghghj");
    expect(res.status).toBe(404);
    expect(res.text).toContain("Page not found");
  });

  it("GET /api/trust/nonexistent-route returns 404 status and JSON response", async () => {
    const res = await request(app).get("/api/trust/nonexistent-route");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it("GET /dashboard/clients deep route serves SPA index fallback correctly", async () => {
    const res = await request(app).get("/dashboard/clients");
    expect(res.status).toBe(200);
    expect(res.text).toContain("html");
  });
});
