import express from "express";
import Application from "../models/Application.js";
import Offer from "../models/Offer.js";
import {authenticate } from "../middleware/auth.js";

const router = express.Router();

// Stats du recruteur connecté
router.get("/",authenticate, async (req, res) => {
  try {
    const recruiterId = req.user.id;

    const offersCount = await Offer.countDocuments({ recruiterId });
    const applicationsCount = await Application.countDocuments({}); // total toutes offres
    const myApplicationsCount = await Application.countDocuments({ offer: { $in: await Offer.find({ recruiterId }).distinct("_id") } });

    res.json({
      offersCount,
      applicationsCount,
      myApplicationsCount,
      clicksCount: 0, // à remplacer si tu enregistres les vues
    });
  } catch (err) {
    console.error("Erreur stats:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
