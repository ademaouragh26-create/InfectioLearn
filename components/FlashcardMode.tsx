import React, { useState } from 'react';
import { FlashcardItem } from '../types';
import { RotateCcw, ArrowRight, ArrowLeft } from 'lucide-react';

interface FlashcardModeProps {
  cards: FlashcardItem[];
  onBack: () => void;
}

/**
 * Composant Flashcard Mode.
 * Présente une interface de révision type "Anki".
 * Utilise des classes CSS spécifiques (définies dans index.html) pour l'effet de retournement 3D.
 */
export const FlashcardMode: React.FC<FlashcardModeProps> = ({ cards, onBack }) => {
  // --- ÉTATS ---
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false); // État booléen : false = Recto, true = Verso

  const currentCard = cards[currentIndex];

  /**
   * Navigation Suivante.
   * Gère la réinitialisation de l'état de retournement pour que la nouvelle carte arrive côté Recto.
   */
  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation(); // Empêche la propagation du clic (évite de flipper la carte si on clique sur la flèche)
    if (currentIndex < cards.length - 1) {
      setIsFlipped(false); // On remet la carte à l'endroit
      // Petit délai (150ms) pour que l'utilisateur ne voie pas le contenu changer PENDANT l'animation de retour
      setTimeout(() => setCurrentIndex((prev) => prev + 1), 150);
    }
  };

  /**
   * Navigation Précédente.
   */
  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex((prev) => prev - 1), 150);
    }
  };

  /**
   * Action de retournement (Flip).
   * Bascule simplement l'état booléen qui contrôle la classe CSS.
   */
  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  return (
    <div className="max-w-2xl mx-auto w-full px-4 h-[600px] flex flex-col">
      {/* En-tête de navigation */}
      <div className="mb-4 flex justify-between items-center text-slate-400 font-medium text-sm">
        <button onClick={onBack} className="hover:text-white transition-colors">
          &larr; Quitter
        </button>
        <span>Carte {currentIndex + 1} / {cards.length}</span>
      </div>

      {/* ZONE DE LA CARTE INTERACTIVE */}
      {/* Le clic sur toute cette zone déclenche le retournement */}
      <div className="flex-grow relative card-flip-container cursor-pointer" onClick={handleFlip}>
        
        {/* LE FLIPPER : L'élément qui subit la rotation CSS transform */}
        <div className={`card-flipper w-full h-full ${isFlipped ? 'card-flip-active' : ''}`}>
          
          {/* --- FACE AVANT (RECTO) --- */}
          <div className="card-front bg-slate-800 rounded-2xl shadow-xl border border-slate-700 p-8 flex flex-col items-center justify-center text-center">
            <span className="absolute top-6 left-6 text-xs font-bold text-teal-400 uppercase tracking-widest bg-teal-900/30 px-2 py-1 rounded">
              Question / Cas
            </span>
            <h3 className="text-2xl font-semibold text-white leading-snug">
              {currentCard.front}
            </h3>
            <p className="absolute bottom-6 text-slate-500 text-sm animate-pulse">
              Cliquez pour révéler la réponse
            </p>
          </div>

          {/* --- FACE ARRIÈRE (VERSO) --- */}
          {/* Note : bg-black pour distinguer visuellement la réponse */}
          <div className="card-back bg-black rounded-2xl shadow-xl border border-slate-800 p-8 flex flex-col items-center justify-center text-center text-white">
             <span className="absolute top-6 left-6 text-xs font-bold text-teal-300 uppercase tracking-widest bg-slate-900 px-2 py-1 rounded">
              Réponse
            </span>
            {/* Scrollbar interne si le texte est trop long */}
            <div className="overflow-y-auto max-h-full custom-scrollbar w-full">
               <h3 className="text-xl font-medium leading-relaxed mb-4">
                {currentCard.back}
              </h3>
              {currentCard.details && (
                <div className="mt-6 pt-6 border-t border-slate-800 w-full text-left">
                  <p className="text-sm text-slate-400 italic">
                    {currentCard.details}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* BARRE DE CONTRÔLES INFÉRIEURE */}
      <div className="mt-8 flex justify-center items-center gap-6">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`p-3 rounded-full border-2 transition-all ${
            currentIndex === 0
              ? 'border-slate-800 text-slate-700 cursor-not-allowed'
              : 'border-slate-700 text-slate-400 hover:border-teal-500 hover:text-teal-400'
          }`}
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        {/* Bouton explicite pour retourner la carte (en plus du clic sur la zone) */}
        <button
           onClick={(e) => { e.stopPropagation(); setIsFlipped(!isFlipped); }}
           className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-medium transition-colors border border-slate-700"
        >
          <RotateCcw className="w-4 h-4" />
          Retourner
        </button>

        <button
          onClick={handleNext}
          disabled={currentIndex === cards.length - 1}
          className={`p-3 rounded-full border-2 transition-all ${
            currentIndex === cards.length - 1
              ? 'border-slate-800 text-slate-700 cursor-not-allowed'
              : 'border-slate-700 text-slate-400 hover:border-teal-500 hover:text-teal-400'
          }`}
        >
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};