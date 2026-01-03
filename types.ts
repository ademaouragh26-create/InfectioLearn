/**
 * --- DÉFINITION DES TYPES ET INTERFACES ---
 * Ce fichier centralise tous les contrats de données de l'application TypeScript.
 * Une bonne typologie garantit la robustesse du code et facilite la maintenance.
 */

/**
 * Machine à états de l'application (Application State Machine).
 * Définit les différentes vues possibles. L'application ne peut être que dans UN seul de ces états à la fois.
 */
export enum AppMode {
  SETUP = 'SETUP',         // Écran d'accueil : Formulaire de configuration
  LOADING = 'LOADING',     // État transitoire : Appel API Gemini en cours
  QUIZ = 'QUIZ',           // Mode Interactif : L'utilisateur répond aux QCM
  FLASHCARD = 'FLASHCARD', // Mode Interactif : L'utilisateur révise avec les cartes
  RESULTS = 'RESULTS',     // Écran de fin : Résumé des performances
  ERROR = 'ERROR'          // État d'échec : Affichage des erreurs API (fallback)
}

/**
 * Type de génération demandé à l'IA.
 * Utilisé pour orienter le prompt engineering dans le service Gemini.
 */
export enum GenerationType {
  QUIZ = 'QUIZ',
  FLASHCARD = 'FLASHCARD'
}

/**
 * Modèle de données pour une question de Quiz.
 * Doit correspondre exactement à la structure JSON renvoyée par l'IA.
 */
export interface QuizQuestion {
  question: string;        // L'énoncé
  options: string[];       // Tableau fixe de 4 chaînes de caractères (les choix)
  correctIndex: number;    // Entier (0-3) pointant vers la bonne réponse dans 'options'
  explanation: string;     // Texte pédagogique expliquant pourquoi la réponse est correcte
  sourceContext?: string;  // (Optionnel) Référence à une recommandation (ex: "SPILF 2023")
}

/**
 * Modèle de données pour une Flashcard (Carte mémoire).
 */
export interface FlashcardItem {
  front: string;           // Recto : Le stimulus (Question, Terme, Cas clinique)
  back: string;            // Verso : La réponse ou définition
  details?: string;        // (Optionnel) Contexte supplémentaire affiché au verso
}

/**
 * Données de Grounding (Sources vérifiables).
 * L'API Gemini retourne des métadonnées lorsqu'elle utilise Google Search.
 * Nous les stockons pour afficher les liens sources à l'utilisateur.
 */
export interface SourceData {
  title?: string;          // Titre de la page web source
  uri?: string;            // URL de la source
}

/**
 * Conteneur global du contenu généré.
 * C'est l'objet principal retourné par notre service `geminiService`.
 */
export interface GeneratedContent {
  quizData?: QuizQuestion[];    // Présent si type === QUIZ
  flashcardData?: FlashcardItem[]; // Présent si type === FLASHCARD
  sources?: SourceData[];       // Sources utilisées pour générer ce contenu (pour la transparence)
}

/**
 * Configuration utilisateur saisie dans le formulaire d'accueil.
 */
export interface UserConfig {
  topic: string;           // Sujet libre (ex: "Antibiorésistance")
  count: number;           // Quantité demandée (limitée techniquement à 100)
  type: GenerationType;    // Le format désiré
}

/**
 * (Optionnel) Interface pour typer l'état complexe du Quiz si on utilisait useReducer.
 * Actuellement géré via plusieurs useState dans QuizMode.
 */
export interface QuizState {
  currentindex: number;
  score: number;
  answers: number[];
  isFinished: boolean;
}

/**
 * (Optionnel) Interface pour l'état des Flashcards.
 */
export interface FlashcardState {
  currentIndex: number;
  isFlipped: boolean;
}