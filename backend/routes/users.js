import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import User from '../models/User.js';

const router = express.Router();

// ---------------- GET current user profile ----------------
router.get('/profile', authenticate, async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Utilisateur non authentifié' });

    // Récupérer l'utilisateur complet depuis la DB
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });

    res.json({
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage || null
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ---------------- UPDATE user profile ----------------
router.put('/profile', authenticate, upload.single('profileImage'), async (req, res) => {
  try {
    const updates = { ...req.body };

    if (req.file) {
      updates.profileImage = `/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ---------------- GET all users (admin only) ----------------
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const role = req.query.role;
    const query = {};
    if (role) query.role = role;

    const users = await User.find(query)
      .select('-password')
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ---------------- GET user by ID ----------------
router.get('/:id', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Seul l’admin ou l’utilisateur lui-même peut voir le profil complet
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
      const publicInfo = {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        company: user.company,
        profileImage: user.profileImage
      };
      return res.json({ user: publicInfo });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ---------------- DELETE user (admin only) ----------------
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ---------------- TOGGLE user active status (admin only) ----------------
router.patch('/:id/toggle-status', authenticate, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
