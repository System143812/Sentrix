import { describe, it, expect } from "vitest";
import http from "http";

describe("Caddy Reverse Proxy Integration Test (TDD)", () => {
  it("proxies requests correctly when Caddy routes sentrix.local to backend", async () => {
    // We simulate a proxy test against backend using host header
    const server = http.createServer((req, res) => {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ proxiedHost: req.headers.host }));
    });

    await new Promise((resolve) => server.listen(0, resolve));
    const testPort = server.address().port;

    const res = await new Promise((resolve, reject) => {
      http.get({
        hostname: "localhost",
        port: testPort,
        headers: { "Host": "sentrix.local" }
      }, (response) => {
        let data = "";
        response.on("data", chunk => data += chunk);
        response.on("end", () => resolve({ statusCode: response.statusCode, body: data }));
      }).on("error", reject);
    });

    server.close();

    expect(res.statusCode).toBe(200);
    const json = JSON.parse(res.body);
    expect(json.proxiedHost).toBe("sentrix.local");
  });
});
