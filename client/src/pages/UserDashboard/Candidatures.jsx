import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { toast } from "react-toastify";

export default function Candidatures() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hiddenApplications, setHiddenApplications] = useState(() => {
    return JSON.parse(localStorage.getItem("hiddenApplications") || "[]");
  });
  const [modal, setModal] = useState({ visible: false, type: "", appId: null });

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    localStorage.setItem("hiddenApplications", JSON.stringify(hiddenApplications));
  }, [hiddenApplications]);

  const fetchApplications = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5001/api/applications/my-history",
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      setApplications(res.data);
    } catch (err) {
      console.error("Erreur récupération candidatures :", err);
      toast.error("Erreur lors du chargement des candidatures");
    }
  };

  // Fonction pour vérifier si l'offre est encore active
  const isOfferValid = (deadline) => {
    if (!deadline) return false;
    const today = new Date();
    const offerDate = new Date(deadline);
    if (isNaN(offerDate.getTime())) return false;
    return offerDate >= today;
  };

  const canDelete = (application) => {
    return application.status === "En attente" && isOfferValid(application.offer?.deadline);
  };

  const showModal = (type, appId) => {
    setModal({ visible: true, type, appId });
  };

  const handleModalConfirm = async () => {
    const { type, appId } = modal;
    setModal({ visible: false, type: "", appId: null });

    if (type === "hide") {
      setHiddenApplications(prev => [...prev, appId]);
      toast.info("Candidature masquée.");
    } else if (type === "delete") {
      setLoading(true);
      try {
        await axios.delete(
          `http://localhost:5001/api/applications/${appId}`,
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        );
        setApplications(prev => prev.filter(app => app._id !== appId));
        toast.success("Candidature supprimée définitivement.");
      } catch (err) {
        console.error("Erreur suppression candidature :", err);
        toast.error("Erreur lors de la suppression.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleModalCancel = () => {
    setModal({ visible: false, type: "", appId: null });
  };

  const unhideApplication = (appId) => {
    setHiddenApplications(prev => prev.filter(id => id !== appId));
    toast.success("Candidature réaffichée.");
  };

  // Filtrage des candidatures visibles
  const filteredApplications = applications
    .filter(app => !hiddenApplications.includes(app._id))
    .filter(app =>
      app.offer?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.offer?.company.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter(app => statusFilter === "" || app.status === statusFilter);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <main className="flex-1 p-10 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 flex-wrap">
          <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6 w-full sm:w-auto mb-4 sm:mb-0">
            <h1 className="text-3xl font-semibold text-gray-800">Mes Candidatures</h1>
            {hiddenApplications.length > 0 && (
              <button
                onClick={() => hiddenApplications.forEach(id => unhideApplication(id))}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm mt-2 sm:mt-0"
              >
                Afficher les masquées ({hiddenApplications.length})
              </button>
            )}
          </div>

          {/* Recherche & filtre */}
          <div className=" flex flex-col sm:flex-row sm:space-x-4 w-full sm:w-auto mt-5 sm:mt-0">
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <select
              className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 mt-2 sm:mt-0"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="">Tous les statuts</option>
              <option value="En attente">En attente</option>
              <option value="Acceptée">Acceptée</option>
              <option value="Refusée">Refusée</option>
              <option value="En cours de traitement">En cours</option>
            </select>
          </div>
        </div>

        {/* Tableau responsive */}
        <div className="mt-20 overflow-x-auto rounded-lg shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-4 px-6 text-gray-500 text-sm font-medium">Offre</th>
                <th className="py-4 px-6 text-gray-500 text-sm font-medium">Date de candidature</th>
                <th className="py-4 px-6 text-gray-500 text-sm font-medium">Date de clôture</th>
                <th className="py-4 px-6 text-gray-500 text-sm font-medium">Statut offre</th>
                <th className="py-4 px-6 text-gray-500 text-sm font-medium">Statut candidature</th>
                <th className="py-4 px-6 text-gray-500 text-sm font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplications.length > 0 ? filteredApplications.map((app, idx) => (
                <motion.tr
                  key={app._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.3 }}
                  className="odd:bg-white even:bg-gray-50 hover:bg-gray-100 transition"
                >
                  <td className="py-3 px-6">
                    <div className="font-medium text-gray-800">{app.offer?.title}</div>
                    <div className="text-xs text-gray-500">{app.offer?.company}</div>
                  </td>
                  <td className="py-3 px-6 text-gray-600 text-sm">{new Date(app.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 px-6 text-gray-600 text-sm">
                    {app.offer?.deadline ? new Date(app.offer.deadline).toLocaleDateString() : "N/A"}
                  </td>
                  <td className="py-3 px-6">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      isOfferValid(app.offer?.deadline) ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-500'
                    }`}>
                      {isOfferValid(app.offer?.deadline) ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-6">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      app.status==='Acceptée'?'bg-green-100 text-green-700':
                      app.status==='Refusée'?'bg-red-100 text-red-700':
                      app.status==='En cours de traitement'?'bg-blue-100 text-blue-700':
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="py-3 px-6 flex space-x-3">
                    <button
                      onClick={() => showModal("hide", app._id)}
                      className="text-blue-500 hover:text-blue-700 text-sm flex items-center space-x-1 transition"
                    >
                       <span>Masquer</span>
                    </button>
                    {canDelete(app) && (
                      <button
                        onClick={() => showModal("delete", app._id)}
                        disabled={loading}
                        className="text-red-500 hover:text-red-700 text-sm flex items-center space-x-1 transition disabled:opacity-50"
                      >
                         <span>Supprimer</span>
                      </button>
                    )}
                  </td>
                </motion.tr>
              )) : (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-gray-400 text-sm">Aucune candidature</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Modal */}
      <AnimatePresence>
        {modal.visible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50"
          >
            <div className="absolute inset-0 backdrop-blur-sm bg-white/20"></div>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-xl shadow-lg p-6 max-w-sm w-full"
            >
              <h2 className={`text-lg font-semibold mb-3 ${modal.type==='hide'?'text-blue-500':'text-red-500'}`}>
                {modal.type==='hide'?'Masquer la candidature ?':'Supprimer la candidature ?'}
              </h2>
              <p className="text-gray-600 text-sm mb-6 flex items-center space-x-2">
                <span>{modal.type==='hide'?'👁️':'⚠️'}</span>
                <span>{modal.type==='hide'
                  ? "La candidature sera masquée de votre tableau mais reste visible pour le recruteur."
                  : "La candidature sera supprimée définitivement côté recruteur."}
                </span>
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={handleModalCancel}
                  className="px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition text-sm"
                >
                  Annuler
                </button>
                <button
                  onClick={handleModalConfirm}
                  className={`px-4 py-2 rounded-lg text-white ${modal.type==='hide'?'bg-blue-500 hover:bg-blue-600':'bg-red-500 hover:bg-red-600'} text-sm`}
                >
                  Continuer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
