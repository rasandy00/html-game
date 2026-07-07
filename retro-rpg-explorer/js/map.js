/**
 * Class representing the Tiled map in the Phaser scene.
 */
export class MapManager {
    /**
     * @param {Phaser.Scene} scene - The Phaser scene context
     */
    constructor(scene) {
        this.scene = scene;
        this.map = null;
        this.tileset = null;

        // Initialize layers map
        this.layers = {};
    }

    /**
     * Preload map resources in the scene preload phase.
     */
    preload() {
        // Load the Tiled JSON map
        this.scene.load.tilemapTiledJSON('world_map', '/maps/world.json');
        
        // Load the Nature Tileset image
        this.scene.load.image('nature_tiles', '/tilesets/RPG Nature Tileset.png');
    }

    /**
     * Create tilemap layers and assign collision.
     * @param {Phaser.Physics.Arcade.Sprite} player - The active player sprite
     */
    create(player) {
        // Parse the preloaded JSON data
        this.map = this.scene.make.tilemap({ key: 'world_map' });

        // Link the tileset inside JSON to our loaded image key
        // Name 'RPG Nature Tileset' matches the tileset name defined in JSON
        this.tileset = this.map.addTilesetImage('RPG Nature Tileset', 'nature_tiles');

        // 1. Create Ground background layer (Grass, sand, etc.)
        this.layers.ground = this.map.createLayer('Ground', this.tileset, 0, 0);
        this.layers.ground.setDepth(1);

        // 2. Create Path layer (dirt paths, bridge gravel, etc.)
        this.layers.path = this.map.createLayer('Path', this.tileset, 0, 0);
        this.layers.path.setDepth(2);

        // 3. Create Water layer (river, lakes, waves)
        this.layers.water = this.map.createLayer('Water', this.tileset, 0, 0);
        this.layers.water.setDepth(3);

        // 4. Create Decoration layer (tree trunks, rock blocks, signs, fences, flowers)
        this.layers.decoration = this.map.createLayer('Decoration', this.tileset, 0, 0);
        this.layers.decoration.setDepth(4);

        // 5. Create Collision Layer (Invisible boundaries)
        this.layers.collision = this.map.createLayer('Collision', this.tileset, 0, 0);
        this.layers.collision.setVisible(false); // Hide red collision grid from player's view

        // 6. Set collision bounds on the collision layer
        // setCollisionByExclusion([-1]) makes all non-empty (occupied) tiles solid
        this.layers.collision.setCollisionByExclusion([-1]);

        // 7. Bind physics solver between the player and the collision layer
        this.scene.physics.add.collider(player, this.layers.collision);

        // 8. Create AbovePlayer layer (rendered OVER the player - tree tops, leaves)
        this.layers.abovePlayer = this.map.createLayer('AbovePlayer', this.tileset, 0, 0);
        this.layers.abovePlayer.setDepth(20); // Rendered on top of player (player depth is typically 10)

        // Set the world bounds of physics to match the exact size of the map
        this.scene.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
    }

    /**
     * Helper to get map limits
     * @returns {Object} map bounds in pixels
     */
    getBounds() {
        if (!this.map) return { width: 1920, height: 1920 };
        return {
            width: this.map.widthInPixels,
            height: this.map.heightInPixels
        };
    }
}
