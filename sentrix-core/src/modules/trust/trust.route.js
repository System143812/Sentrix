import express from "express";
import * as trustController from "./trust.controller.js";

const router = express.Router();

router.get("/metadata", trustController.getMetadata);
router.get("/ca", trustController.downloadCA);
router.get("/page", trustController.getTrustPage);
router.get("/", trustController.getTrustPage);

export default router;
