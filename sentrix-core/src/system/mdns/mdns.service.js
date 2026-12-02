import dgram from "dgram";
import os from "os";

let server = null;
const MDNS_MULTICAST_IP = "224.0.0.251";
const MDNS_PORT = 5353;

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

export function startMdnsService(port = 4000, hostname = process.env.SENTRIX_HOSTNAME || "sentrix.local") {
  try {
    if (server) {
      stopMdnsService();
    }

    server = dgram.createSocket({ type: "udp4", reuseAddr: true });

    server.on("error", (err) => {
      console.warn(`[mDNS] Socket error: ${err.message}`);
    });

    server.on("message", (msg, rinfo) => {
      try {
        const encodedName = encodeDnsName(hostname);
        const queryStr = msg.toString("utf8").toLowerCase();
        if (msg.includes(encodedName) || queryStr.includes(hostname.toLowerCase())) {
          const localIp = getLocalIp();
          const response = buildDnsResponse(msg, hostname, localIp);
          server.send(response, 0, response.length, rinfo.port, rinfo.address, (err) => {
            if (err) {
              console.warn(`[mDNS] Failed to send response: ${err.message}`);
            }
          });
        }
      } catch (parseErr) {
        // Ignore malformed packets
      }
    });

    const bindPort = (port && port !== 4000) ? port : MDNS_PORT;
    server.bind(bindPort, () => {
      try {
        server.addMembership(MDNS_MULTICAST_IP);
        console.log(`[mDNS] Zero-dependency mDNS responder active for "${hostname}" -> IP mapping active on port ${bindPort}`);
      } catch (memberErr) {
        console.warn(`[mDNS] Could not join multicast group: ${memberErr.message}`);
      }
    });
  } catch (error) {
    console.warn(`[mDNS] Failed to start zero-dependency mDNS service: ${error.message}`);
  }
}

function buildDnsResponse(queryMsg, hostname, ip) {
  const txId = queryMsg.slice(0, 2);

  const header = Buffer.alloc(12);
  txId.copy(header, 0);
  header.writeUInt16BE(0x8400, 2); // Standard query response, authoritative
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
  answer.writeUInt32BE(120, qName.length + 4); // TTL (120s)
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

export function stopMdnsService() {
  try {
    if (server) {
      server.close();
      server = null;
      console.log("[mDNS] Stopped zero-dependency mDNS responder.");
    }
  } catch (error) {
    console.warn(`[mDNS] Error stopping mDNS service: ${error.message}`);
  }
}
