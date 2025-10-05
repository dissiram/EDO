import Resume from "../models/Resume.js";
import Offer from "../models/Offer.js";
import stringSimilarity from "string-similarity";

// Normalisation : minuscules + suppression espaces et points
const normalizeSkill = (skill) =>
  skill.toLowerCase().trim().replace(/[\s.]/g, "");

// Récupère les skills du CV sous forme de string normalisée
const getResumeSkills = (resume) =>
  resume.skills?.map((s) => normalizeSkill(s.name)) || [];

// Récupère les skills de l'offre (robuste pour différents formats)
const getOfferSkills = (offer) => {
  if (!offer.skills) return [];

  if (typeof offer.skills === "string") {
    return offer.skills.split(",").map(normalizeSkill);
  }

  if (Array.isArray(offer.skills)) {
    return offer.skills
      .map((s) => {
        if (typeof s === "string") return normalizeSkill(s);
        if (s?.name) return normalizeSkill(s.name);
        return null;
      })
      .filter(Boolean);
  }

  return [];
};

export const matchResumeToOffers = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const resume = await Resume.findById(resumeId);
    if (!resume) return res.status(404).json({ error: "CV non trouvé" });

    const resumeSkills = getResumeSkills(resume);
    const offers = await Offer.find();

    const matches = offers.map((offer) => {
      const offerSkills = getOfferSkills(offer);

      // Comparaison skills CV ↔ Offer
      const matchedSkills = offerSkills.filter((os) =>
        resumeSkills.some((rs) => stringSimilarity.compareTwoStrings(os, rs) > 0.7)
      );

      // Calcul du score en pourcentage
      const score =
        offerSkills.length > 0 ? Math.round((matchedSkills.length / offerSkills.length) * 100) : 0;

      return {
        offer,
        matchScore: score,
        matchedSkills, 
      };
    });

    // Trie par score décroissant
    matches.sort((a, b) => b.matchScore - a.matchScore);

    // Réponse prête pour le frontend
    res.json({ success: true, data: { matches } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
};
