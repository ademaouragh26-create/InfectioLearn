import React, { useState } from 'react';
import { SetupForm } from './components/SetupForm';
import { QuizMode } from './components/QuizMode';
import { FlashcardMode } from './components/FlashcardMode';
import { Results } from './components/Results';
import { generateStudyMaterial } from './services/geminiService';
import { AppMode, GeneratedContent, GenerationType, UserConfig } from './types';
import { AlertTriangle, Loader2 } from 'lucide-react';

/**
 * --- COMPOSANT PRINCIPAL (ROOT) ---
 * 
 * Ce composant agit comme le contrôleur principal de l'application (Orchestrator).
 * Il implémente une machine à états simple pour gérer la navigation entre les écrans.
 * Il ne gère pas la logique métier fine (ex: validation d'une question), mais délègue 
 * aux composants enfants (QuizMode, SetupForm, etc.).
 */
const App: React.FC = () => {
  // --- ÉTATS GLOBAUX ---
  
  // 1. Mode actuel de l'application (l'écran affiché)
  const [mode, setMode] = useState<AppMode>(AppMode.SETUP); 
  
  // 2. Contenu généré par l'IA (Les données du quiz ou des flashcards)
  const [content, setContent] = useState<GeneratedContent | null>(null); 
  
  // 3. Gestion des erreurs (pour affichage utilisateur)
  const [error, setError] = useState<string | null>(null); 
  
  // 4. Résultats temporaires (pour passer du Quiz à l'écran de Résultats)
  const [quizResult, setQuizResult] = useState<{ score: number; total: number } | null>(null);

  /**
   * ACTION : Démarrer une session.
   * Déclenchée par le formulaire de configuration (SetupForm).
   * 
   * Flux de données :
   * 1. Change l'état en LOADING.
   * 2. Appelle le service Gemini.
   * 3. En cas de succès -> Stocke le contenu et change l'état en QUIZ ou FLASHCARD.
   * 4. En cas d'échec -> Affiche l'erreur et retourne en SETUP.
   */
  const handleStart = async (config: UserConfig) => {
    setMode(AppMode.LOADING);
    setError(null); // Reset des erreurs précédentes
    try {
      // Appel asynchrone au service d'IA (peut prendre 2-5 secondes)
      const data = await generateStudyMaterial(config.topic, config.count, config.type);
      setContent(data);
      
      // Aiguillage vers le bon composant selon le type de contenu reçu
      if (config.type === GenerationType.QUIZ) {
        setMode(AppMode.QUIZ);
      } else {
        setMode(AppMode.FLASHCARD);
      }
    } catch (err) {
      console.error(err);
      setError("Une erreur est survenue lors de la génération du contenu. Veuillez vérifier votre clé API ou réessayer avec un autre sujet.");
      setMode(AppMode.SETUP); // Retour case départ pour permettre de réessayer
    }
  };

  /**
   * ACTION : Fin du Quiz.
   * Appelé par le composant QuizMode quand toutes les questions sont passées.
   */
  const handleQuizComplete = (score: number, total: number) => {
    setQuizResult({ score, total });
    setMode(AppMode.RESULTS);
  };

  /**
   * ACTION : Retour à l'accueil (Reset complet).
   * Efface tout le contenu pour démarrer une nouvelle session "from scratch".
   */
  const resetApp = () => {
    setMode(AppMode.SETUP);
    setContent(null);
    setQuizResult(null);
    setError(null);
  };

  /**
   * ACTION : Rejouer la même session.
   * Garde le contenu (content) mais réinitialise l'écran (retour au mode jeu).
   */
  const restartSame = () => {
    setQuizResult(null);
    // On retourne au mode actif en fonction des données déjà présentes en mémoire
    if (content?.quizData) setMode(AppMode.QUIZ);
    else if (content?.flashcardData) setMode(AppMode.FLASHCARD);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-teal-500 selection:text-white">
      
      {/* --- HEADER (Barre de navigation) --- */}
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
           {/* Logo cliquable pour retour accueil */}
           <div className="flex items-center gap-2 cursor-pointer" onClick={resetApp}>
             <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-teal-900/50">I</div>
             <h1 className="font-bold text-xl text-slate-100 tracking-tight">Infectio<span className="text-teal-400">Learn</span></h1>
           </div>
           
           {/* Bouton de navigation contextuel (visible sauf si déjà sur l'accueil) */}
           {mode !== AppMode.SETUP && (
             <button onClick={resetApp} className="text-sm font-medium text-slate-400 hover:text-teal-400 transition-colors">
               Nouveau Thème
             </button>
           )}
        </div>
      </header>

      {/* --- MAIN CONTENT (Zone dynamique) --- */}
      <main className="max-w-5xl mx-auto px-4 py-12 flex flex-col items-center justify-start min-h-[calc(100vh-64px)]">
        
        {/* BANNIÈRE D'ERREUR GLOBALE */}
        {error && (
           <div className="w-full max-w-lg mb-8 bg-red-900/20 border border-red-800 text-red-200 px-6 py-4 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
             <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
             <p>{error}</p>
           </div>
        )}

        {/* --- RENDU CONDITIONNEL SELON L'ÉTAT (State Machine) --- */}

        {/* ÉTAT 1 : CONFIGURATION */}
        {mode === AppMode.SETUP && (
          <div className="w-full flex flex-col items-center animate-in fade-in zoom-in duration-500">
             <div className="text-center max-w-2xl mb-12">
               <h2 className="text-4xl font-extrabold text-white mb-4 leading-tight">
                 Maîtrisez l'infectiologie avec <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">l'Intelligence Artificielle</span>
               </h2>
               <p className="text-lg text-slate-400">
                 Créez des quiz et flashcards sur mesure basés sur les dernières publications médicales. Idéal pour les résidents et internes.
               </p>
             </div>
             <SetupForm onStart={handleStart} isLoading={false} />
          </div>
        )}

        {/* ÉTAT 2 : CHARGEMENT (Appel API en cours) */}
        {mode === AppMode.LOADING && (
          <div className="flex flex-col items-center justify-center py-20 animate-in fade-in duration-700">
            {/* Spinner custom CSS */}
            <div className="relative">
              <div className="w-20 h-20 border-4 border-slate-800 rounded-full"></div>
              <div className="absolute top-0 left-0 w-20 h-20 border-4 border-teal-500 rounded-full border-t-transparent animate-spin"></div>
              <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-teal-500 w-8 h-8" />
            </div>
            <h3 className="mt-8 text-xl font-semibold text-white">Analyse de la littérature médicale...</h3>
            <p className="text-slate-500 mt-2">Nous préparons votre session personnalisée via Gemini</p>
          </div>
        )}

        {/* ÉTAT 3 : JEU QUIZ */}
        {mode === AppMode.QUIZ && content?.quizData && (
          <QuizMode 
            questions={content.quizData} 
            onComplete={handleQuizComplete} 
            sources={content.sources}
          />
        )}

        {/* ÉTAT 4 : JEU FLASHCARDS */}
        {mode === AppMode.FLASHCARD && content?.flashcardData && (
          <FlashcardMode 
            cards={content.flashcardData} 
            onBack={resetApp}
          />
        )}

        {/* ÉTAT 5 : RÉSULTATS */}
        {mode === AppMode.RESULTS && quizResult && (
          <Results 
            score={quizResult.score} 
            total={quizResult.total} 
            onRestart={restartSame} 
            onHome={resetApp} 
          />
        )}
      </main>

    </div>
  );
};

export default App;