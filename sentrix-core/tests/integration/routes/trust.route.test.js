import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import express from "express";
import trustRouter from "../../../src/modules/trust/trust.route.js";
import { errorHandler } from "../../../src/middlewares/error.middleware.js";

const app = express();
app.use(express.json());
app.use("/api/trust", trustRouter);
app.use("/trust", trustRouter); // or trust page
app.use(errorHandler);

describe("Trust route integration", () => {
  it("GET /api/trust/metadata returns CA metadata and fingerprint", async () => {
    const res = await request(app).get("/api/trust/metadata");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty("fingerprintSha256");
    expect(res.body.data).toHaveProperty("issuer");
    expect(res.body.data).toHaveProperty("validTo");
  });

  it("GET /api/trust/ca returns public Root CA certificate file", async () => {
    const res = await request(app).get("/api/trust/ca");
    expect(res.status).toBe(200);
    expect(res.text).toContain("BEGIN CERTIFICATE");
  });

  it("GET /api/trust/page returns Trust Center HTML page", async () => {
    const res = await request(app).get("/api/trust/page");
    expect(res.status).toBe(200);
    expect(res.text).toContain("Trust Center");
  });
});
