import { describe, it, expect } from "vitest";
import { startLocalDnsServer, stopLocalDnsServer } from "../../src/system/dns/dns.service.js";

describe("Local DNS Service", () => {
  it("starts and stops gracefully", () => {
    expect(() => startLocalDnsServer(0)).not.toThrow();
    expect(() => stopLocalDnsServer()).not.toThrow();
  });
});
