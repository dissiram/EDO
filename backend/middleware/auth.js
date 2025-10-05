import jwt from "jsonwebtoken";
import User from "../models/User.js";
import mongoose from "mongoose";

const normalize = (r) => (r ? String(r).toLowerCase().trim() : null);

// authenticate: vérifie le token, attache req.user { id, role, roleDb? }
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Access denied. No token provided." });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // role venant du token (normalisée)
    const tokenRole = normalize(decoded.role);

    // attacher info minimale
    req.user = { id: decoded.userId, role: tokenRole, _tokenPayload: decoded };

    // optionnel : récupérer l'utilisateur en DB pour vérifier isActive et roleDb
    try {
      if (mongoose.Types.ObjectId.isValid(decoded.userId)) {
        const dbUser = await User.findById(decoded.userId).select("role isActive");
        if (dbUser) {
          req.user.roleDb = normalize(dbUser.role);
          if (dbUser.isActive === false) return res.status(401).json({ message: "User inactive." });
        }
      }
    } catch (err) {
      // Ne pas bloquer l'auth si la DB échoue — on continue avec le token
      console.warn("Warning: could not fetch user from DB during authenticate:", err.message);
    }

    console.log("AUTHENTICATE:", { userId: req.user.id, roleToken: req.user.role, roleDb: req.user.roleDb });
    next();
  } catch (err) {
    console.error("AUTHENTICATE ERROR:", err.message);
    return res.status(401).json({ message: "Invalid token." });
  }
};

// authorize(...allowedRoles):
// accepte si roleToken ou roleDb correspond à allowedRoles.
// DEV bypass: si NODE_ENV === "development", accepte ?forceRole=recruiter or header x-dev-force-role: recruiter
export const authorize = (...allowedRoles) => (req, res, next) => {
  const allowed = allowedRoles.map(r => normalize(r));

  const roleToken = normalize(req.user?.role);
  const roleDb = normalize(req.user?.roleDb);

  // alias map si besoin
  const roleAliases = { announcer: "recruiter", user: "candidate" };
  const mapRole = (r) => (r ? (roleAliases[r] || r) : r);

  const effectiveTokenRole = mapRole(roleToken);
  const effectiveDbRole = mapRole(roleDb);

  console.log("AUTHORIZE check -> allowed:", allowed, "tokenRole:", effectiveTokenRole, "dbRole:", effectiveDbRole);

  if (allowed.includes(effectiveTokenRole) || allowed.includes(effectiveDbRole)) {
    return next();
  }

  // DEV bypass via query param or header (ONLY in development)
  if (process.env.NODE_ENV === "development") {
    const forced = normalize(req.query?.forceRole) || normalize(req.header("x-dev-force-role"));
    if (forced) {
      const effectiveForced = mapRole(forced);
      console.log("AUTHORIZE dev bypass - forced role:", effectiveForced);
      if (allowed.includes(effectiveForced)) return next();
    }
  }

  return res.status(403).json({ message: "Access denied. Insufficient permissions." });
};
