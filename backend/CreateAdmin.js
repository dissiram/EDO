import mongoose from "mongoose";
import User from "./models/User.js"; 

async function createAdmin() {
  try {
    // Connexion à MongoDB
    await mongoose.connect("mongodb://127.0.0.1:27017/miakpododb"); 
    // Vérifie si l’admin existe déjà
    const existingAdmin = await User.findOne({ email: "admin@gmail.com" });
    if (existingAdmin) {
      console.log(" Un admin existe déjà !");
      return;
    }

    // Création d’un admin
    const admin = new User({
      firstName: "admin",
      lastName:"ADMIN",
      email: "admin@gmail.com",
      password: "123456", 
      role: "admin",
    });
 // adapte le chemin selon ton arborescence


createAdmin();

    await admin.save();
    console.log(" Admin créé avec succès !");
  } catch (err) {
    console.error(" Erreur :", err.message);
  } finally {
    mongoose.disconnect();
  }
}

createAdmin();
