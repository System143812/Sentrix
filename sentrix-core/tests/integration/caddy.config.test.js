import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "../../");

describe("Caddy Reverse Proxy & Domain Configuration (TDD)", () => {
  it("expects a valid Caddyfile to exist for zero-configuration HTTPS and portless domain routing", () => {
    const caddyfilePath = path.join(rootDir, "Caddyfile");
    expect(fs.existsSync(caddyfilePath)).toBe(true);

    const content = fs.readFileSync(caddyfilePath, "utf8");
    expect(content).toContain("sentrix.local");
    expect(content).toContain("localhost:4000");
  });
});
