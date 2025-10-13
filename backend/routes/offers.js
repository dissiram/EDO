import express from "express";
import mongoose from "mongoose";
import Offer from "../models/Offer.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import Application from "../models/Application.js";

const router = express.Router();

// ----------------- Créer une offre -----------------
router.post(
  "/",
  authenticate,
  authorize("recruiter", "admin"),
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "attachments", maxCount: 5 },
  ]),
  async (req, res) => {
    try {
      const data = req.body;
      const image = req.files?.image?.[0]?.path;
      const attachments = req.files?.attachments?.map((f) => f.path) || [];

      const offer = await Offer.create({
        ...data,
        image,
        attachments,
        recruiterId: req.user.id, // Mongoose convertira automatiquement en ObjectId
      });

      res.status(201).json(offer);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Erreur serveur" });
    }
  }
);


// ----------------- Supprimer une offre -----------------
router.delete("/:id", authenticate, async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ error: "Offre non trouvée" });

    if (offer.recruiterId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Non autorisé" });
    }

    // Supprimer toutes les candidatures associées à cette offre
    await Application.deleteMany({ offer: offer._id });

    // Supprimer l’offre
    await offer.deleteOne();

    res.json({ message: "Offre et candidatures associées supprimées" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});


// ----------------- Récupérer toutes les offres -----------------
router.get("/", async (req, res) => {
  try {
    const offers = await Offer.find().sort({ createdAt: -1 });
    res.json(offers);
  } catch (err) {
    console.error(err);
    res.status(500).json([]);
  }
});

// ----------------- Récupérer les offres de l'utilisateur connecté -----------------
router.get("/me", authenticate, async (req, res) => {
  try {
    const offers = await Offer.find({
      recruiterId: new mongoose.Types.ObjectId(req.user.id)
    }).sort({ createdAt: -1 });

    res.json(offers);
  } catch (e) {
    console.error(e);
    res.status(500).json([]);
  }
});

// ----------------- Récupérer toutes les offres d'un utilisateur -----------------
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const offers = await Offer.find({
      recruiterId:new mongoose.Types.ObjectId(userId)
    }).sort({ createdAt: -1 });

    res.json(offers);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// Récupérer une offre par ID
router.get("/:id", async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ error: "Offre non trouvée" });
    res.json(offer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ----------------- Modifier une offre -----------------
router.put(
  "/:id",
  authenticate,
  authorize("recruiter", "admin"),
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "attachments", maxCount: 5 },
  ]),
  async (req, res) => {
    try {
      const offer = await Offer.findById(req.params.id);
      if (!offer) return res.status(404).json({ error: "Offre non trouvée" });

      if (offer.recruiterId.toString() !== req.user.id && req.user.role !== "admin") {
        return res.status(403).json({ error: "Non autorisé" });
      }

      const data = req.body;
      const image = req.files?.image?.[0]?.path || offer.image;
      const attachments =
        req.files?.attachments?.map((f) => f.path) || offer.attachments;

      offer.set({ ...data, image, attachments });
      await offer.save();

      res.json(offer);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Erreur serveur" });
    }
  }
);

export default router;




// import express from "express";
// import mongoose from "mongoose";
// import Offer from "../models/Offer.js";
// import Application from "../models/Application.js";
// import { authenticate, authorize } from "../middleware/auth.js";
// import { upload } from "../middleware/upload.js";

// const router = express.Router();

// // ----------------- Créer une offre -----------------
// router.post(
//   "/",
//   authenticate,
//   authorize("recruiter", "admin"),
//   upload.fields([
//     { name: "image", maxCount: 1 },
//     { name: "attachments", maxCount: 5 },
//   ]),
//   async (req, res) => {
//     try {
//       const data = req.body;
//       const image = req.files?.image?.[0]?.path;
//       const attachments = req.files?.attachments?.map((f) => f.path) || [];

//       // Par défaut le statut sera "pending"
//       const offer = await Offer.create({
//         ...data,
//         status: "pending",
//         image,
//         attachments,
//         recruiterId: req.user.id,
//       });

