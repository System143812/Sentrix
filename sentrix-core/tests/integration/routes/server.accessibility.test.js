import { describe, it, expect } from "vitest";
import request from "supertest";
import createApp from "../../../src/app.js";

const app = createApp();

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
    // Since sentrix-dashboard/dist is now built, GET / should return 200 OK with HTML content
    expect(res.status).toBe(200);
    expect(res.text).toContain("html");
  });

  it("GET /assets/index-zE1n3OMx.css returns 200 OK with stylesheet content", async () => {
    const res = await request(app).get("/assets/index-zE1n3OMx.css");
    expect(res.status).toBe(200);
    expect(res.header["content-type"]).toContain("css");
  });

  it("GET /assets/index-CWAfC092.js returns 200 OK with JavaScript content", async () => {
    const res = await request(app).get("/assets/index-CWAfC092.js");
    expect(res.status).toBe(200);
    expect(res.header["content-type"]).toMatch(/javascript/);
  });

  it("GET /assets/nonexistent-bundle.js returns 404", async () => {
    const res = await request(app).get("/assets/nonexistent-bundle.js");
    expect(res.status).toBe(404);
  });

  it("GET /dashboard/clients deep route serves SPA index fallback correctly", async () => {
    const res = await request(app).get("/dashboard/clients");
    expect(res.status).toBe(200);
    expect(res.text).toContain("html");
  });
});
