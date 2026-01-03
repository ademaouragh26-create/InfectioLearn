import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GenerationType, GeneratedContent, QuizQuestion, FlashcardItem, SourceData } from "../types";

// --- CONFIGURATION DU CLIENT API ---
// Initialisation du client avec la clé API injectée par l'environnement d'exécution (process.env).
// C'est ici qu'on établirait la connexion sécurisée avec Google Cloud Vertex AI ou AI Studio.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- DÉFINITION DES SCHÉMAS (STRUCTURED OUTPUT) ---
// L'utilisation de schémas (Response Schema) est fondamentale pour une application fiable.
// Cela force le LLM à répondre EXCLUSIVEMENT avec du JSON valide respectant cette structure,
// évitant ainsi les erreurs de parsing côté client.

/**
 * Schéma pour le mode Quiz.
 * Définit une structure { questions: [...] } où chaque question a des champs typés.
 */
const quizSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING, description: "L'énoncé de la question clinique ou théorique." },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "4 options de réponse possibles, dont une seule est correcte."
          },
          correctIndex: { type: Type.INTEGER, description: "L'index (0-3) de la réponse correcte dans le tableau options." },
          explanation: { type: Type.STRING, description: "Une explication détaillée et pédagogique justifiant la réponse correcte et expliquant pourquoi les autres sont fausses." },
          sourceContext: { type: Type.STRING, description: "Citation de la source officielle (ex: IDSA, SPILF, OMS) si applicable." }
        },
        // Liste des champs obligatoires que le modèle DOIT générer
        required: ["question", "options", "correctIndex", "explanation"]
      }
    }
  }
};

/**
 * Schéma pour le mode Flashcards.
 * Structure plus simple { cards: [...] } avec recto/verso.
 */
const flashcardSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    cards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          front: { type: Type.STRING, description: "Le recto : Une question courte, un nom de pathologie, ou un micro-cas clinique." },
          back: { type: Type.STRING, description: "Le verso : La réponse concise et les points clés." },
          details: { type: Type.STRING, description: "Détails supplémentaires contextuels (épidémiologie, traitement, etc.) optionnels." }
        },
        required: ["front", "back"]
      }
    }
  }
};

/**
 * Génère le matériel pédagogique en appelant l'API Gemini.
 * 
 * @param topic - Le sujet médical demandé par l'utilisateur.
 * @param count - Le nombre d'items à générer.
 * @param type - Le format (Quiz ou Flashcard).
 * @returns Une promesse contenant les données parsées et les sources.
 */
export const generateStudyMaterial = async (
  topic: string,
  count: number,
  type: GenerationType
): Promise<GeneratedContent> => {
  
  // Choix du modèle : 'gemini-3-flash' est choisi pour son excellent ratio vitesse/intelligence,
  // idéal pour des interactions en temps réel nécessitant un raisonnement structuré.
  const modelName = 'gemini-3-flash-preview';
  
  // SYSTEM INSTRUCTION (Prompt Système) :
  // Définit le "Persona" de l'IA. Ici, on spécifie le rôle d'expert médical pour garantir
  // la qualité et la précision technique des réponses. On insiste sur la langue française.
  const systemInstruction = `
    Tu es un Professeur expert en Maladies Infectieuses et Tropicales. 
    Ta mission est de créer du matériel pédagogique de haute qualité pour des résidents (internes) en médecine.
    Le contenu doit être précis, à jour, basé sur les dernières recommandations (SPILF, IDSA, ESCMID, etc.), et d'un niveau difficile adapté aux spécialistes.
    La langue de sortie doit être le Français.
    Utilise impérativement Google Search pour vérifier les dernières recommandations avant de générer le contenu.
  `;

  // PROMPT UTILISATEUR :
  // Instruction spécifique à la demande courante.
  const prompt = type === GenerationType.QUIZ 
    ? `Génère ${count} questions à choix multiples (QCM) complexes sur le thème : "${topic}".`
    : `Génère ${count} flashcards de révision avancée sur le thème : "${topic}".`;

  // Sélection dynamique du schéma en fonction du type demandé
  const schema = type === GenerationType.QUIZ ? quizSchema : flashcardSchema;

  try {
    // APPEL API
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        // Outil Grounding : Permet à l'IA d'accéder au web pour des infos à jour (crucial en médecine)
        tools: [{ googleSearch: {} }],
        // Configuration JSON Mode strict
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    // TRAITEMENT DE LA RÉPONSE
    const jsonText = response.text;
    if (!jsonText) throw new Error("L'API Gemini a retourné une réponse vide.");

    // Parsing du JSON (garanti valide grâce au responseSchema)
    const parsedData = JSON.parse(jsonText);
    
    // EXTRACTION DES SOURCES (GROUNDING)
    // On récupère les métadonnées de recherche pour afficher les liens sources à l'utilisateur.
    // C'est une bonne pratique UX pour la crédibilité de l'IA.
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources: SourceData[] = [];
    
    if (groundingChunks) {
        groundingChunks.forEach((chunk: any) => {
            if (chunk.web?.uri && chunk.web?.title) {
                sources.push({
                    title: chunk.web.title,
                    uri: chunk.web.uri
                });
            }
        });
    }

    // Retour standardisé selon le type
    if (type === GenerationType.QUIZ) {
      return {
        quizData: parsedData.questions as QuizQuestion[],
        sources
      };
    } else {
      return {
        flashcardData: parsedData.cards as FlashcardItem[],
        sources
      };
    }

  } catch (error) {
    // Gestion centralisée des erreurs API (log serveur, transformation d'erreur pour l'UI, etc.)
    console.error("Erreur critique dans le service Gemini:", error);
    throw error; // On propage l'erreur pour que l'UI puisse afficher un message à l'utilisateur
  }
};