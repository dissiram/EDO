import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useOffers } from "../../contexts/OfferContext.jsx";
import OfferCard from "../../components/OfferCard.jsx";

export default function MyOffers() {
  const { offers, fetchUserOffers, deleteOffer, loading, error } = useOffers();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [offerToDelete, setOfferToDelete] = useState(null); // pour modal
  const navigate = useNavigate();
  const offersPerPage = 6;

  useEffect(() => {
    fetchUserOffers();
  }, []);

  const filteredOffers = useMemo(() => {
    if (!Array.isArray(offers)) return [];
    return offers.filter((offer) =>
      !searchTerm ||
      (offer.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (offer.company || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [offers, searchTerm]);

  // Pagination
  const indexOfLastOffer = currentPage * offersPerPage;
  const indexOfFirstOffer = indexOfLastOffer - offersPerPage;
  const currentOffers = filteredOffers.slice(indexOfFirstOffer, indexOfLastOffer);
  const totalPages = Math.ceil(filteredOffers.length / offersPerPage);

  // Gestion suppression
  const confirmDelete = async () => {
    if (!offerToDelete) return;
    try {
      await deleteOffer(offerToDelete._id);
      toast.success("Offre supprimée avec succès !");
      setOfferToDelete(null);

      // Ajuste la page si nécessaire
      if (currentOffers.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    } catch (err) {
      toast.error("Erreur lors de la suppression !");
    }
  };

  const cancelDelete = () => setOfferToDelete(null);

  const handleEdit = (offer) => {
    navigate(`/dashboard/announcer/offers/editOffer/${offer._id}`);
  };

  if (loading) return <p>Chargement...</p>;
  if (error) return <p>Erreur: {error}</p>;

  return (
    <div className="p-6">
      <ToastContainer position="top-right" autoClose={3000} />
      
      {/* Recherche */}
      <input
        type="text"
        placeholder="Rechercher..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="w-full p-2 border mb-4 rounded"
      />

      {/* Liste des offres */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {currentOffers.map((offer) => (
          <OfferCard
            key={offer._id}
            offer={offer}
            onEdit={() => handleEdit(offer)}
            onDelete={() => setOfferToDelete(offer)} // ouvre modal
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-4 space-x-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              onClick={() => setCurrentPage(num)}
              className={`px-3 py-1 border rounded ${currentPage === num ? 'bg-blue-600 text-white' : ''}`}
            >
              {num}
            </button>
          ))}
        </div>
      )}

      {/* Modal de confirmation */}
      {offerToDelete && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white p-6 rounded shadow-lg w-80">
            <h2 className="text-lg font-semibold mb-4">Confirmer la suppression</h2>
            <p className="mb-4">Voulez-vous vraiment supprimer l'offre "{offerToDelete.title}" ?</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={cancelDelete}
                className="px-4 py-2 border rounded hover:bg-gray-100"
              >
                Annuler
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
