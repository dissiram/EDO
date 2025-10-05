import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")) || null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(true);

  const API_URL = "http://localhost:5001"; // backend URL

  // Configure axios headers
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  // Load user from backend if token exists
  useEffect(() => {
    if (token && !user) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const loadUser = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/users/profile`);
      setUser(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      localStorage.setItem("role", res.data.user.role);
    } catch (err) {
      logout();
    } finally {
      setLoading(false);
    }
  };

  // Login
  const login = async ({ token: newToken, userData }) => {
    if (!newToken || !userData) return;

    localStorage.setItem("token", newToken);
    localStorage.setItem("role", userData.role);
    localStorage.setItem("user", JSON.stringify(userData));

    setToken(newToken);
    setUser(userData);
  };

  // Register
  const register = async (userData) => {
    try {
      const res = await axios.post(`${API_URL}/api/auth/register`, userData);
      const { token: newToken, user: newUser } = res.data;

      await login({ token: newToken, userData: newUser });
      return { success: true, token: newToken, user: newUser };
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.message || "Erreur lors de l’inscription",
      };
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common["Authorization"];
  };

  // Update user info locally
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
    localStorage.setItem("role", updatedUser.role);
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isCandidate: user?.role?.toLowerCase() === "candidate" || user?.role?.toLowerCase() === "user",
    isRecruiter: user?.role?.toLowerCase() === "recruiter" || user?.role?.toLowerCase() === "announcer",
    isAdmin: user?.role?.toLowerCase() === "admin",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
