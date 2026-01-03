import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

/**
 * --- POINT D'ENTRÉE DE L'APPLICATION ---
 * 
 * Ce fichier est responsable de l'initialisation de l'arbre React.
 * Il fait le lien entre le DOM statique (index.html) et le DOM Virtuel React.
 */

// Récupération de l'élément DOM conteneur
const rootElement = document.getElementById('root');

// Sécurité : On s'assure que l'élément existe avant de continuer pour éviter des crashs silencieux
if (!rootElement) {
  throw new Error("Impossible de trouver l'élément racine (id='root') pour monter l'application");
}

// Création de la racine React (Concurrent Mode activé par défaut avec createRoot)
const root = ReactDOM.createRoot(rootElement);

/**
 * Rendu de l'application.
 * 
 * <React.StrictMode> :
 * Outil de développement qui active des vérifications et avertissements supplémentaires.
 * Note : En développement, cela provoque le double appel des effets (useEffect) pour détecter les effets de bord indésirables.
 * Ce comportement est normal et n'apparaît pas en production.
 */
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);