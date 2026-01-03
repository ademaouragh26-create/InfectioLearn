import React from 'react';
import { Trophy, RotateCw, Home } from 'lucide-react';

interface ResultsProps {
  score: number;
  total: number;
  onRestart: () => void; // Fonction pour relancer le MÊME contenu
  onHome: () => void;    // Fonction pour retourner à l'accueil et générer un NOUVEAU contenu
}

/**
 * Composant Résultats.
 * Affiche le score final, un feedback textuel basé sur la performance,
 * et permet de naviguer vers la suite.
 */
export const Results: React.FC<ResultsProps> = ({ score, total, onRestart, onHome }) => {
  // Calcul du pourcentage de réussite
  const percentage = Math.round((score / total) * 100);
  
  // Variables locales pour le feedback visuel
  let message = "";
  let color = "";

  // Logique métier : Feedback adaptatif selon le score
  if (percentage >= 80) {
    message = "Excellent ! Vous maîtrisez ce sujet.";
    color = "text-green-400"; // Vert pour la réussite
  } else if (percentage >= 50) {
    message = "Bien, mais des révisions sont nécessaires.";
    color = "text-yellow-400"; // Jaune pour le moyen
  } else {
    message = "Continuez à étudier, ça va venir !";
    color = "text-red-400"; // Rouge pour l'échec/encouragement
  }

  return (
    <div className="max-w-md mx-auto bg-slate-800 rounded-3xl shadow-xl overflow-hidden p-8 text-center border border-slate-700">
      
      {/* Icône Trophée Centrée */}
      <div className="mb-6 flex justify-center">
        <div className="bg-yellow-900/20 p-6 rounded-full">
           <Trophy className="w-16 h-16 text-yellow-500" />
        </div>
      </div>
      
      <h2 className="text-3xl font-bold text-white mb-2">Session terminée</h2>
      <p className={`text-lg font-medium mb-8 ${color}`}>{message}</p>

      {/* BLOC STATISTIQUES */}
      <div className="bg-slate-900/50 rounded-2xl p-6 mb-8 border border-slate-700">
        <span className="block text-slate-400 text-sm uppercase tracking-wider font-semibold mb-1">Votre Score</span>
        {/* Affichage grand format du score */}
        <span className="text-5xl font-black text-white">{score}<span className="text-2xl text-slate-500">/{total}</span></span>
        <span className="block text-slate-400 font-medium mt-2">{percentage}% de réussite</span>
      </div>

      {/* ACTIONS */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={onRestart}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 border-slate-600 text-slate-300 font-semibold hover:border-slate-500 hover:bg-slate-700 transition-all"
        >
          <RotateCw className="w-5 h-5" />
          Réessayer
        </button>
        <button
          onClick={onHome}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 transition-all shadow-lg shadow-teal-500/20"
        >
          <Home className="w-5 h-5" />
          Nouveau
        </button>
      </div>
    </div>
  );
};