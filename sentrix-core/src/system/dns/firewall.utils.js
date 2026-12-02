import { exec } from "child_process";
import { promisify } from "util";
import os from "os";

const execAsync = promisify(exec);

export async function ensureFirewallRule(port = 4000) {
  if (os.platform() !== "win32") {
    return true;
  }

  const possibleNames = [
    `Sentrix Core LAN Port ${port}`,
    `Sentrix Core Port ${port}`,
  ];

  for (const ruleName of possibleNames) {
    try {
      const { stdout } = await execAsync(`powershell -Command "Get-NetFirewallRule -DisplayName '${ruleName}' -ErrorAction SilentlyContinue"`);
      if (stdout && stdout.trim().length > 0) {
        console.log(`[Firewall] Windows firewall rule "${ruleName}" already exists.`);
        return true;
      }
    } catch {
      // Continue checking next variant
    }
  }

  const defaultRuleName = `Sentrix Core Port ${port}`;
  try {
    console.log(`[Firewall] Attempting to create Windows Defender Firewall rule for port ${port}...`);
    await execAsync(`powershell -Command "New-NetFirewallRule -DisplayName '${defaultRuleName}' -Direction Inbound -LocalPort ${port} -Protocol TCP -Action Allow -ErrorAction Stop"`);
    console.log(`[Firewall] Successfully created Windows firewall rule "${defaultRuleName}"!`);
    return true;
  } catch (err) {
    console.log(`[Firewall] Notice: Automatic Windows firewall rule creation skipped (requires Administrator privileges). Run your terminal as Administrator once if phone/LAN access is blocked.`);
    return false;
  }
}
