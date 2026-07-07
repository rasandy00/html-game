import { Player } from './player.js';
import { MapManager } from './map.js';
import { CameraManager } from './camera.js';
import { Controls } from './controls.js';
import { CollisionSystem } from './collision.js';
import { UIManager } from './ui.js';

/**
 * The central Phaser scene class coordinating all game play submodules.
 */
export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.gameStarted = false;
    }

    /**
     * Phaser lifecycle method: Preload assets.
     */
    preload() {
        // Instantiate the MapManager to handle map loading
        this.mapManager = new MapManager(this);
        this.mapManager.preload();

        // Load the Player spritesheet (3 columns, 4 rows, each frame 32x32 pixels)
        this.load.spritesheet('player', '/assets/player.png', {
            frameWidth: 32,
            frameHeight: 32
        });

        // Instantiate UIManager and bind progress signals to loading screen
        this.uiManager = new UIManager(this);

        this.load.on('progress', (value) => {
            this.uiManager.updateLoadingProgress(value);
        });

        this.load.on('complete', () => {
            this.uiManager.completeLoading();
        });
    }

    /**
     * Phaser lifecycle method: Create game objects.
     */
    create() {
        // Initialize player walking animations
        Player.createAnimations(this);

        // Instanciate player sprite at map center: 30 * 32 = 960 (middle of 60x60 map)
        this.player = new Player(this, 960, 960);
        this.player.setVisible(false); // Keep invisible until "Play/Resume" click

        // Parse and draw the Tiled map layers
        this.mapManager.create(this.player);

        // Bind camera properties (smooth follow, map clamping limits)
        this.cameraManager = new CameraManager(this);
        this.cameraManager.setup(this.player, this.mapManager);

        // Register controls (ZQSD / WASD / Arrow keys & mobile joystick)
        this.controls = new Controls(this);

        // Configure collision trigger sensors (signs, chests)
        this.collisionSystem = new CollisionSystem(this);
        this.collisionSystem.setupInteractions(this.player, this.mapManager);

        // Initialize key bindings for manual interactions (E & SPACE)
        this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        // REGISTER UI EVENT COMMUNICATIONS
        this.setupUICommunications();

        // Auto-save cycle: check every 2.5 seconds, save progress if player walked
        this.lastSavedPosition = { x: 0, y: 0 };
        this.time.addEvent({
            delay: 2500,
            callback: () => {
                if (this.gameStarted && this.player) {
                    const dx = Math.abs(this.player.x - this.lastSavedPosition.x);
                    const dy = Math.abs(this.player.y - this.lastSavedPosition.y);
                    if (dx > 8 || dy > 8) { // Only save if player has walked a minimum threshold
                        this.uiManager.saveGame(this.player.x, this.player.y, this.player.currentDir);
                        this.lastSavedPosition = { x: this.player.x, y: this.player.y };
                    }
                }
            },
            loop: true
        });
    }

    /**
     * Wire communications between Phaser and the floating HTML overlay events.
     */
    setupUICommunications() {
        // Clicked Play/Resume on Title menu
        this.events.on('start-game', (isResume) => {
            let startX = 960;
            let startY = 960;
            let startDir = 'down';

            if (isResume) {
                const save = this.uiManager.loadGame();
                if (save) {
                    startX = save.x;
                    startY = save.y;
                    startDir = save.direction || 'down';
                }
            }

            // Reposition and reveal player
            this.player.setPosition(startX, startY);
            this.player.currentDir = startDir;
            this.player.setVisible(true);

            this.lastSavedPosition = { x: startX, y: startY };
            this.gameStarted = true;

            // Instantly write an updated save coordinates
            this.uiManager.saveGame(startX, startY, startDir);
        });

        // Triggered when clicking E or Mobile Tip
        this.events.on('user-interact', () => {
            this.collisionSystem.interact();
        });

        // Clicked Resume in Pause overlay
        this.events.on('resume-game-action', () => {
            this.physics.resume();
            this.gameStarted = true;
        });

        // Clicked Pause
        this.events.on('pause-game-action', () => {
            this.physics.pause();
            this.gameStarted = false;
            if (this.player) this.player.update(0, 0, false); // Halt velocity instantly
        });

        // Clicked Restart (Reset)
        this.events.on('restart-game-action', () => {
            this.player.setPosition(960, 960);
            this.player.currentDir = 'down';
            this.physics.resume();
            this.gameStarted = true;
            this.uiManager.saveGame(960, 960, 'down');
            this.lastSavedPosition = { x: 960, y: 960 };
        });
    }

    /**
     * Phaser lifecycle method: The central loop executing at 60fps.
     */
    update(time, delta) {
        if (!this.gameStarted) return;

        // 1. Check movement directions from controls (keys or joystick)
        const dirs = this.controls.getDirections();
        const sprint = this.controls.isSprinting();

        // 2. Drive player movement and animations
        this.player.update(dirs.x, dirs.y, sprint);

        // 3. Scan interaction triggers around player feet (nearest sign/chest)
        this.collisionSystem.update();

        // 4. Update the stats HUD counters
        const fps = this.game.loop.actualFps;
        this.uiManager.updateHUD(this.player.x, this.player.y, fps);

        // 5. Intercept keyboard clicks for manual interaction
        if (Phaser.Input.Keyboard.JustDown(this.interactKey) || Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            this.collisionSystem.interact();
        }
    }
}