//       res.status(201).json(offer);
//     } catch (e) {
//       console.error(e);
//       res.status(500).json({ error: "Erreur serveur" });
//     }
//   }
// );

// // ----------------- Supprimer une offre -----------------
// router.delete("/:id", authenticate, async (req, res) => {
//   try {
//     const offer = await Offer.findById(req.params.id);
//     if (!offer) return res.status(404).json({ error: "Offre non trouvée" });

//     if (offer.recruiterId.toString() !== req.user.id && req.user.role !== "admin") {
//       return res.status(403).json({ error: "Non autorisé" });
//     }

//     await Application.deleteMany({ offer: offer._id });
//     await offer.deleteOne();

//     res.json({ message: "Offre et candidatures associées supprimées" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Erreur serveur" });
//   }
// });

// // ----------------- Récupérer toutes les offres -----------------
// router.get("/", async (req, res) => {
//   try {
//     const offers = await Offer.find().sort({ createdAt: -1 });
//     res.json(offers);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json([]);
//   }
// });

// // ----------------- Récupérer les offres de l'utilisateur connecté -----------------
// router.get("/me", authenticate, async (req, res) => {
//   try {
//     const offers = await Offer.find({ recruiterId: req.user.id }).sort({ createdAt: -1 });
//     res.json(offers);
//   } catch (e) {
//     console.error(e);
//     res.status(500).json([]);
//   }
// });

// // ----------------- Récupérer toutes les offres d'un utilisateur -----------------
// router.get("/user/:userId", async (req, res) => {
//   try {
//     const offers = await Offer.find({ recruiterId: req.params.userId }).sort({ createdAt: -1 });
//     res.json(offers);
//   } catch (e) {
//     console.error(e);
//     res.status(500).json({ error: "Erreur serveur" });
//   }
// });

// // ----------------- Récupérer une offre par ID -----------------
// router.get("/:id", async (req, res) => {
//   try {
//     const offer = await Offer.findById(req.params.id);
//     if (!offer) return res.status(404).json({ error: "Offre non trouvée" });
//     res.json(offer);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Erreur serveur" });
//   }
// });

// // ----------------- Modifier une offre -----------------
// router.put(
//   "/:id",
//   authenticate,
//   authorize("recruiter", "admin"),
//   upload.fields([
//     { name: "image", maxCount: 1 },
//     { name: "attachments", maxCount: 5 },
//   ]),
//   async (req, res) => {
//     try {
//       const offer = await Offer.findById(req.params.id);
//       if (!offer) return res.status(404).json({ error: "Offre non trouvée" });

//       if (offer.recruiterId.toString() !== req.user.id && req.user.role !== "admin") {
//         return res.status(403).json({ error: "Non autorisé" });
//       }

//       const data = req.body;
//       const image = req.files?.image?.[0]?.path || offer.image;
//       const attachments = req.files?.attachments?.map((f) => f.path) || offer.attachments;

//       offer.set({ ...data, image, attachments });
//       await offer.save();

//       res.json(offer);
//     } catch (e) {
//       console.error(e);
//       res.status(500).json({ error: "Erreur serveur" });
//     }
//   }
// );

// // ----------------- Modifier uniquement le statut d'une offre -----------------
// router.patch("/:id/status", authenticate, async (req, res) => {
//   try {
//     const { status } = req.body;
//     const allowedStatuses = ["pending", "approved", "rejected"];
//     if (!allowedStatuses.includes(status)) {
//       return res.status(400).json({ error: "Statut invalide" });
//     }

//     const offer = await Offer.findById(req.params.id);
//     if (!offer) return res.status(404).json({ error: "Offre non trouvée" });

//     if (offer.recruiterId.toString() !== req.user.id && req.user.role !== "admin") {
//       return res.status(403).json({ error: "Non autorisé" });
//     }

//     offer.status = status;
//     await offer.save();

//     res.json(offer);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Erreur serveur" });
//   }
// });

// export default router;
