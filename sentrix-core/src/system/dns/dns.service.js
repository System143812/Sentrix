import dgram from "dgram";
import os from "os";

let dnsServer = null;
const DNS_PORT = 53;

function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if (net.family === "IPv4" && !net.internal) {
        return net.address;
      }
    }
  }
  return "127.0.0.1";
}

export function startLocalDnsServer(port = DNS_PORT, hostname = process.env.SENTRIX_HOSTNAME || "sentrix.local") {
  try {
    if (dnsServer) {
      stopLocalDnsServer();
    }

    dnsServer = dgram.createSocket("udp4");

    dnsServer.on("error", (err) => {
      if (err.code === "EACCES" || err.code === "EADDRINUSE") {
        console.log(`[LocalDNS] Port ${port} is in use by OS DNS service. LAN resolution relies on mDNS (port 5353).`);
      } else {
        console.warn(`[LocalDNS] Server error: ${err.message}`);
      }
    });

    dnsServer.on("message", (msg, rinfo) => {
      try {
        const encodedName = encodeDnsName(hostname);
        const queryStr = msg.toString("utf8").toLowerCase();
        if (msg.includes(encodedName) || queryStr.includes(hostname.toLowerCase())) {
          const localIp = getLocalIp();
          const response = buildDnsResponse(msg, hostname, localIp);
          dnsServer.send(response, 0, response.length, rinfo.port, rinfo.address, (err) => {
            if (err) {
              console.warn(`[LocalDNS] Failed to send DNS response: ${err.message}`);
            }
          });
        }
      } catch (parseErr) {
        // Ignore malformed queries
      }
    });

    dnsServer.bind(port, () => {
      console.log(`[LocalDNS] Built-in LAN DNS Server active on port ${port} for "${hostname}"`);
    });
  } catch (error) {
    console.warn(`[LocalDNS] Failed to start built-in DNS server: ${error.message}`);
  }
}

function buildDnsResponse(queryMsg, hostname, ip) {
  const txId = queryMsg.slice(0, 2);

  const header = Buffer.alloc(12);
  txId.copy(header, 0);
  header.writeUInt16BE(0x8180, 2); // Standard query response, recursion available, no error
  header.writeUInt16BE(1, 4); // QDCOUNT
  header.writeUInt16BE(1, 6); // ANCOUNT
  header.writeUInt16BE(0, 8); // NSCOUNT
  header.writeUInt16BE(0, 10); // ARCOUNT

  const qName = encodeDnsName(hostname);
  const question = Buffer.alloc(qName.length + 4);
  qName.copy(question, 0);
  question.writeUInt16BE(1, qName.length); // Type A
  question.writeUInt16BE(1, qName.length + 2); // Class IN

  const ipParts = ip.split(".").map(Number);
  const rData = Buffer.from(ipParts);
  const answer = Buffer.alloc(qName.length + 10 + rData.length);
  qName.copy(answer, 0);
  answer.writeUInt16BE(1, qName.length); // Type A
  answer.writeUInt16BE(1, qName.length + 2); // Class IN
  answer.writeUInt32BE(300, qName.length + 4); // TTL (300s)
  answer.writeUInt16BE(rData.length, qName.length + 8); // RDLENGTH
  rData.copy(answer, qName.length + 10); // RDATA

  return Buffer.concat([header, question, answer]);
}

function encodeDnsName(name) {
  const parts = name.split(".");
  let len = parts.reduce((acc, p) => acc + 1 + p.length, 1);
  const buf = Buffer.alloc(len);
  let offset = 0;
  for (const part of parts) {
    buf.writeUInt8(part.length, offset++);
    buf.write(part, offset, part.length, "utf8");
    offset += part.length;
  }
  buf.writeUInt8(0, offset);
  return buf;
}

export function stopLocalDnsServer() {
  try {
    if (dnsServer) {
      dnsServer.close();
      dnsServer = null;
      console.log("[LocalDNS] Stopped built-in LAN DNS Server.");
    }
  } catch (error) {
    console.warn(`[LocalDNS] Error stopping local DNS server: ${error.message}`);
  }
}
