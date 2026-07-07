# Retro RPG Explorer 🌲⚔️

Un jeu d'exploration RPG 2D rétro entièrement jouable dans le navigateur, construit avec **HTML5**, **CSS3**, **JavaScript ES6** et **Phaser 3**.

Le jeu est hautement optimisé, fluide (60 FPS), responsive (mobile/tablette/PC) et intègre un système de sauvegarde automatique.

---

## 🚀 Comment lancer le projet localement ?

Le projet est conçu pour être **100% autonome et portable**. Il peut être lancé de plusieurs façons très simples :

### 1. Avec VS Code (Live Server)
1. Installez l'extension **Live Server** dans VS Code.
2. Ouvrez le dossier du projet.
3. Cliquez sur le bouton **"Go Live"** en bas à droite de VS Code.
4. Le jeu s'ouvrira automatiquement dans votre navigateur !

### 2. Avec XAMPP / WampServer
1. Copiez les fichiers du projet dans le dossier `htdocs/` de XAMPP (ou `www/` de Wamp).
2. Lancez le module Apache dans votre panneau XAMPP.
3. Ouvrez votre navigateur et allez sur : `http://localhost/rpg-project/index.html`.

### 3. Avec un simple serveur Python (sans installation)
Si vous disposez de Python sur votre machine, ouvrez votre terminal dans le dossier et tapez :
```bash
python -m http.server 3000
```
Puis ouvrez `http://localhost:3000` dans votre navigateur.

---

## 🎮 Commandes du Jeu

### Sur Ordinateur (Clavier) :
*   **Déplacements** :
    *   **Français (AZERTY)** : `Z` (Haut), `Q` (Gauche), `S` (Bas), `D` (Droite)
    *   **Anglais (QWERTY)** : `W` (Haut), `A` (Gauche), `S` (Bas), `D` (Droite)
    *   **Flèches** : Les flèches directionnelles fonctionnent également !
*   **Course / Sprint (Boost)** : Maintenez `Maj (SHIFT)` tout en vous déplaçant.
*   **Inspecter / Dialoguer** : Appuyez sur `E` ou `ESPACE` lorsque vous êtes à côté d'un panneau ou d'un coffre pour lire l'inscription.

### Sur Mobile et Tablette (Tactile) :
*   **Déplacements** : Utilisez le **Joystick Virtuel** fluide à gauche de l'écran (maintenez et glissez dans toutes les directions).
*   **Course / Sprint** : Maintenez le bouton tactile rond **"Sprint"** en bas à droite.
*   **Inspecter** : Cliquez sur le badge vert de notification **"[E] Inspecter ..."** qui apparaît en bas de l'écran lorsque vous approchez d'un élément interactif.
*   **Pause** : Cliquez sur le bouton de pause mobile en haut à droite des contrôles tactiles.

---

## 📂 Structure du Projet

```
Projet/
│
├── index.html                  # Point d'entrée principal (structure HTML5 et HUD)
├── style.css                   # Feuilles de style (Polices, layout, animations, joystick responsive)
│
├── js/                         # Code JavaScript ES6 modulaire
│   ├── main.js                 # Configuration du moteur Phaser 3 et point d'entrée
│   ├── game.js                 # Scène principale du jeu (coordination des modules et boucle de rendu)
│   ├── player.js               # Classe du personnage, gestion des physiques, vitesses et animations
│   ├── camera.js               # Caméra centrée sur le joueur et restreinte aux limites de la carte
│   ├── map.js                  # Chargeur de carte Tiled (.json), création des calques et des collisions
│   ├── controls.js             # Écouteurs de clavier et joystick tactile virtuel analogique
│   ├── collision.js            # Détection des entités interactives (Panneaux, coffres)
│   └── ui.js                   # Liaison DOM (Scores, FPS, dialogues, sauvegarde automatique localStorage)
│
├── assets/
│   └── player.png              # Sprite sheet du personnage (générée en pixel art 96x128)
│
├── tilesets/
│   └── RPG Nature Tileset.png  # Tileset de la carte (généré en pixel art 32x32)
│
└── maps/
    └── world.json              # Carte Tiled au format JSON (60x60 cases, 32px par case)
```

---

## 🗺️ Détails de la Carte (Tiled 60x60)

