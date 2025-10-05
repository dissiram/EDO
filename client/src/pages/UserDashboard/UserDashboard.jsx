import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  BellIcon,
  EnvelopeIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  BuildingOfficeIcon
} from "@heroicons/react/24/outline";
import OfferCard from "../../components/OfferCard";

export default function UserDashboard() {
  const [user, setUser] = useState(null);
  const [offers, setOffers] = useState([]);
  const [filteredOffers, setFilteredOffers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [notificationsCount, setNotificationsCount] = useState(3);
  const [messagesCount, setMessagesCount] = useState(2);
  const [notification, setNotification] = useState(null);
  const offersPerPage = 6;

  const API_URL = "http://localhost:5001/api";

  // 🔹 Auto-hide notification
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // 🔹 Récupération profil utilisateur
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(`${API_URL}/users/profile`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        setUser(res.data.user);
      } catch (err) {
        console.error("Erreur fetch user:", err);
      }
    };
    fetchUser();
  }, []);

  // 🔹 Récupération des offres
  useEffect(() => {
    const fetchOffers = async () => {
      setIsLoading(true);
      try {
        const res = await axios.get(`${API_URL}/offers`);
        setOffers(res.data);
        setFilteredOffers(res.data);
      } catch (err) {
        console.error("Erreur chargement offres:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOffers();
  }, []);

  // 🔹 Récupération favoris et application
  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await axios.get(`${API_URL}/favorites`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const favoriteIds = res.data.map(f => f.offer ? f.offer._id : f._id);

        setOffers(prev => prev.map(o => ({ ...o, isFavorite: favoriteIds.includes(o._id) })));
        setFilteredOffers(prev => prev.map(o => ({ ...o, isFavorite: favoriteIds.includes(o._id) })));
      } catch (err) {
        console.error("Erreur chargement favoris:", err);
      }
    };

    if (offers.length > 0) fetchFavorites();
  }, [offers]);

  // 🔹 Filtrage offres en temps réel
  useEffect(() => {
    const filtered = offers.filter(offer =>
      offer.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredOffers(filtered);
    setCurrentPage(1);
  }, [searchTerm, offers]);

  // 🔹 Pagination
  const indexOfLastOffer = currentPage * offersPerPage;
  const indexOfFirstOffer = indexOfLastOffer - offersPerPage;
  const currentOffers = filteredOffers.slice(indexOfFirstOffer, indexOfLastOffer);
  const totalPages = Math.ceil(filteredOffers.length / offersPerPage);

  // 🔹 Actions
  const toggleMenu = () => setMenuOpen(!menuOpen);
  const handleMenuClick = (option) => {
    setMenuOpen(false);
    if (option === "cv") window.location.href = "/dashboard/user/mycv";
    else if (option === "portfolio") window.location.href = "/dashboard/user/myportfolio";
    else if (option === "notifications") window.location.href = "/notifications";
    else if (option === "messages") window.location.href = "/messages";
  };

  const handleApply = async (offerId) => {
    try {
      await axios.post(`${API_URL}/applications/${offerId}/apply`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setNotification({ type: "success", message: "Candidature envoyée avec succès !" });
    } catch (err) {
      console.error(err);
      setNotification({ type: "error", message: err.response?.data?.message || "❌ Erreur lors de la candidature" });
    }
  };

  // 🔹 Toggle favoris
  const handleToggleFavorite = async (offerId, isFavorite) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      if (isFavorite) {
        await axios.delete(`${API_URL}/favorites/${offerId}`, { headers: { Authorization: `Bearer ${token}` } });
        setNotification({ type: "success", message: "Offre retirée des favoris" });
      } else {
        const res = await axios.post(`${API_URL}/favorites/${offerId}`, {}, { headers: { Authorization: `Bearer ${token}` } });
        if (res.data.alreadyFavorite) {
          setNotification({ type: "info", message: "Cette offre est déjà dans vos favoris" });
        } else {
          setNotification({ type: "success", message: "Offre ajoutée aux favoris" });
        }
      }

      setOffers(prev => prev.map(o => o._id === offerId ? { ...o, isFavorite: !isFavorite } : o));
      setFilteredOffers(prev => prev.map(o => o._id === offerId ? { ...o, isFavorite: !isFavorite } : o));
    } catch (err) {
      console.error("Erreur toggle favoris:", err.response?.data || err.message);
      setNotification({ type: "error", message: "Erreur lors de la mise à jour des favoris" });
    }
  };

  const clearSearch = () => setSearchTerm("");
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const nextPage = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
  const prevPage = () => currentPage > 1 && setCurrentPage(currentPage - 1);
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    if (endPage - startPage + 1 < maxVisiblePages) startPage = Math.max(1, endPage - maxVisiblePages + 1);
    for (let i = startPage; i <= endPage; i++) pageNumbers.push(i);
    return pageNumbers;
  };

  return (
    <div className="flex flex-col bg-gray-50 min-h-screen p-6 space-y-6">
      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className={`fixed top-4 right-4 px-4 py-3 rounded-lg shadow-lg text-white font-medium z-50
              ${notification.type === "success" ? "bg-green-500" : notification.type === "info" ? "bg-blue-500" : "bg-red-500"}`}
          >
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header + barre recherche + notifications */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="lg:flex-1">
          <h1 className="text-3xl font-bold text-gray-900">Salut, {user?.username || "Utilisateur"} !</h1>
          <p className="text-gray-600 mt-1">Découvrez vos offres disponibles</p>
        </div>
        <div className="relative lg:flex-1 max-w-2xl">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par titre, entreprise, lieu..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"
          />
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => handleMenuClick("notifications")} className="relative p-2 text-gray-600 hover:text-indigo-600 transition-colors">
            <BellIcon className="h-6 w-6" />
            {notificationsCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{notificationsCount}</span>}
          </button>
          <button onClick={() => handleMenuClick("messages")} className="relative p-2 text-gray-600 hover:text-indigo-600 transition-colors">
            <EnvelopeIcon className="h-6 w-6" />
            {messagesCount > 0 && <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{messagesCount}</span>}
          </button>
          <div className="relative">
            <img
              src="/avatar.png"
              alt="Avatar"
              className="h-12 w-12 rounded-full cursor-pointer border-2 border-indigo-500"
              onClick={toggleMenu}
              onError={(e) => { e.target.src = 'https://via.placeholder.com/48x48/3B82F6/FFFFFF?text=U'; }}
            />
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg z-50">
                <button className="block w-full text-left px-4 py-3 hover:bg-indigo-50 transition-colors border-b border-gray-100" onClick={() => handleMenuClick("cv")}>Mon CV</button>
                <button className="block w-full text-left px-4 py-3 hover:bg-indigo-50 transition-colors border-b border-gray-100" onClick={() => handleMenuClick("portfolio")}>Mon Portfolio</button>
                <button className="block w-full text-left px-4 py-3 hover:bg-indigo-50 transition-colors" onClick={() => { localStorage.removeItem("token"); window.location.href = "/login"; }}>Déconnexion</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chargement */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="inline-flex items-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mr-3"></div>
            <p className="text-gray-600 text-lg">Chargement des offres...</p>
          </div>
        </div>
      )}

      {/* Offres */}
      {!isLoading && filteredOffers.length > 0 && (
        <>
          <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
            <p className="text-gray-700 font-medium">{filteredOffers.length} offre{filteredOffers.length > 1 ? "s" : ""} trouvée{filteredOffers.length > 1 ? "s" : ""}</p>
            {filteredOffers.length > offersPerPage && <p className="text-gray-500 text-sm">Page {currentPage} sur {totalPages}</p>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentOffers.map((offer) => (
              <OfferCard
                key={offer._id}
                offer={offer}
                onApply={handleApply}
                onToggleFavorite={() => handleToggleFavorite(offer._id, offer.isFavorite)}
              />
            ))}
          </div>
        </>
      )}

      {/* Pagination */}
      {!isLoading && totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2 mt-8">
          <button onClick={prevPage} disabled={currentPage === 1} className={`p-2 rounded-lg border transition-colors ${currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 border-gray-300'}`} aria-label="Page précédente">
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          {getPageNumbers().map((number) => (
            <button key={number} onClick={() => paginate(number)} className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors ${currentPage === number ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-indigo-50 hover:text-indigo-600'}`} aria-label={`Page ${number}`}>
              {number}
            </button>
          ))}
          <button onClick={nextPage} disabled={currentPage === totalPages} className={`p-2 rounded-lg border transition-colors ${currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 border-gray-300'}`} aria-label="Page suivante">
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Message si aucune offre */}
      {!isLoading && filteredOffers.length === 0 && (
        <div className="text-center py-16">
          <div className="bg-white rounded-lg p-8 shadow-sm max-w-md mx-auto">
            <BuildingOfficeIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">{searchTerm ? "Aucune offre ne correspond à votre recherche" : "Aucune offre disponible"}</h3>
            <p className="text-gray-500">{searchTerm ? "Essayez d'autres mots-clés ou modifiez vos filtres" : "Revenez plus tard pour découvrir de nouvelles offres"}</p>
          </div>
        </div>
      )}
    </div>
  );
}
