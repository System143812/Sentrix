import fs from "fs";
import os from "os";
import dns from "dns";
import { promisify } from "util";

const lookupAsync = promisify(dns.lookup);

export async function ensureHostsFileEntry(hostname = "sentrix.local") {
  try {
    await lookupAsync(hostname);
    console.log(`[HostsRegistrar] Hostname "${hostname}" resolves successfully via system DNS/hosts.`);
    return true;
  } catch {
    console.log(`[HostsRegistrar] Hostname "${hostname}" does not resolve yet. Attempting automatic local registration...`);
  }

  const isWindows = os.platform() === "win32";
  const hostsPath = isWindows
    ? "C:\\Windows\\System32\\drivers\\etc\\hosts"
    : "/etc/hosts";

  try {
    if (!fs.existsSync(hostsPath)) {
      return false;
    }

    const content = fs.readFileSync(hostsPath, "utf8");
    if (content.includes(hostname)) {
      return true;
    }

    const entry = `\n127.0.0.1 ${hostname}\n`;
    fs.appendFileSync(hostsPath, entry, "utf8");
    console.log(`[HostsRegistrar] Successfully registered "${hostname}" in ${hostsPath}!`);
    return true;
  } catch (err) {
    console.log(`[HostsRegistrar] Notice: Automatic hosts file update skipped (system protected or read-only). Use mDNS or local IP access.`);
    return false;
  }
}