La carte du monde mesure **60 × 60 cases** (soit **1920 × 1920 pixels**) et est construite de manière organique et réaliste :
*   **Ground (Sol)** : Une immense prairie verdoyante agrémentée de plages de sable chaud au bord des points d'eau.
*   **Path (Chemins)** : Des routes en gravier reliant les différentes régions de la carte, incluant des traversées de ponts.
*   **Water (Eau)** : Deux grands lacs paisibles et un fleuve sinueux traversant toute la carte du nord au sud.
*   **Decoration (Décors)** : Des forêts denses, des rochers massifs, des fleurs colorées sauvages, des barrières de bois protectrices et des panneaux d'indications routières.
*   **Collision** : Un calque de collision invisible d'une précision chirurgicale empêchant le joueur de marcher sur l'eau, les rochers, les troncs d'arbres, les panneaux et les barrières.
*   **AbovePlayer (Effet de profondeur)** : Les feuillages et sommets des arbres sont positionnés sur ce calque. Ainsi, lorsque le joueur marche derrière un arbre, les feuilles s'affichent devant lui, offrant une illusion de profondeur 3D saisissante.

---

## 💾 Système de Sauvegarde automatique

Le jeu sauvegarde automatiquement l'état d'exploration de manière non intrusive :
*   **Données enregistrées** : Position X, Position Y, Direction du joueur, Nom de la zone d'exploration.
*   **Déclenchement** : Sauvegarde automatique dès que le joueur effectue des déplacements réguliers (toutes les 2.5 secondes si mouvement détecté), accompagnée d'un témoin lumineux vert clignotant en bas à gauche de l'écran.
*   **Persistance** : Utilise l'API `LocalStorage` du navigateur. Vous pouvez fermer l'onglet ou rafraîchir la page, le bouton **"Reprendre l'Aventure"** apparaîtra instantanément sur le menu pour vous remettre précisément là où vous vous étiez arrêté !

---

## 🛠️ Architecture Évolutive (Prêt pour extensions)

Le code est écrit en **Programmation Orientée Objet (POO)** moderne et modulaire. Chaque module gère une responsabilité unique. Voici comment ajouter facilement de nouvelles fonctionnalités sans casser le jeu existant :

### 1. Ajouter un nouveau PNJ (avec dialogues)
Dans `js/collision.js`, ajoutez simplement une nouvelle entité dans le tableau des interactables lors de l'initialisation :
```javascript
this.registerTrigger({
    id: 'npc_villageois',
    type: 'npc',
    x: 500, // Coordonnées en pixels
    y: 600,
    radius: 40,
    name: "Vieux Sage",
    action: () => {
        this.scene.events.emit('show-dialog', {
            title: "Vieux Sage",
            message: "Bienvenue jeune explorateur ! Les forêts du Nord cachent de grands mystères..."
        });
    }
});
```

### 2. Ajouter des Maisons & Téléporteurs (Portails)
Vous pouvez enregistrer un trigger de type `'portal'` qui déplace le joueur lorsqu'il marche dessus :
```javascript
this.registerTrigger({
    id: 'teleport_house',
    type: 'portal',
    x: 800,
    y: 300,
    radius: 30,
    name: "Porte de la Maison",
    action: () => {
        // Téléporte le joueur à l'intérieur
        this.player.setPosition(2000, 2000); // Zone d'intérieur de maison sur la carte
        this.scene.events.emit('show-dialog', {
            title: "Maison",
            message: "Vous entrez dans la chaumière du garde."
        });
    }
});
```

### 3. Ajouter un cycle Jour/Nuit
Vous pouvez ajouter un calque de teinte global dans la méthode `update()` de `js/game.js` en utilisant un filtre de couleur Phaser sur la caméra principale :
```javascript
// Exemple simple de teinte de nuit
this.cameras.main.setTint(0x555588); // Teinte bleue nuit sombre
```

---

## 🎨 Spécifications de Conception

*   **Aesthetic Alignment** : Utilisation d'une charte graphique minimaliste haut de gamme de teinte anthracite sombre (`stone-900`) contrastée par des accents vert émeraude élégants (`emerald-500`).
*   **Crisp Pixel Art** : Phaser est configuré avec `pixelArt: true` et `roundPixels: true` pour éviter tout flou lors des mouvements ou des zooms, conservant ainsi le charme authentique du rétro-gaming.
*   **Performance 60 FPS** : Chargement et instanciation uniques de la carte et du spritesheet pour consommer un minimum de processeur et de mémoire, assurant un jeu ultra-fluide même sur d'anciens téléphones mobiles.
