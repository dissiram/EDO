import React from "react";

export default function SearchBar({ value, onChange, placeholder = "Rechercher..." }) {
  return (
    <div className="mb-6 relative">
      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
          />
        </svg>
      </span>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 
                   focus:ring-2 focus:ring-indigo-500 focus:outline-none
                   dark:bg-gray-800 dark:text-white dark:border-gray-600"
      />
    </div>
  );
}
