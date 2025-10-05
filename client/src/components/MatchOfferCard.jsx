import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import {
  BriefcaseIcon,
  CalendarIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolidIcon } from "@heroicons/react/24/solid";

export default function MatchedOfferCard({ offer, onApply, onToggleFavorite }) {
  const [expanded, setExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const contentRef = useRef(null);

  // Met à jour isFavorite quand l'offre change depuis le parent
  useEffect(() => {
    setIsFavorite(offer.isFavorite || false);
  }, [offer.isFavorite]);

  useEffect(() => {
    if (contentRef.current) {
      setIsOverflowing(contentRef.current.scrollHeight > 300);
    }
  }, [offer]);

  const toggleExpand = () => setExpanded(!expanded);

  const truncateText = (text, length = 100) => {
    if (!text) return "";
    return text.length > length && !expanded ? text.slice(0, length) + "..." : text;
  };

  const getMatchColor = (score) => {
    if (score >= 90) return "bg-green-100 text-green-700";
    if (score >= 80) return "bg-blue-100 text-blue-700";
    if (score >= 70) return "bg-orange-100 text-orange-700";
    return "bg-gray-100 text-gray-700";
  };

  const handleFavoriteClick = async () => {
    if (!onToggleFavorite) return;
    await onToggleFavorite(); // parent gère le toggle
  };

  return (
    <div className="bg-white shadow-md rounded-xl p-6 border border-gray-100 hover:shadow-lg transition-all relative">
      {/* Header : badge + favoris */}
      <div className="flex justify-between items-start mb-2">
        <div className="flex gap-2 flex-wrap">
          <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full flex items-center gap-1 text-xs font-medium">
            <BriefcaseIcon className="h-4 w-4" /> {offer.contractType || "Emploi"}
          </div>
          {offer.matchScore !== undefined && (
            <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${getMatchColor(offer.matchScore)}`}>
              <SparklesIcon className="h-4 w-4" /> {offer.matchScore}% match
            </div>
          )}
        </div>

        {/* Cœur favoris */}
        <button
          onClick={handleFavoriteClick}
          className="p-1 rounded-full hover:bg-gray-100 transition"
        >
          <HeartSolidIcon
            className={`h-5 w-5 transition-colors ${isFavorite ? "text-red-500" : "text-gray-400"}`}
          />
        </button>
      </div>

      {/* Contenu */}
      <div className="relative">
        <motion.div
          ref={contentRef}
          className="overflow-hidden"
          initial={false}
          animate={{ height: expanded ? "auto" : isOverflowing ? "180px" : "auto" }}
          transition={{ duration: 0.3 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{offer.title}</h3>
          <p className="text-blue-600 font-medium mb-2">{offer.company}</p>

          <div className="flex flex-wrap gap-2 mb-3">
            {offer.location && (
              <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs">{offer.location}</span>
            )}
            {offer.skills && offer.skills.split(",").map((skill, idx) => (
              <span key={idx} className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs">{skill.trim()}</span>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 text-gray-500 text-sm mb-3">
            <div className="flex items-center gap-1">
              <MapPinIcon className="h-4 w-4" /> {offer.location || "Non précisé"}
            </div>
            <div className="flex items-center gap-1">
              <CurrencyDollarIcon className="h-4 w-4" /> {offer.salary || "N/A"}
            </div>
            {offer.deadline && (
              <div className="flex items-center gap-1">
                <CalendarIcon className="h-4 w-4" /> Clôture: {new Date(offer.deadline).toLocaleDateString()}
              </div>
            )}
          </div>

          {offer.description && (
            <div className="mb-3 border-l-4 border-gray-200 pl-3 text-gray-700 text-sm">
              {truncateText(offer.description)}
            </div>
          )}
        </motion.div>

        {!expanded && isOverflowing && (
          <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-white to-transparent"></div>
        )}
      </div>

      {/* Voir plus / Voir moins */}
      {isOverflowing && (
        <button
          onClick={toggleExpand}
          className="flex items-center justify-center w-full mt-3 text-indigo-600 hover:text-indigo-800 text-sm font-medium"
        >
          {expanded ? "Voir moins" : "Voir plus"}
        </button>
      )}

      {/* Bouton Postuler */}
      <button
        onClick={() => onApply(offer._id)}
        className="mt-4 w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
      >
        Postuler
      </button>
    </div>
  );
}
