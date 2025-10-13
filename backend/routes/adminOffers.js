import express from "express";
import Offer from "../models/Offer.js";
import Application from "../models/Application.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

// ----------------- Récupérer toutes les offres pour l'admin -----------------
router.get("/", authenticate, authorize("admin"), async (req, res) => {
  try {
    // Populate le nom de l'auteur
    const offers = await Offer.find().sort({ createdAt: -1 }).populate("recruiterId", "firstName lastName");

    const offersWithAuthor = offers.map((offer) => ({
      ...offer.toObject(),
      author: offer.recruiterId
        ? `${offer.recruiterId.firstName} ${offer.recruiterId.lastName}`
        : "—",
      status: offer.status || "pending", // si statut manquant
    }));

    res.json(offersWithAuthor);
  } catch (err) {
    console.error(err);
    res.status(500).json([]);
  }
});

// ----------------- Modifier le statut d'une offre -----------------
router.patch("/:id/status", authenticate, authorize("admin"), async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["pending", "approved", "rejected"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: "Statut invalide" });
    }

    const offer = await Offer.findById(req.params.id).populate("recruiterId", "firstName lastName");
    if (!offer) return res.status(404).json({ error: "Offre non trouvée" });

    // Met à jour le statut exactement avec la valeur envoyée
    offer.status = status;
    await offer.save();

    res.json({
      ...offer.toObject(),
      author: offer.recruiterId
        ? `${offer.recruiterId.firstName} ${offer.recruiterId.lastName}`
        : "—",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ----------------- Supprimer une offre -----------------
router.delete("/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ error: "Offre non trouvée" });

    // Supprime toutes les candidatures associées
    await Application.deleteMany({ offer: offer._id });
    await offer.deleteOne();

    res.json({ message: "Offre et candidatures associées supprimées" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
