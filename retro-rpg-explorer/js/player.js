/**
 * Class representing the Player sprite in the Phaser scene.
 * Extends Phaser.Physics.Arcade.Sprite.
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
    /**
     * @param {Phaser.Scene} scene - The parent Phaser scene
     * @param {number} x - Initial X coordinate
     * @param {number} y - Initial Y coordinate
     */
    constructor(scene, x, y) {
        super(scene, x, y, 'player', 1);

        // Add this object to the scene rendering and physics pipeline
        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Configure physics body properties
        this.setCollideWorldBounds(true);
        
        // Custom collision box dimensions (cropped around feet for RPG visual depth)
        // Player is 32x32, we make collision box 16x12 at the feet
        this.body.setSize(16, 12);
        this.body.setOffset(8, 20);

        // Movement speeds
        this.normalSpeed = 120;
        this.sprintSpeed = 190;
        this.speed = this.normalSpeed;

        // States
        this.currentDir = 'down';
        this.isSprinting = false;
    }

    /**
     * Initialize walking animations for the player.
     * @param {Phaser.Scene} scene - The parent Phaser scene
     */
    static createAnimations(scene) {
        // Row 0: Facing Down (Frames 0, 1, 2)
        scene.anims.create({
            key: 'walk-down',
            frames: scene.anims.generateFrameNumbers('player', { start: 0, end: 2 }),
            frameRate: 8,
            repeat: -1
        });

        // Row 1: Facing Left (Frames 3, 4, 5)
        scene.anims.create({
            key: 'walk-left',
            frames: scene.anims.generateFrameNumbers('player', { start: 3, end: 5 }),
            frameRate: 8,
            repeat: -1
        });

        // Row 2: Facing Right (Frames 6, 7, 8)
        scene.anims.create({
            key: 'walk-right',
            frames: scene.anims.generateFrameNumbers('player', { start: 6, end: 8 }),
            frameRate: 8,
            repeat: -1
        });

        // Row 3: Facing Up (Frames 9, 10, 11)
        scene.anims.create({
            key: 'walk-up',
            frames: scene.anims.generateFrameNumbers('player', { start: 9, end: 11 }),
            frameRate: 8,
            repeat: -1
        });
    }

    /**
     * Update player velocities and play animations based on input directions.
     * @param {number} dirX - Horizontal direction vector [-1, 0, 1]
     * @param {number} dirY - Vertical direction vector [-1, 0, 1]
     * @param {boolean} sprint - Is the player currently sprint-boosting?
     */
    update(dirX, dirY, sprint) {
        this.isSprinting = sprint;
        this.speed = this.isSprinting ? this.sprintSpeed : this.normalSpeed;

        // Reset velocity
        this.body.setVelocity(0);

        // Movement variables
        let vx = dirX;
        let vy = dirY;

        // If moving diagonally, normalize speed to avoid fast diagonal runs
        if (vx !== 0 && vy !== 0) {
            vx *= 0.7071;
            vy *= 0.7071;
        }

        // Apply velocities to Arcade Physics body
        this.body.setVelocityX(vx * this.speed);
        this.body.setVelocityY(vy * this.speed);

        // Update active animation and direction track
        if (vx < 0) {
            this.currentDir = 'left';
            this.play('walk-left', true);
        } else if (vx > 0) {
            this.currentDir = 'right';
            this.play('walk-right', true);
        } else if (vy < 0) {
            this.currentDir = 'up';
            this.play('walk-up', true);
        } else if (vy > 0) {
            this.currentDir = 'down';
            this.play('walk-down', true);
        } else {
            // Idle state: stop playing animation and set static frame
            this.stop();
            switch (this.currentDir) {
                case 'down':
                    this.setFrame(1);
                    break;
                case 'left':
                    this.setFrame(4);
                    break;
                case 'right':
                    this.setFrame(7);
                    break;
                case 'up':
                    this.setFrame(10);
                    break;
            }
        }
    }
}
