import { GameScene } from './game.js';

/**
 * Phaser 3 Engine Configuration and Instantiation.
 */
const config = {
    type: Phaser.AUTO,
    // Parent DOM element container
    parent: 'game-container',
    
    // Scale manager: Resize canvas to fit its containing element responsively
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },

    // Graphics parameters
    pixelArt: true, // Forces nearest-neighbor scaling for sharp, beautiful pixel art
    roundPixels: true,

    // Physics Engine Configuration
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 }, // Top-down game has no gravity
            debug: false       // Set to true to inspect colliders during dev
        }
    },

    // Scene definitions
    scene: [GameScene]
};

// Instantiate and launch the Phaser game engine
const game = new Phaser.Game(config);

// Log initial message
console.log("Phaser 2D RPG Engine Booted successfully.");
