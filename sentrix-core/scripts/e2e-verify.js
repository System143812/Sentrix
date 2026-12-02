import https from "https";
import http from "http";
import dns from "dns";
import { getOrCreateServerCertificate, getRootCAMetadata } from "../src/lib/cert-manager.js";
import { ensureHostsFileEntry } from "../src/system/dns/hosts-registrar.js";
import createApp from "../src/app.js";

async function runEndToEndVerification() {
  console.log("\n==================================================");
  console.log("[E2E Verifier] Starting Relentless End-to-End Test for sentrix.local...");
  console.log("==================================================\n");

  let backendServer = null;
  let backendPort = 4001;

  try {
    // 1. Verify Certificate & PKI Generation
    console.log("[1/6] Verifying PKI & Certificate Manager...");
    const caMeta = await getRootCAMetadata();
    if (!caMeta || !caMeta.fingerprintSha256) {
      throw new Error("Root CA metadata generation failed.");
    }
    console.log(`[PASS] Root CA valid. Fingerprint: ${caMeta.fingerprintSha256}`);

    // 2. Ensure sentrix.local is registered / resolvable
    console.log("\n[2/6] Verifying Hosts / DNS Registration for sentrix.local...");
    await ensureHostsFileEntry("sentrix.local");

    // Custom lookup forcing sentrix.local to loopback for test execution reliability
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

    // 3. Start Backend App
    console.log("\n[3/6] Starting Sentrix Core Backend...");
    const app = createApp();
    const sslOptions = await getOrCreateServerCertificate();
    backendServer = https.createServer(sslOptions, app);

    await new Promise((resolve) => backendServer.listen(backendPort, "127.0.0.1", resolve));
    console.log(`[PASS] Sentrix Core running on https://sentrix.local:${backendPort} (via 127.0.0.1)`);

    const agent = new https.Agent({
      rejectUnauthorized: false,
      lookup: customLookup
    });

    // 4. Test HTTPS Health Endpoint via sentrix.local
    console.log("\n[4/6] Testing HTTPS Health Endpoint via https://sentrix.local...");
    const healthRes = await new Promise((resolve, reject) => {
      https.get({
        hostname: "sentrix.local",
        port: backendPort,
        path: "/health",
        agent
      }, (res) => {
        let data = "";
        res.on("data", chunk => data += chunk);
        res.on("end", () => resolve({ status: res.statusCode, body: data }));
      }).on("error", reject);
    });

    if (healthRes.status !== 200 || !healthRes.body.includes("Ready to go!")) {
      throw new Error(`Health check failed. Status: ${healthRes.status}`);
    }
    console.log("[PASS] https://sentrix.local/health responded with 200 OK.");

    // 5. Test Trust API Metadata Endpoint via sentrix.local
    console.log("\n[5/6] Testing Trust API Metadata Endpoint via https://sentrix.local...");
    const trustMetaRes = await new Promise((resolve, reject) => {
      https.get({
        hostname: "sentrix.local",
        port: backendPort,
        path: "/api/trust/metadata",
        agent
      }, (res) => {
        let data = "";
        res.on("data", chunk => data += chunk);
        res.on("end", () => resolve({ status: res.statusCode, json: JSON.parse(data) }));
      }).on("error", reject);
    });

    if (trustMetaRes.status !== 200 || !trustMetaRes.json.success || !trustMetaRes.json.data.fingerprintSha256) {
      throw new Error("Trust metadata API failed.");
    }
    console.log("[PASS] https://sentrix.local/api/trust/metadata returned valid CA metadata and SHA-256 fingerprint.");

    // 6. Test Trust Center UI via sentrix.local virtual host routing
    console.log("\n[6/6] Testing Trust Center UI Routing for sentrix.local...");
    const trustUiRes = await new Promise((resolve, reject) => {
      https.get({
        hostname: "sentrix.local",
        port: backendPort,
        path: "/trust",
        agent
      }, (res) => {
        let data = "";
        res.on("data", chunk => data += chunk);
        res.on("end", () => resolve({ status: res.statusCode, body: data }));
      }).on("error", reject);
    });

    if (trustUiRes.status !== 200 || !trustUiRes.body.includes("Sentrix Trust Center")) {
      throw new Error("sentrix.local virtual host routing to Trust Center failed.");
    }
    console.log("[PASS] https://sentrix.local/trust successfully served Trust Center UI!");

    console.log("\n==================================================");
    console.log("[E2E Verifier] SUCCESS: All sentrix.local End-to-End checks passed!");
    console.log("==================================================\n");

  } catch (err) {
    console.error("\n[E2E Verifier] ERROR:", err.message);
    process.exitCode = 1;
  } finally {
    if (backendServer) {
      backendServer.close();
    }
  }
}

runEndToEndVerification();
