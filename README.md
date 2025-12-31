📘 README.md – My Web Cleaner Extension
🧹 My Web Cleaner – Nettoyez le Web Comme VOUS l’entendez !

Extension navigateur permettant de masquer définitivement les éléments indésirables d’un site web selon les préférences de l’utilisateur.

🎯 Objectif du projet

Ce projet a été réalisé dans le cadre du défi “Nettoyez le web comme VOUS l’entendez !”.
L’objectif est simple : permettre à l’utilisateur de réorganiser le web selon ses besoins, en masquant les éléments visuellement encombrants (bannières, images, pop-ups, côtés, divs inutiles…).

✔️ Une fois un élément masqué, le choix reste mémorisé — même lors des prochaines visites.
✔️ Chaque utilisateur obtient ainsi une navigation personnalisée, propre et épurée.

Exemple :
Sur un site d’actualité, l’utilisateur masque la sidebar et les pop-ups → lors de la prochaine visite, la page reste propre automatiquement.

🚀 Fonctionnalités principales
🟦 1. Mode Édition (Sélection & Masquage)

Activation du mode édition depuis l’extension.

Survol visuel des blocs (highlight).

Clic = masque l’élément choisi.

🟦 2. Nettoyage persistant

Les éléments masqués sont enregistrés par domaine ou URL complète.

Lors de chaque visite, l’extension applique automatiquement le masquage.

Stockage via chrome.storage.

🟦 3. Gestion des sites nettoyés

Un tableau de gestion permet :

de voir la liste des sites modifiés,

de consulter les catégories masquées,

d’afficher/masquer une catégorie spécifique,

de réinitialiser un site,

de tout réinitialiser (reset global).

🟦 4. Interface utilisateur propre

Navigation fluide.

Aperçu de chaque site sous forme de carte.

Statistiques du nettoyage affichées en temps réel.


📁 Structure du projet

my-web-cleaner-extension/
│
├── manifest.json                  # Déclaration de l'extension et permissions
├── README.md                      # Documentation et instructions
├── icons/                         # Icônes de l'extension
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
│
├── popup/                         # Interface popup (UI de l'extension)
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
│
├── options/                       # Panneau de gestion / options
│   ├── options.html
│   ├── options.css
│   └── options.js
│
├── content-scripts/               # Scripts injectés dans les pages web
│   ├── editor.js                  # Mode édition : survol + clic
│   ├── highlighter.js             # Indicateur visuel des éléments masqués
│   ├── persistence.js             # Gestion du stockage persistant
│   └── before-after.js            # Mode “avant / après”
│
├── background/                    # Scripts de fond pour gérer stockage et événements globaux
│   └── background.js
│
└── assets/                        # Ressources supplémentaires
    ├── styles/                     # Styles communs (CSS)
    │   └── common.css
    └── scripts/                    # Scripts utilitaires
        └── utils.js

🛠️ Installation (Chrome)
Étape 1 – Télécharger l’extension

Téléchargez ce dépôt (bouton Code → Download ZIP)

Décompressez-le dans un dossier.

Étape 2 – Activer le mode développeur

Ouvrir Chrome

Aller à :

chrome://extensions/


Activer le Mode développeur (coin supérieur droit)

Étape 3 – Charger l’extension

Cliquer sur Charger l’extension non empaquetée

Sélectionner le dossier :

my-web-cleaner-extension/


L’extension est maintenant installée ✔️

🧪 Tester l’extension
1️⃣ Activer le mode édition

Ouvrez n’importe quel site web.

Cliquez sur l’icône de l’extension.

Cliquez sur Activer le mode Édition.

2️⃣ Sélectionner les éléments à masquer

Passez votre souris sur les blocs → un encadré apparaît.

Cliquez pour masquer l’élément.

3️⃣ Vérifier le nettoyage persistant

Rechargez la page
➡️ Les éléments masqués restent cachés automatiquement.

4️⃣ Consulter le panneau de gestion

Ouvrir l’extension → onglet “Sites nettoyés”

Afficher les stats :

nombre total d’éléments masqués

catégories masquées

aperçu du site

bouton afficher/masquer par catégorie

6️⃣ Tester le reset

Reset pour un seul site

Reset global (supprime tout)

⚙️ Technologies utilisées

HTML5

CSS3

JavaScript Vanilla

API WebExtensions (Chrome / Firefox)

chrome.storage (persistance des masques)

content scripts

popup system

Aucune librairie externe, aucun framework → extension légère et performante.

🧪 Compatibilité Navigateurs
Navigateur	Compatible	Support
Chrome	✅ Oui	API complète
Edge	✅ Oui	Basé sur Chromium
Brave	✅ Oui	Basé sur Chromium
Firefox	🔄 Bientôt	WebExtensions est compatible

📜 Commandes utiles (développement)

A: Cloner le projet 
git clone https://github.com/khalive/defi1_Noc.git

B: Mise à jour
git pull

C: Pousser vos modifications
git add .
git commit -m "Nouvelle version de l'extension"
git push

👥 Équipe :SMOOD TECH


Projet réalisé pour la Nuit de l’Info

📄 Licence

Projet open-source sous licence MIT.