import express from "express";
import Resume from "../models/Resume.js";
import merge from "lodash.merge";
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// 🔹 Créer ou mettre à jour un CV pour l'utilisateur connecté
router.post("/", authenticate, async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: "Utilisateur non authentifié" });
    }

    const existing = await Resume.findOne({ owner: req.user.id });

    if (existing) {
      // Merge profond pour ne pas écraser les sous-objets
      merge(existing, req.body);
      await existing.save();
      return res.status(200).json({ message: "CV mis à jour", resume: existing });
    }

    const resume = new Resume({
      ...req.body,
      owner: req.user.id,
    });

    await resume.save();
    res.status(201).json({ message: "CV créé", resume });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔹 Récupérer le CV de l'utilisateur connecté
router.get("/me", authenticate, async (req, res) => {
  try {
    const resume = await Resume.findOne({ owner: req.user.id });
    if (!resume) return res.status(404).json({ error: "Aucun CV trouvé" });

    res.status(200).json(resume);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔹 Mettre à jour un CV existant par ID (propriétaire ou admin)
router.put("/:id", authenticate, async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ error: "CV introuvable" });

    // Vérification propriétaire ou admin
    if (resume.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Non autorisé" });
    }

    merge(resume, req.body);
    await resume.save();
    res.status(200).json({ message: "CV mis à jour", resume });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔹 Récupérer un CV par ID (privé ou admin)
router.get("/:id", authenticate, async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ error: "CV introuvable" });

    if (!resume.isPublic &&
        resume.owner.toString() !== req.user.id &&
        req.user.role !== "admin") {
      return res.status(403).json({ error: "Non autorisé" });
    }

    res.status(200).json(resume);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔹 Récupérer le CV PUBLIC d'un utilisateur par son ID
router.get("/public/user/:userId", async (req, res) => {
  try {
    const resume = await Resume.findOne({ 
      owner: req.params.userId,
      isPublic: true 
    });

    if (!resume) return res.status(404).json({ error: "CV non trouvé ou non public" });

    res.status(200).json(resume);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
