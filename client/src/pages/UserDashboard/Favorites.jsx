import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  HeartIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EllipsisVerticalIcon,
  DocumentTextIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

export default function Favorites() {
  const [favoriteOffers, setFavoriteOffers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [openMenu, setOpenMenu] = useState(null);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await axios.get('http://localhost:5001/api/favorites', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setFavoriteOffers(res.data); // res.data = array d'offres directement
      } catch (err) {
        console.error('Erreur récupération favoris:', err);
      }
    };
    fetchFavorites();
  }, []);

  // Supprimer un favori
  const removeFavorite = async (offerId) => {
    try {
      await axios.delete(`http://localhost:5001/api/favorites/${offerId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setFavoriteOffers((prev) => prev.filter((offer) => offer._id !== offerId));
    } catch (err) {
      console.error('Erreur suppression favori:', err);
    }
  };

  // Filtrer les favoris
  const filteredOffers = favoriteOffers.filter((offer) => {
    if (!offer) return false;

    if (
      searchQuery &&
      !offer.title?.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !offer.company?.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Mes Favoris</h1>

        {/* Barre de recherche */}
        <div className="bg-white rounded-2xl shadow-sm p-6 flex gap-4 mb-6">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button className="p-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors">
            <FunnelIcon className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Grid des cartes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredOffers.map((offer) => (
            <motion.div
              key={offer._id}
              className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all relative"
            >
              <div className="p-3 pb-2">
                {/* Menu suppression */}
                <div className="flex items-center justify-end mb-2 relative">
                  <div className="relative">
                    <button
                      onClick={() =>
                        setOpenMenu(openMenu === offer._id ? null : offer._id)
                      }
                      className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <EllipsisVerticalIcon className="h-4 w-4 text-gray-400" />
                    </button>

                    {openMenu === offer._id && (
                      <div className="absolute right-0 mt-1 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                        <button
                          onClick={() => removeFavorite(offer._id)}
                          className="flex items-center px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 w-full"
                        >
                          <TrashIcon className="h-4 w-4 mr-2" />
                          Supprimer
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <h3 className="text-sm font-semibold text-gray-900 mb-1">
                  {offer.title || 'Titre indisponible'}
                </h3>
                <p className="text-xs text-blue-600 font-medium mb-2">
                  {offer.company || 'Entreprise inconnue'}
                </p>

                {offer.notes && (
                  <div className="bg-gray-50 p-2 rounded-md mb-2">
                    <div className="flex items-start space-x-1">
                      <DocumentTextIcon className="h-3 w-3 text-gray-500 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-gray-700">{offer.notes}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-3 py-2 bg-gray-50 border-t border-gray-100 flex justify-between items-center text-xs">
                <span className="text-gray-500">
                  Favori le {new Date(offer.createdAt).toLocaleDateString()}
                </span>
                <button
                  onClick={() => removeFavorite(offer._id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <HeartSolidIcon className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredOffers.length === 0 && (
          <motion.div
            className="text-center py-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <HeartIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun favori trouvé
            </h3>
          </motion.div>
        )}
      </div>
    </div>
  );
}
