import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  offer: { type: mongoose.Schema.Types.ObjectId, ref: "Offer", required: true },
  folder: {
    type: String,
    enum: ["priority", "applied", "research", "all"],
    default: "all"
  }
}, { timestamps: true });

// Évite les doublons (1 favori max par user/offre)
favoriteSchema.index({ user: 1, offer: 1 }, { unique: true });

export default mongoose.model("Favorite", favoriteSchema);
