import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/database.js';
import errorHandler from './middleware/errorHandler.js';

// Routes
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import resumeRoutes from './routes/resume.js';
import portfolioRoutes from './routes/portfolios.js';
import uploadRoutes from "./routes/uploads.js";
import offerRoutes from "./routes/offers.js";
import applicationRoutes from './routes/application.js';
import statsRoutes from "./routes/stats.js";
import matchRoutes from "./routes/matchRoutes.js";
import favoritesRoutes from "./routes/favorites.js";
import adminOfferRoutes from "./routes/adminOffers.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5001;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/portfolios', portfolioRoutes);
app.use("/api/uploads", uploadRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/applications', applicationRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/match", matchRoutes);
app.use("/api/favorites", favoritesRoutes);
app.use("/api/admin/offers",adminOfferRoutes);


// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'MiakpoDo API is running' });
});

// Error handling middleware
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(` MiakpoDo server running on port ${PORT}`);
});