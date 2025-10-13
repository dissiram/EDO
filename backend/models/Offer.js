import mongoose from "mongoose";
import Application from "./Application.js";

const offerSchema = new mongoose.Schema({
  title: String,
  company: String,
  description: String,
  category: String,
  contractType: String,
  location: String,
  salary: String,
  skills: String,
  deadline: Date,
  image: String,
  attachments: [String],
  recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  // --- Nouveau champ statut ---
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending", // valeur par défaut pour les nouvelles offres
  }
}, { timestamps: true });

/**
 * Hook : avant deleteOne (appelé sur une instance du document)
 */
offerSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    await Application.deleteMany({ offer: this._id });
    next();
  } catch (err) {
    next(err);
  }
});

/**
 * Hook : avant findOneAndDelete (appelé sur le modèle directement)
 */
offerSchema.pre("findOneAndDelete", async function (next) {
  try {
    const offer = await this.model.findOne(this.getFilter());
    if (offer) {
      await Application.deleteMany({ offer: offer._id });
    }
    next();
  } catch (err) {
    next(err);
  }
});

export default mongoose.model("Offer", offerSchema);
