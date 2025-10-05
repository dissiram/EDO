// routes/uploads.js
import express from "express";
import multer from "multer";
import { authenticate } from "../middleware/auth.js"; 
import Upload from "../models/Upload.js";
import path from "path";
import fs from "fs";

const router = express.Router();

// Dossier d'uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Config multer
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// ------------------- Upload générique -------------------
router.post("/", authenticate, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Fichier manquant" });

    const file = await Upload.create({
      userId: req.user._id,
      filename: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      type: req.body.type || "image",
    });

    res.status(201).json(file);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ------------------- Upload image de profil -------------------
router.post("/profile", authenticate, upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Fichier manquant" });
  res.status(201).json({ filename: req.file.filename });
});

// ------------------- Upload image/video d'un bloc -------------------
router.post("/block", authenticate, upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Fichier manquant" });
  res.status(201).json({ filename: req.file.filename });
});

// ------------------- Lister fichiers de l'utilisateur -------------------
router.get("/me", authenticate, async (req, res) => {
  try {
    const items = await Upload.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
