import { describe, it, expect, afterEach } from "vitest";
import dgram from "dgram";
import { startMdnsService, stopMdnsService } from "../../src/system/mdns/mdns.service.js";

describe("mDNS Service (Zero-Setup LAN Discovery)", () => {
  afterEach(() => {
    stopMdnsService();
  });

  it("starts and stops mDNS service gracefully", () => {
    expect(() => startMdnsService(4000)).not.toThrow();
    stopMdnsService();
  });

  it("responds to mDNS queries for sentrix.local with local IP mapping", async () => {
    const testPort = 53531;
    startMdnsService(testPort, "sentrix.local");

    // Give service a moment to bind
    await new Promise(r => setTimeout(r, 100));

    const client = dgram.createSocket("udp4");

    // Construct a simple DNS query packet for sentrix.local
    const txId = Buffer.from([0x12, 0x34]);
    const header = Buffer.alloc(10, 0);
    header.writeUInt16BE(1, 4); // QDCOUNT = 1

    const qName = Buffer.from([
      7, 115, 101, 110, 116, 114, 105, 120, // "sentrix"
      5, 108, 111, 99, 97, 108,            // "local"
      0
    ]);
    const question = Buffer.alloc(4);
    question.writeUInt16BE(1, 0); // Type A
    question.writeUInt16BE(1, 2); // Class IN

    const query = Buffer.concat([txId, header, qName, question]);

    const resPromise = new Promise((resolve, reject) => {
      client.on("message", (msg) => {
        resolve(msg);
      });
      client.on("error", reject);

      client.send(query, 0, query.length, testPort, "127.0.0.1", (err) => {
        if (err) reject(err);
      });
    });

    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("mDNS response timeout")), 2000));

    const responseMsg = await Promise.race([resPromise, timeout]);
    client.close();

    expect(responseMsg).toBeDefined();
    expect(responseMsg.slice(0, 2)).toEqual(txId);
    const anCount = responseMsg.readUInt16BE(6);
    expect(anCount).toBeGreaterThan(0);
  });
});
