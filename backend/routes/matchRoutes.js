import express from "express";
import { matchResumeToOffers } from "../Controllers/matchingController.js";

const router = express.Router();

// Route avec logs
router.get("/offers/:resumeId", (req, res, next) => {
  console.log("[BACK] Requête reçue sur /offers/:resumeId");
  console.log("[BACK] Param resumeId :", req.params.resumeId);
  next();
}, matchResumeToOffers);

export default router;
