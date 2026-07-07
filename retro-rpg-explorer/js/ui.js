/**
 * Class managing the DOM-based UI overlays, HUD updates, dialogue boxes, and saving.
 */
export class UIManager {
    /**
     * @param {Phaser.Scene} scene - The active Phaser scene
     */
    constructor(scene) {
        this.scene = scene;

        // Cache DOM elements
        this.hud = document.getElementById('game-hud');
        this.loadingScreen = document.getElementById('loading-screen');
        this.mainMenu = document.getElementById('main-menu');
        this.pauseMenu = document.getElementById('pause-menu');
        
        this.loadingBar = document.getElementById('loading-bar');
        this.loadingText = document.getElementById('loading-text');
        
        this.fpsVal = document.getElementById('fps-val');
        this.coordX = document.getElementById('coord-x');
        this.coordY = document.getElementById('coord-y');
        this.mapName = document.getElementById('map-name');
        this.saveStatus = document.getElementById('save-status');

        this.dialogElement = null;

        // Set up event listeners from Phaser
        this.setupEventBindings();
    }

    /**
     * Set up UI listeners and DOM button event handlers.
     */
    setupEventBindings() {
        // Play (New Game)
        document.getElementById('btn-play').addEventListener('click', () => {
            this.clearSave();
            this.hideMenuAndStart(false);
        });

        // Resume (Continuer)
        const btnResume = document.getElementById('btn-resume');
        const hasSave = this.loadGame() !== null;
        if (hasSave) {
            btnResume.removeAttribute('disabled');
            btnResume.addEventListener('click', () => {
                this.hideMenuAndStart(true);
            });
        } else {
            btnResume.setAttribute('disabled', 'true');
        }

        // Pause Game overlay hooks
        document.getElementById('btn-resume-game').addEventListener('click', () => {
            this.togglePauseMenu(false);
            this.scene.events.emit('resume-game-action');
        });

        // Restart (Reset)
        document.getElementById('btn-restart').addEventListener('click', () => {
            this.togglePauseMenu(false);
            this.clearSave();
            this.scene.events.emit('restart-game-action');
        });

        // Exit to main menu
        document.getElementById('btn-main-menu').addEventListener('click', () => {
            window.location.reload(); // Quick clean reload back to main menu
        });

        // Mobile Pause button
        const mobPause = document.getElementById('mobile-btn-pause');
        if (mobPause) {
            mobPause.addEventListener('click', () => {
                this.togglePauseMenu(true);
                this.scene.events.emit('pause-game-action');
            });
        }

        // Phaser scene event listeners
        this.scene.events.on('near-interactable', (trigger) => {
            this.showInteractionTip(trigger);
        });

        this.scene.events.on('leave-interactable', () => {
            this.hideInteractionTip();
        });

        this.scene.events.on('show-dialog', (data) => {
            this.showDialogueBox(data.title, data.message);
        });
    }

    /**
     * Start loading and reveal the game HUD
     */
    hideMenuAndStart(isResume) {
        // Hide Main Menu
        this.mainMenu.classList.add('opacity-0', 'scale-95');
        setTimeout(() => {
            this.mainMenu.style.display = 'none';
        }, 300);

        // Tell the Phaser scene to boot the game
        this.scene.events.emit('start-game', isResume);
    }

    /**
     * Update the progress bar inside the loading screen.
     * @param {number} value - Progress ratio [0, 1]
     */
    updateLoadingProgress(value) {
        if (this.loadingBar) {
            const percent = Math.floor(value * 100);
            this.loadingBar.style.width = `${percent}%`;
            this.loadingText.textContent = `Chargement des textures du monde... ${percent}%`;
        }
    }

    /**
     * Hide loading screen and display active HUD
     */
    completeLoading() {
        if (this.loadingScreen) {
            this.loadingScreen.classList.add('opacity-0');
            setTimeout(() => {
                this.loadingScreen.style.display = 'none';
                
                // Show floating HUD with a smooth transition
                this.hud.classList.remove('opacity-0', 'pointer-events-none');
            }, 500);
        }
    }

    /**
     * Update the HUD elements with live simulation data.
     * @param {number} x - Player X coordinate
     * @param {number} y - Player Y coordinate
     * @param {number} fps - Game frames per second
     */
    updateHUD(x, y, fps) {
        if (this.coordX) this.coordX.textContent = x.toFixed(1);
        if (this.coordY) this.coordY.textContent = y.toFixed(1);
        if (this.fpsVal) this.fpsVal.textContent = Math.round(fps).toString();
    }

