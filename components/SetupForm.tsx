import React, { useState } from 'react';
import { GenerationType, UserConfig } from '../types';
import { BookOpen, Layers, BrainCircuit, Search } from 'lucide-react';

interface SetupFormProps {
  onStart: (config: UserConfig) => void; // Fonction callback pour remonter la configuration au parent
  isLoading: boolean;                    // État de chargement pour désactiver le formulaire
}

/**
 * Composant Formulaire de Configuration.
 * C'est le point d'entrée de l'expérience utilisateur.
 * Gère les inputs contrôlés pour le sujet, le type et la quantité.
 */
export const SetupForm: React.FC<SetupFormProps> = ({ onStart, isLoading }) => {
  // --- ÉTATS LOCAUX DU FORMULAIRE ---
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState<number>(10); // Valeur par défaut raisonnable
  const [type, setType] = useState<GenerationType>(GenerationType.QUIZ);

  /**
   * Gestionnaire de soumission du formulaire.
   * Effectue une validation basique avant d'appeler la prop onStart.
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // Empêche le rechargement de la page standard HTML
    
    // Validation : On ne soumet que si un sujet est entré et la quantité est positive
    if (topic.trim() && count > 0) {
      // Clamping (bornage) de la valeur entre 1 et 100 pour éviter les abus ou erreurs API
      const finalCount = Math.min(Math.max(count, 1), 100);
      onStart({ topic, count: finalCount, type });
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
      
      {/* En-tête visuel avec icône et titre */}
      <div className="bg-teal-700 p-8 text-center text-white">
        <h2 className="text-3xl font-bold mb-2 flex items-center justify-center gap-3">
          <BrainCircuit className="w-8 h-8" />
          InfectioLearn
        </h2>
        <p className="opacity-90">Plateforme de révision pour résidents</p>
      </div>

      <div className="p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* CHAMP SUJET (Text Input) */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Sujet de révision
            </label>
            <div className="relative group">
              {/* Icône de recherche positionnée en absolu à l'intérieur de l'input */}
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-500 group-focus-within:text-teal-400 transition-colors" />
              </div>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="block w-full pl-12 pr-4 py-4 bg-slate-900 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-lg"
                placeholder="Ex: Endocardites, VIH, Paludisme grave..."
              />
            </div>
            <p className="text-xs text-slate-500">
              L'IA utilisera Google Search pour trouver les données les plus récentes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* SÉLECTEUR DE MODE (Boutons Radio stylisés) */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-300 uppercase tracking-wider">
                Mode d'apprentissage
              </label>
              <div className="grid grid-cols-2 gap-3">
                {/* Bouton Mode Quiz */}
                <button
                  type="button"
                  onClick={() => setType(GenerationType.QUIZ)}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                    type === GenerationType.QUIZ
                      ? 'border-teal-500 bg-teal-900/30 text-teal-400'
                      : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600 hover:bg-slate-750'
                  }`}
                >
                  <Layers className="w-6 h-6 mb-2" />
                  <span className="font-medium">Quiz QCM</span>
                </button>
                {/* Bouton Mode Flashcard */}
                <button
                  type="button"
                  onClick={() => setType(GenerationType.FLASHCARD)}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                    type === GenerationType.FLASHCARD
                      ? 'border-teal-500 bg-teal-900/30 text-teal-400'
                      : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600 hover:bg-slate-750'
                  }`}
                >
                  <BookOpen className="w-6 h-6 mb-2" />
                  <span className="font-medium">Flashcards</span>
                </button>
              </div>
            </div>

            {/* SÉLECTEUR DE QUANTITÉ (Slider + Input + Presets) */}
            <div className="space-y-3">
              <div className="flex justify-between items-end mb-1">
                <label className="block text-sm font-semibold text-slate-300 uppercase tracking-wider">
                  Quantité (1-100)
                </label>
                {/* Input numérique manuel pour plus de précision */}
                <input 
                  type="number" 
                  min="1" 
                  max="100" 
                  value={count} 
                  onChange={(e) => setCount(parseInt(e.target.value) || 0)}
                  className="w-16 text-center py-1 px-2 bg-slate-900 border border-slate-600 rounded-lg text-sm font-bold text-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              
              <div className="px-1">
                {/* Curseur (Range Input) */}
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={count}
                  onChange={(e) => setCount(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
              </div>
              
              {/* Boutons de sélection rapide (Presets) */}
              <div className="flex justify-between gap-1.5 pt-1">
                {[5, 10, 20, 50, 100].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setCount(num)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      count === num
                        ? 'bg-teal-600 text-white shadow-md'
                        : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* BOUTON D'ACTION PRINCIPAL */}
          <button
            type="submit"
            disabled={isLoading} // Désactivé pendant l'appel API
            className={`w-full py-4 px-6 rounded-xl text-white font-bold text-lg shadow-lg transform transition-all hover:-translate-y-0.5 active:translate-y-0 ${
              isLoading
                ? 'bg-slate-700 cursor-not-allowed text-slate-500' // Style inactif
                : 'bg-teal-600 hover:bg-teal-700 hover:shadow-teal-500/20' // Style actif
            }`}
          >
            {isLoading ? 'Génération en cours...' : 'Commencer la session'}
          </button>
        </form>
      </div>
    </div>
  );
};