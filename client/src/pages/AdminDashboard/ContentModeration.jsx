import React, { useState, useEffect } from "react";
import axios from "axios";
import { Eye, CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ContentModeration = () => {
  const [offers, setOffers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const categories = ["Technologie", "Design", "Management", "Marketing", "Finance", "Autre"];

  // --- Récupérer toutes les offres admin ---
  const fetchOffers = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5001/api/admin/offers", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      // Assure que chaque offre a un statut
      const normalizedOffers = res.data.map((offer) => ({
        ...offer,
        status: offer.status || "pending",
      }));

      setOffers(normalizedOffers);
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la récupération des offres");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  // --- Supprimer une offre ---
  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette offre ?")) return;
    try {
      await axios.delete(`http://localhost:5001/api/admin/offers/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setOffers((prev) => prev.filter((o) => o._id !== id));
      toast.success("Offre supprimée avec succès");
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la suppression");
    }
  };

  // --- Changer le statut ---
  const handleChangeStatus = async (id, newStatus) => {
    try {
      const res = await axios.patch(
        `http://localhost:5001/api/admin/offers/${id}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );

      // Met à jour l'offre dans le state avec le statut exact
      setOffers((prev) =>
        prev.map((o) => (o._id === id ? { ...o, status: res.data.status } : o))
      );

      toast.success(`Statut changé en "${newStatus}"`);
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la mise à jour du statut");
    }
  };

  // --- Filtrage ---
  const filteredOffers = offers.filter((offer) => {
    const matchesSearch =
      offer.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.author?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || offer.status === statusFilter;
    const matchesCategory = categoryFilter === "all" || offer.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusBadge = (status) => {
    const badges = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
    };
    return badges[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "approved":
        return <CheckCircle className="w-4 h-4" />;
      case "rejected":
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  if (loading) return <p className="text-center py-6">Chargement...</p>;

  return (
    <div className="p-6">
      <ToastContainer position="top-right" autoClose={3000} />

      <h2 className="text-3xl font-bold mb-2">Modération des annonces</h2>
      <p className="text-gray-600 mb-6">Gérer et modérer les offres publiées</p>

      {/* Barre de recherche et filtres */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="Rechercher par titre ou auteur..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full md:w-1/3 px-4 py-2 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-1/4 px-4 py-2 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="approved">Approuvées</option>
          <option value="rejected">Rejetées</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="w-full md:w-1/4 px-4 py-2 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">Toutes catégories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl shadow-sm bg-white">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-3 px-6">Offre</th>
              <th className="text-left py-3 px-6">Catégorie</th>
              <th className="text-left py-3 px-6">Statut</th>
              <th className="text-left py-3 px-6">Date</th>
              <th className="text-left py-3 px-6">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOffers.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-500">
                  Aucune offre trouvée
                </td>
              </tr>
            )}
            {filteredOffers.map((offer) => (
              <tr key={offer._id} className="hover:bg-gray-50">
                <td className="py-4 px-6">
                  <p className="font-medium">{offer.title}</p>
                  <p className="text-sm text-gray-600">Par {offer.author || "—"}</p>
                </td>
                <td className="py-4 px-6">{offer.category}</td>
                <td className="py-4 px-6">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(
                      offer.status
                    )}`}
                  >
                    {getStatusIcon(offer.status)}
                    <span className="ml-1 capitalize">
                      {offer.status === "pending"
                        ? "En attente"
                        : offer.status === "approved"
                        ? "Approuvée"
                        : "Rejetée"}
                    </span>
                  </span>
                </td>
                <td className="py-4 px-6 text-sm">
                  {offer.createdAt
                    ? new Date(offer.createdAt).toLocaleDateString("fr-FR")
                    : "—"}
                </td>
                <td className="py-4 px-6 flex gap-2">
                  <button
                    onClick={() => handleChangeStatus(offer._id, "approved")}
                    className="px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                  >
                    Approuver
                  </button>
                  <button
                    onClick={() => handleChangeStatus(offer._id, "rejected")}
                    className="px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                  >
                    Rejeter
                  </button>
                  <button
                    onClick={() => handleDelete(offer._id)}
                    className="px-2 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                  >
                    Supprimer
                  </button>
                  <button
                    className="px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                    title="Voir détails"
                  >
                    <Eye className="w-4 h-4 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ContentModeration;
