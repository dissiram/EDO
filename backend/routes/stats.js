import express from "express";
import Application from "../models/Application.js";
import Offer from "../models/Offer.js";
import {authenticate } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

// Stats du recruteur connecté
router.get("/",authenticate, async (req, res) => {
  try {
    const recruiterId = req.user.id;

    const offersCount = await Offer.countDocuments({ recruiterId });
    const applicationsCount = await Application.countDocuments({}); 
    const myApplicationsCount = await Application.countDocuments({ offer: { $in: await Offer.find({ recruiterId }).distinct("_id") } });

    res.json({
      offersCount,
      applicationsCount,
      myApplicationsCount,
      clicksCount: 0, 
    });
  } catch (err) {
    console.error("Erreur stats:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// Route admin complète avec stats + offres par catégorie
// temporaire pour test uniquement !
router.get("/admin", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const activeUsers = await User.countDocuments({ isActive: true });
    const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const newUsers = await User.countDocuments({ createdAt: { $gte: firstDayOfMonth } });
    const totalOffers = await Offer.countDocuments({});
    const pendingOffers = await Offer.countDocuments({ status: "pending" });
    const newOffers = await Offer.countDocuments({ createdAt: { $gte: firstDayOfMonth } });

    res.json({
      stats: { totalUsers, activeUsers, newUsers, totalOffers, pendingOffers, newOffers }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// Offres par catégorie

router.get("/offers-by-contract", async (req, res) => {
  try {
    const stats = await Offer.aggregate([
      {
        $group: {
          _id: "$contractType", // regroupe par contractType
          total: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          contractType: "$_id",
          total: 1
        }
      }
    ]);

    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});


export default router;
