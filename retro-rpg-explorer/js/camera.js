/**
 * Class managing the viewport camera in the Phaser scene.
 */
export class CameraManager {
    /**
     * @param {Phaser.Scene} scene - The Phaser scene context
     */
    constructor(scene) {
        this.scene = scene;
    }

    /**
     * Configure camera boundaries and smooth follow logic on the player.
     * @param {Phaser.Physics.Arcade.Sprite} player - The active player sprite
     * @param {MapManager} mapManager - The MapManager instance of the active scene
     */
    setup(player, mapManager) {
        const camera = this.scene.cameras.main;

        // Retrieve pixel dimensions of the map bounds
        const bounds = mapManager.getBounds();

        // 1. Lock camera movement to the outer edges of the map
        // This ensures the camera stops scrolling at map boundaries (no black empty space)
        camera.setBounds(0, 0, bounds.width, bounds.height);

        // 2. Instruct camera to smoothly follow the player sprite
        // - player: follow target
        // - true: round pixels to prevent sub-pixel sprite tearing/blurring
        // - 0.1, 0.1: linear interpolation (lerp) coefficients for smooth camera pans
        camera.startFollow(player, true, 0.1, 0.1);

        // 3. Set retro zoom ratio
        // 1.35x zoom centers the action beautifully and increases pixel visibility
        camera.setZoom(1.35);

        // Clear backgrounds to avoid border flickers
        camera.setBackgroundColor('#0c0a09');
    }
}
