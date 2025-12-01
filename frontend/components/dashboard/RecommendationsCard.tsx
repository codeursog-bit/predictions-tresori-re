import React from 'react';

// Composant temporaire pour résoudre l'erreur dans page.tsx
const RecommendationsCard: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg col-span-1 flex flex-col justify-between">
      <h2 className="text-lg font-semibold text-cyan-700 mb-4">
        🚀 Conseils & Prédictions
      </h2>
      <p className="text-gray-600">
        Vos recommandations personnalisées basées sur l'IA (en cours de développement).
      </p>
      <button className="mt-4 w-full bg-cyan-500 text-white py-2 rounded-lg hover:bg-cyan-600 transition duration-150">
        Voir le plan d'action
      </button>
    </div>
  );
};

export default RecommendationsCard;