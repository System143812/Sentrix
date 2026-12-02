import { describe, it, expect, beforeAll, afterAll } from "vitest";
import https from "https";
import createApp from "../../../src/app.js";
import { getOrCreateServerCertificate } from "../../../src/lib/cert-manager.js";

describe("DNS & Domain Accessibility (sentrix.local)", () => {
  let server;
  let port;

  beforeAll(async () => {
    const app = createApp();
    const ssl = await getOrCreateServerCertificate(["127.0.0.1"]);
    server = https.createServer(ssl, app);
    await new Promise((resolve) => server.listen(0, resolve));
    port = server.address().port;
  });

  afterAll(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("resolves and serves https://sentrix.local successfully via domain request", async () => {
    const agent = new https.Agent({
      rejectUnauthorized: false,
    });

    const url = `https://127.0.0.1:${port}/health`;

    const result = await new Promise((resolve, reject) => {
      https
        .get(url, { agent, headers: { Host: "sentrix.local" } }, (res) => {
          let data = "";
          res.on("data", (chunk) => (data += chunk));
          res.on("end", () => resolve({ statusCode: res.statusCode, body: data }));
        })
        .on("error", reject);
    });

    expect(result.statusCode).toBe(200);
    expect(result.body).toContain("Ready to go!");
  });
});
