import React, { useState } from 'react';
import { QuizQuestion, SourceData } from '../types';
import { CheckCircle2, XCircle, ChevronRight, ChevronLeft, AlertCircle, ExternalLink } from 'lucide-react';

interface QuizModeProps {
  questions: QuizQuestion[];
  onComplete: (score: number, total: number) => void;
  sources?: SourceData[];
}

/**
 * Composant Moteur de Quiz.
 * Gère l'affichage séquentiel des questions, la logique de validation instantanée,
 * et la navigation bidirectionnelle (précédent/suivant).
 */
export const QuizMode: React.FC<QuizModeProps> = ({ questions, onComplete, sources }) => {
  // --- ÉTATS ---
  
  // Index de la question actuellement affichée (0 à length-1)
  const [currentIndex, setCurrentIndex] = useState(0); 
  
  // Tableau stockant l'état de chaque réponse.
  // Initialisé avec 'null' (pas de réponse).
  // Si l'utilisateur répond à la question i, userAnswers[i] contient l'index de l'option choisie.
  // Cette structure de données permet de conserver l'historique si l'utilisateur revient en arrière.
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>(new Array(questions.length).fill(null));

  // --- VARIABLES DÉRIVÉES (Calculées à chaque rendu) ---
  const currentQuestion = questions[currentIndex];
  
  // La réponse enregistrée pour la question courante (ou null)
  const selectedOption = userAnswers[currentIndex];
  
  // Booléen : La question courante a-t-elle été répondue ?
  const isAnswered = selectedOption !== null;
  
  // Calcul dynamique du score total en parcourant tout le tableau des réponses
  const currentScore = userAnswers.reduce((acc, answer, index) => {
    // Si une réponse existe ET qu'elle correspond à l'index correct de la question correspondante
    if (answer !== null && questions[index] && answer === questions[index].correctIndex) {
      return (acc || 0) + 1;
    }
    return acc || 0;
  }, 0);

  // --- GESTIONNAIRES D'ÉVÉNEMENTS ---

  /**
   * Appelé lorsqu'un utilisateur clique sur une option de réponse.
   * En mode "Correction Instantanée", le choix est définitif pour cette session.
   */
  const handleOptionSelect = (index: number) => {
    if (isAnswered) return; // Verrouillage : Impossible de changer après validation
    
    // Mise à jour immuable du tableau des réponses
    const newAnswers = [...userAnswers];
    newAnswers[currentIndex] = index;
    setUserAnswers(newAnswers);
  };

  /**
   * Navigation vers la question suivante ou finalisation du quiz.
   */
  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Fin du quiz : on remonte le score final au parent
      onComplete(currentScore || 0, questions.length);
    }
  };

  /**
   * Navigation vers la question précédente.
   */
  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="max-w-3xl mx-auto w-full px-4 sm:px-0">
      
      {/* BARRE D'ÉTAT : Progression et Score temps réel */}
      <div className="mb-6 flex justify-between items-center text-slate-400 text-sm font-medium">
        <span>Question {currentIndex + 1} / {questions.length}</span>
        <span>Score: {currentScore}</span>
      </div>

      <div className="bg-slate-800 rounded-2xl shadow-xl border border-slate-700 overflow-hidden">
        
        {/* ÉNONCÉ DE LA QUESTION */}
        <div className="p-8 border-b border-slate-700">
          <h3 className="text-xl font-semibold text-white leading-relaxed">
            {currentQuestion.question}
          </h3>
        </div>

        {/* LISTE DES OPTIONS */}
        <div className="p-8 space-y-4 bg-slate-900/50">
          {currentQuestion.options.map((option, index) => {
            // Détermination dynamique du style des boutons selon l'état (répondu ou non, correct ou faux)
            let buttonStyle = "border-slate-700 bg-slate-800 hover:border-teal-500 hover:bg-teal-900/20 text-slate-300";
            let icon = null;

            if (isAnswered) {
              // ÉTAT RÉPONDU : On révèle les couleurs
              if (index === currentQuestion.correctIndex) {
                // C'est la BONNE réponse (toujours affichée en vert pour pédagogie)
                buttonStyle = "border-green-500 bg-green-900/20 text-green-400 ring-1 ring-green-500";
                icon = <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />;
              } else if (index === selectedOption) {
                // C'est la réponse de l'utilisateur, et elle est FAUSSE (car index != correctIndex ici)
                buttonStyle = "border-red-500 bg-red-900/20 text-red-400";
                icon = <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />;
              } else {
                // Autres options non pertinentes : on les estompe
                buttonStyle = "border-slate-700 bg-slate-800 text-slate-500 opacity-60";
              }
            } else if (selectedOption === index) {
               // (Cas théorique ici car validation instantanée, mais utile pour animation de clic)
               buttonStyle = "border-teal-500 bg-teal-900/30 ring-1 ring-teal-500 text-teal-300";
            }

            return (
              <button
                key={index}
                onClick={() => handleOptionSelect(index)}
                disabled={isAnswered} // Désactive le clic une fois répondu
                className={`w-full text-left p-5 rounded-xl border transition-all flex items-center justify-between group ${buttonStyle}`}
              >
                <span className="text-base font-medium">{option}</span>
                {icon}
              </button>
            );
          })}
        </div>

        {/* NAVIGATION SECONDAIRE (Avant réponse) */}
        {/* Permet de revenir en arrière même si on n'a pas répondu à la question actuelle */}
        {!isAnswered && currentIndex > 0 && (
          <div className="px-8 pb-8 pt-2 bg-slate-900/50">
            <button
              onClick={handlePrev}
              className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium"
            >
              <ChevronLeft className="w-4 h-4" />
              Question précédente
            </button>
          </div>
        )}

        {/* FEEDBACK & EXPLICATION (Après réponse) */}
        {isAnswered && (
          <div className="p-8 bg-blue-900/20 border-t border-blue-800 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex gap-3 mb-4">
              <AlertCircle className="w-6 h-6 text-blue-400 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-blue-300 mb-1">Explication</h4>
                <p className="text-blue-200 text-sm leading-relaxed">
                  {currentQuestion.explanation}
                </p>
                {currentQuestion.sourceContext && (
                   <p className="mt-2 text-xs text-blue-400 font-medium">Source: {currentQuestion.sourceContext}</p>
                )}
              </div>
            </div>
            
            {/* Barre de navigation post-réponse */}
            <div className="flex justify-between items-center pt-4">
              {currentIndex > 0 ? (
                 <button
                    onClick={handlePrev}
                    className="flex items-center gap-2 text-blue-300 hover:text-white transition-colors text-sm font-medium"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Précédent
                  </button>
              ) : (
                <div></div> /* Spacer pour alignement à droite du bouton Suivant */
              )}

              <button
                onClick={handleNext}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors shadow-sm shadow-blue-900/50"
              >
                {currentIndex === questions.length - 1 ? 'Voir les résultats' : 'Question suivante'}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SECTION SOURCES (GROUNDING) */}
      {/* Affiche les liens Web utilisés par l'IA pour générer ces questions */}
      {sources && sources.length > 0 && (
        <div className="mt-8 pt-4 border-t border-slate-800">
           <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Sources vérifiées</h5>
           <div className="flex flex-wrap gap-2">
             {sources.map((src, idx) => (
               <a 
                key={idx} 
                href={src.uri} 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs bg-slate-800 text-slate-400 border border-slate-700 px-3 py-1.5 rounded-full hover:bg-slate-700 hover:text-slate-200 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                <span className="truncate max-w-[200px]">{src.title || src.uri}</span>
               </a>
             ))}
           </div>
        </div>
      )}
    </div>
  );
};