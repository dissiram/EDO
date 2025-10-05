import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Bars3Icon,
  XMarkIcon,
  BriefcaseIcon,
  FolderIcon,
  AdjustmentsHorizontalIcon,
  StarIcon,
  ClipboardDocumentListIcon,
  DocumentTextIcon,
  ChartBarIcon,
  NewspaperIcon,
  InboxArrowDownIcon,
  UsersIcon,
  ShieldCheckIcon,
  PresentationChartBarIcon
} from "@heroicons/react/24/outline";
import { createPortal } from "react-dom";
import logo from "../assets/iconnew.svg";

const UserSidebar = ({ role }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tooltip, setTooltip] = useState({ text: "", top: 0, left: 0, visible: false });

  let links = [];

  if (role === "candidate") {
    links = [
      { name: "Offres", path: "/dashboard/user", icon: BriefcaseIcon },
      { name: "Mon CV", path: "/dashboard/user/cv", icon: DocumentTextIcon },
      { name: "Portfolio", path: "/dashboard/user/portfolio", icon: FolderIcon },
      { name: "Matchs", path: "/dashboard/user/matches", icon: AdjustmentsHorizontalIcon },
      { name: "Favoris", path: "/dashboard/user/favorites", icon: StarIcon },
      { name: "Mes Candidatures", path: "/dashboard/user/candidatures", icon: ClipboardDocumentListIcon },
    ];
  } else if (role === "recruiter") {
    links = [
      { name: "Tableau de bord", path: "/dashboard/announcer", icon: ChartBarIcon },
      { name: "Créer une offre", path: "/dashboard/announcer/create", icon: ClipboardDocumentListIcon },
      { name: "Mes annonces", path: "/dashboard/announcer/offers", icon: NewspaperIcon },
      { name: "Candidatures reçues", path: "/dashboard/announcer/candidatures", icon: InboxArrowDownIcon },
    ];
  } else if (role === "admin") {
    links = [
      { name: "Tableau de bord", path: "/dashboard/admin", icon: ChartBarIcon },
      { name: "Gestion utilisateurs", path: "/dashboard/admin/useradmin", icon: UsersIcon },
      { name: "Modération annonces", path: "/dashboard/admin/moderation", icon: ShieldCheckIcon },
      { name: "Statistiques", path: "/dashboard/admin/stats", icon: PresentationChartBarIcon },
    ];
  }

  const handleMouseEnter = (e, text) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      text,
      top: rect.top + rect.height / 2,
      left: rect.right + 8, // décale le tooltip à droite de l’icône
      visible: true,
    });
  };

  const handleMouseLeave = () => {
    setTooltip({ ...tooltip, visible: false });
  };

  return (
    <>
      {/* Bouton hamburger mobile */}
      <div className="lg:hidden fixed top-2 left-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-white bg-blue-900 p-2 rounded-2xl focus:outline-none"
        >
          {isOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <div
        className={`min-h-screen ml-px rounded-4xl m-5 p-6 shadow-lg transform transition-transform duration-300 z-40
        ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 lg:static`}
      >
        {/* Logo */}
        <div className="flex items-center justify-center mb-10">
          <NavLink to="/">
            <img src={logo} alt="logo" className="w-8 sm:w-9 md:w-10 h-auto" />
          </NavLink>
        </div>

        {/* Liens avec icônes */}
        <div className="flex flex-col space-y-6 items-center">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <div key={link.name} className="relative">
                <NavLink
                  to={link.path}
                  end
                  className={({ isActive }) =>
                    `flex items-center justify-center w-12 h-12 rounded-lg transition-colors duration-200
                    ${isActive ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`
                  }
                  onClick={() => setIsOpen(false)}
                  onMouseEnter={(e) => handleMouseEnter(e, link.name)}
                  onMouseLeave={handleMouseLeave}
                >
                  <Icon className="h-6 w-6" />
                </NavLink>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tooltip */}
      {tooltip.visible &&
        createPortal(
          <div
            style={{
              position: "fixed",
              top: tooltip.top,
              left: tooltip.left,
              transform: "translateY(-50%)",
              backgroundColor: "#2563EB",
              color: "white",
              padding: "4px 8px",
              borderRadius: "4px",
              fontSize: "0.75rem",
              whiteSpace: "nowrap",
              zIndex: 9999,
            }}
          >
            {tooltip.text}
          </div>,
          document.body
        )}
    </>
  );
};

export default UserSidebar;