    /**
     * Display a floating dialogue box programmatically.
     */
    showDialogueBox(title, message) {
        // Clear any active dialogue first
        this.closeDialogueBox();

        // Create container
        const box = document.createElement('div');
        box.className = "fixed bottom-28 left-1/2 transform -translate-x-1/2 max-w-lg w-11/12 bg-stone-900/95 border-2 border-emerald-500 rounded-xl p-4 shadow-2xl flex flex-col space-y-2 pointer-events-auto z-50 animate-fade-in";
        box.style.boxShadow = "0 20px 40px rgba(0,0,0,0.8)";

        // Title header
        const header = document.createElement('div');
        header.className = "text-emerald-400 font-bold text-xs font-mono uppercase tracking-wider flex justify-between items-center";
        header.innerHTML = `<span>💬 ${title}</span>`;
        box.appendChild(header);

        // Message text
        const content = document.createElement('div');
        content.className = "text-sm text-stone-100 font-sans leading-relaxed";
        content.textContent = message;
        box.appendChild(content);

        // Dismiss instructions
        const footer = document.createElement('div');
        footer.className = "text-[10px] text-stone-500 font-mono text-right pt-2 border-t border-stone-800";
        footer.textContent = "Cliquez n'importe où pour fermer";
        box.appendChild(footer);

        // Inject into overlay
        document.body.appendChild(box);
        this.dialogElement = box;

        // Close dialogue on any click
        const dismissHandler = () => {
            this.closeDialogueBox();
            document.removeEventListener('click', dismissHandler);
        };
        // Delay listener slightly to avoid triggering instantly on the click that opened it
        setTimeout(() => {
            document.addEventListener('click', dismissHandler);
        }, 100);
    }

    /**
     * Remove the dialogue box from the DOM.
     */
    closeDialogueBox() {
        if (this.dialogElement) {
            this.dialogElement.remove();
            this.dialogElement = null;
        }
    }

    /**
     * Display a floating visual indicator when player can inspect an entity.
     */
    showInteractionTip(trigger) {
        this.hideInteractionTip();

        const tip = document.createElement('div');
        tip.id = 'interaction-tip';
        tip.className = "fixed bottom-36 left-1/2 transform -translate-x-1/2 bg-emerald-600/90 text-stone-100 text-xs font-bold font-mono px-3 py-1.5 rounded-full shadow-lg border border-emerald-400 animate-pulse pointer-events-auto cursor-pointer z-25";
        tip.textContent = `[E] Inspecter ${trigger.name}`;
        
        // Add click listener for mobile touch interactions
        tip.addEventListener('click', () => {
            this.scene.events.emit('user-interact');
        });

        document.body.appendChild(tip);
    }

    /**
     * Remove the active interaction tip.
     */
    hideInteractionTip() {
        const tip = document.getElementById('interaction-tip');
        if (tip) tip.remove();
    }

    /**
     * Toggle the visibility of the pause overlay.
     */
    togglePauseMenu(show) {
        if (show) {
            this.pauseMenu.classList.remove('hidden');
            this.pauseMenu.classList.add('flex', 'animate-fade-in');
        } else {
            this.pauseMenu.classList.add('hidden');
            this.pauseMenu.classList.remove('flex', 'animate-fade-in');
        }
    }

    /* ==========================================
       LOCALSTORAGE SERIALIZATION (SAVE STATE)
       ========================================== */

    /**
     * Write active coordinates and directions to LocalStorage.
     */
    saveGame(x, y, direction, mapName = "Forêt Verte") {
        const saveData = {
            x: x,
            y: y,
            direction: direction,
            mapName: mapName,
            timestamp: Date.now()
        };

        localStorage.setItem('rpg_save', JSON.stringify(saveData));

        // Show quick auto-save notification
        if (this.saveStatus) {
            this.saveStatus.classList.remove('opacity-0');
            this.saveStatus.classList.add('opacity-100');
            
            // Fade out after 1.5 seconds
            if (this.saveTimeout) clearTimeout(this.saveTimeout);
            this.saveTimeout = setTimeout(() => {
                this.saveStatus.classList.remove('opacity-100');
                this.saveStatus.classList.add('opacity-0');
            }, 1500);
        }
    }

    /**
     * Load coordinates from LocalStorage.
     * @returns {Object|null}
     */
    loadGame() {
        const raw = localStorage.getItem('rpg_save');
        if (!raw) return null;
        try {
            return JSON.parse(raw);
        } catch (e) {
            return null;
        }
    }

    /**
     * Erase saved progress.
     */
    clearSave() {
        localStorage.removeItem('rpg_save');
        const btnResume = document.getElementById('btn-resume');
        if (btnResume) btnResume.setAttribute('disabled', 'true');
    }
}
