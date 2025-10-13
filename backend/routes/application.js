import express from "express";
import mongoose from "mongoose";
import Application from "../models/Application.js";
import Offer from "../models/Offer.js";
import Resume from "../models/Resume.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

// ----------------- POST : postuler à une offre -----------------
router.post("/:offerId/apply", authenticate, authorize("candidate", "admin"), async (req, res) => {
  try {
    const { offerId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(offerId)) {
      return res.status(400).json({ message: "ID d'offre invalide" });
    }

    const offer = await Offer.findById(offerId);
    if (!offer) return res.status(404).json({ message: "Offre non trouvée" });

    const existing = await Application.findOne({ offer: offerId, applicant: userId });
    if (existing) return res.status(400).json({ message: "Vous avez déjà postulé à cette offre" });

    const application = new Application({
      offer: offerId,
      applicant: userId,
      status: "En attente",
    });

    await application.save();
    res.status(201).json({ message: "Candidature envoyée avec succès", application });

  } catch (error) {
    console.error("Erreur lors de la candidature:", error);
    res.status(500).json({ message: "Erreur serveur lors de la candidature" });
  }
});

// ----------------- GET : candidatures pour les offres du recruteur -----------------


// router.get("/my-applications", authenticate, authorize("recruiter", "admin"), async (req, res) => {
//   try {
//     const recruiterId = req.user.id;

//     // 1. Récupérer les candidatures avec les offres et les candidats
//     const applications = await Application.find()
//       .populate({
//         path: "offer",
//         match: { recruiterId },
//         select: "title company location contractType createdAt",
//       })
//       .populate({
//         path: "applicant",
//         select: "username email"
//       })
//       .sort({ createdAt: -1 });

//     // 2. Filtrer les candidatures liées à ce recruteur
//     const filteredApplications = applications.filter(app => app.offer);

//     // 3. Extraire les IDs des candidats
//     const applicantIds = filteredApplications.map(app => app.applicant._id);

//     // 4. Récupérer les CV liés à ces candidats
//     const resumes = await Resume.find({ owner: { $in: applicantIds } })
//       .select("owner profileInfo contactInfo");

//     // 5. Créer une correspondance entre owner et son CV
//     const resumeMap = new Map();
//     resumes.forEach(resume => {
//       resumeMap.set(resume.owner.toString(), resume);
//     });

//     // 6. Fusionner les candidatures avec les CV
//     const enrichedApplications = filteredApplications.map(app => ({
//       ...app.toObject(),
//       resume: resumeMap.get(app.applicant._id.toString()) || null
//     }));

//     // 7. Envoyer la réponse
//     res.json(enrichedApplications);
//   } catch (error) {
//     console.error("Erreur lors de la récupération des candidatures :", error);
//     res.status(500).json({ error: "Erreur serveur" });
//   }
// });

// RECRUTEUR - candidatures reçues
router.get("/applications-received", authenticate, authorize("recruiter", "admin"), async (req, res) => {
  try {
    const recruiterId = req.user.id;

    const applications = await Application.find()
      .populate({
        path: "offer",
        match: { recruiterId },
        select: "title company location contractType createdAt",
      })
      .populate({
        path: "applicant",
        select: "firstName lastName email",
      })
      .sort({ createdAt: -1 });

    // Ne garder que les candidatures sur ses offres
    const filteredApplications = applications.filter(app => app.offer);

    res.json(filteredApplications);
  } catch (error) {
    console.error("Erreur lors de la récupération des candidatures du recruteur :", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
});


// ----------------- GET : historique des candidatures du candidat -----------------
router.get("/my-history", authenticate, authorize("recruiter", "admin","candidate"), async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    let filter = { applicant: userId };
    if (status) filter.status = status;

    const applications = await Application.find(filter)
      .populate({
        path: "offer",
        select: "title company location contractType salary deadline recruiterId",
        populate: { path: "recruiterId", select: "companyName" },
      })
      .sort({ createdAt: -1 });

    res.json(applications);

  } catch (err) {
    console.error("Erreur historique candidatures:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// ----------------- PUT : mettre à jour le statut d'une candidature -----------------
router.put("/:applicationId/status", authenticate, authorize("recruiter", "admin"), async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    const validStatuses = ["En attente", "En cours de traitement", "Acceptée", "Refusée", "Annulée"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Statut invalide" });
    }

    const application = await Application.findById(applicationId).populate("offer");
    if (!application) return res.status(404).json({ error: "Candidature non trouvée" });

    if (application.offer.recruiterId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Non autorisé - Vous n'êtes pas le recruteur de cette offre" });
    }

    application.status = status;
    application.updatedAt = new Date();
    await application.save();

    res.json({ message: "Statut mis à jour avec succès", application });

  } catch (err) {
    console.error("Erreur mise à jour statut:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ----------------- DELETE : supprimer une candidature -----------------
router.delete("/:applicationId", authenticate, authorize("candidate", "admin"), async (req, res) => {
  try {
    const { applicationId } = req.params;
    const userId = req.user.id;

    const application = await Application.findById(applicationId);
    if (!application) return res.status(404).json({ error: "Candidature non trouvée" });

    if (application.applicant.toString() !== userId && req.user.role !== "admin") {
      return res.status(403).json({ error: "Non autorisé - Vous ne pouvez pas supprimer cette candidature" });
    }

    if (application.status !== "En attente") {
      return res.status(400).json({ error: "Impossible de retirer une candidature déjà traitée" });
    }

    await Application.findByIdAndDelete(applicationId);
    res.json({ message: "Candidature retirée avec succès" });

  } catch (err) {
    console.error("Erreur suppression candidature:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ----------------- GET : 3 dernières candidatures du recruteur -----------------
router.get("/recent",authenticate, async (req, res) => {
  try {
    const recruiterId = req.user.id;

    const applications = await Application.find()
      .populate({
        path: "offer",
        match: { recruiterId }, // filtrer les offres du recruteur connecté
        select: "title recruiterId",
      })
      .populate({
        path: "applicant",
        select: "firstName lastName email",
      })
      .sort({ createdAt: -1 })
      .limit(3);

    // Filtrer les candidatures où l’offre existe bien (sinon match = null)
    const filtered = applications.filter(app => app.offer);

    res.json(filtered);
  } catch (err) {
    console.error("Erreur candidatures récentes:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

export default router;
