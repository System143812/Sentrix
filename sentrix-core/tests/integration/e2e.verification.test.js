import { describe, it, expect, beforeAll, afterAll } from "vitest";
import https from "https";
import dns from "dns";
import createApp from "../../src/app.js";
import { getOrCreateServerCertificate, getRootCAMetadata } from "../../src/lib/cert-manager.js";

describe("Sentrix Secure LAN & Domain End-to-End Verification Suite", () => {
  let server;
  let port;
  let agent;

  beforeAll(async () => {
    const app = createApp();
    const ssl = await getOrCreateServerCertificate();
    server = https.createServer(ssl, app);
    await new Promise((resolve) => server.listen(0, resolve));
    port = server.address().port;

    const customLookup = (hostname, options, callback) => {
      if (typeof options === "function") {
        callback = options;
        options = {};
      }
      if (hostname === "sentrix.local") {
        const family = options.family || 4;
        if (options.all) {
          callback(null, [{ address: "127.0.0.1", family }]);
        } else {
          callback(null, "127.0.0.1", family);
        }
      } else {
        dns.lookup(hostname, options, callback);
      }
    };

    agent = new https.Agent({
      rejectUnauthorized: false,
      lookup: customLookup
    });
  });

  afterAll(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("1. Verifies Root CA & Server Certificate Generation", async () => {
    const meta = await getRootCAMetadata();
    expect(meta).toBeTypeOf("object");
    expect(meta.fingerprintSha256).toBeTypeOf("string");
    expect(meta.subject).include("Sentrix Root CA");
  });

  it("2. Verifies /health endpoint responds successfully over HTTPS via sentrix.local", async () => {
    const res = await new Promise((resolve, reject) => {
      https.get({
        hostname: "sentrix.local",
        port,
        path: "/health",
        agent
      }, (res) => {
        let body = "";
        res.on("data", chunk => body += chunk);
        res.on("end", () => resolve({ status: res.statusCode, body }));
      }).on("error", reject);
    });

    expect(res.status).toBe(200);
    expect(res.body).toContain("Ready to go!");
  });

  it("3. Verifies /api/trust/metadata returns CA public key fingerprint and validity via sentrix.local", async () => {
    const res = await new Promise((resolve, reject) => {
      https.get({
        hostname: "sentrix.local",
        port,
        path: "/api/trust/metadata",
        agent
      }, (res) => {
        let body = "";
        res.on("data", chunk => body += chunk);
        res.on("end", () => resolve({ status: res.statusCode, json: JSON.parse(body) }));
      }).on("error", reject);
    });

    expect(res.status).toBe(200);
    expect(res.json.success).toBe(true);
    expect(res.json.data.fingerprintSha256).toBeTypeOf("string");
  });

  it("4. Verifies Domain Routing (sentrix.local) serves Trust Center correctly", async () => {
    const res = await new Promise((resolve, reject) => {
      https.get({
        hostname: "sentrix.local",
        port: port,
        path: "/trust",
        agent
      }, (res) => {
        let body = "";
        res.on("data", chunk => body += chunk);
        res.on("end", () => resolve({ status: res.statusCode, body }));
      }).on("error", reject);
    });

    expect(res.status).toBe(200);
    expect(res.body).toContain("Sentrix Trust Center");
    expect(res.body).toContain("sentrix-root-ca.crt");
  });
});
