import React, { useEffect, useState } from "react";
import axios from "axios";
import MatchedOfferCard from "../../components/MatchOfferCard";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { AnimatePresence, motion } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Matches = () => {
  const [resumeId, setResumeId] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const token = localStorage.getItem("token");

  // Récupérer resumeId
  useEffect(() => {
    if (!token) return;
    const fetchResume = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/resumes/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?._id) setResumeId(res.data._id);
      } catch (err) {
        console.error(err);
        toast.error("Impossible de récupérer votre CV");
      }
    };
    fetchResume();
  }, [token]);

  // Récupérer matches
  useEffect(() => {
    if (!resumeId) return;
    const fetchMatches = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `http://localhost:5001/api/match/offers/${resumeId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data?.success && res.data.data?.matches) {
          const matchesWithFavorites = res.data.data.matches.map(m => ({
            ...m,
            offer: { ...m.offer, isFavorite: m.offer.isFavorite || false },
          }));
          setMatches(matchesWithFavorites);
        }
      } catch (err) {
        console.error(err);
        toast.error("Erreur lors du fetch des matches");
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, [resumeId, token]);

  const filteredMatches = matches.filter(({ offer, matchScore }) => {
    if (matchScore < 30 || matchScore > 100) return false;
    if (
      searchQuery &&
      !offer.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !offer.company.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;
    return true;
  });

  // Postuler
  const handleApply = async (offerId) => {
    try {
      const res = await axios.post(
        `http://localhost:5001/api/applications/${offerId}/apply`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message || "Candidature envoyée !");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Impossible de postuler à cette offre.");
    }
  };

  // Toggle favoris
  const handleToggleFavorite = async (offerId) => {
    const offer = matches.find(m => m.offer._id === offerId)?.offer;
    if (!offer) return;

    const currentlyFavorite = offer.isFavorite;

    // Mise à jour locale immédiate
    setMatches(prev =>
      prev.map(m =>
        m.offer._id === offerId
          ? { ...m, offer: { ...m.offer, isFavorite: !currentlyFavorite } }
          : m
      )
    );

    try {
      if (!currentlyFavorite) {
        const res = await axios.post(
          `http://localhost:5001/api/favorites/${offerId}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data.alreadyFavorite) toast.info("Offre déjà en favoris !");
        else toast.success("Offre ajoutée aux favoris !");
      } else {
        await axios.delete(`http://localhost:5001/api/favorites/${offerId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.info("Offre retirée des favoris.");
      }
    } catch (err) {
      console.error(err);

      // Revert en cas d'erreur
      setMatches(prev =>
        prev.map(m =>
          m.offer._id === offerId
            ? { ...m, offer: { ...m.offer, isFavorite: currentlyFavorite } }
            : m
        )
      );
      toast.error("Erreur lors de la modification des favoris.");
    }
  };

  if (loading) return <p>Chargement des matches...</p>;
  if (filteredMatches.length === 0) return <p>Aucune offre correspondante trouvée.</p>;

  return (
    <div className="container mx-auto px-4 py-6">
      <h2 className="text-2xl font-bold mb-6">Ces offres vous correspondent</h2>

      {/* Barre de recherche */}
      <div className="mb-6 relative">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Rechercher dans vos matchs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Grille des matches */}
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
        <AnimatePresence>
          {filteredMatches.map(({ offer, matchScore, matchedSkills }) => (
            <motion.div
              key={offer._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <MatchedOfferCard
                offer={{ ...offer, matchScore, matchedSkills }}
                onApply={() => handleApply(offer._id)}
                onToggleFavorite={() => handleToggleFavorite(offer._id)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  );
};

export default Matches;
