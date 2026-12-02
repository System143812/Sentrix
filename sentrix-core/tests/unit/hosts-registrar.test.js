import { describe, it, expect } from "vitest";
import { ensureHostsFileEntry } from "../../src/system/dns/hosts-registrar.js";

describe("HostsRegistrar", () => {
  it("runs ensureHostsFileEntry without throwing", async () => {
    const result = await ensureHostsFileEntry("sentrix.local");
    expect(typeof result).toBe("boolean");
  });
});
