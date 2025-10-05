import express from "express";
import Favorite from "../models/Favorite.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// 🔹 GET tous les favoris de l'utilisateur
router.get("/", authenticate, async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user.id }).populate("offer");

    const offersWithFavorite = favorites
      .filter(fav => fav.offer) // filtre les favoris invalides
      .map(fav => ({
        ...fav.offer.toObject(),
        isFavorite: true,
        favoriteId: fav._id
      }));

    res.json(offersWithFavorite);
  } catch (err) {
    console.error("Erreur GET favoris:", err);
    res.status(500).json({ message: "Erreur serveur favoris" });
  }
});

// 🔹 Ajouter un favori avec dossier
router.post("/:offerId", authenticate, async (req, res) => {
  try {
    const { offerId } = req.params;
    const { folder } = req.body;

    const exists = await Favorite.findOne({ user: req.user.id, offer: offerId });
    if (exists) {
      return res.status(200).json({
        message: "Offre déjà en favoris",
        alreadyFavorite: true,
        favorite: exists
      });
    }

    let favorite = await Favorite.create({
      user: req.user.id,
      offer: offerId,
      folder: folder || "all"
    });

    favorite = await favorite.populate("offer");

    res.status(201).json(favorite);
  } catch (err) {
    console.error("Erreur POST favori:", err);
    res.status(500).json({ message: "Erreur ajout favori" });
  }
});

// 🔹 Supprimer un favori
router.delete("/:offerId", authenticate, async (req, res) => {
  try {
    const { offerId } = req.params;
    await Favorite.findOneAndDelete({ user: req.user.id, offer: offerId });
    res.json({ message: "Favori supprimé" });
  } catch (err) {
    console.error("Erreur DELETE favori:", err);
    res.status(500).json({ message: "Erreur suppression favori" });
  }
});

export default router;
