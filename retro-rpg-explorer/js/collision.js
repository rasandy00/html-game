/**
 * Class managing interaction sensors, custom triggers, and collision systems.
 */
export class CollisionSystem {
    /**
     * @param {Phaser.Scene} scene - The Phaser scene context
     */
    constructor(scene) {
        this.scene = scene;
        this.interactables = [];
        this.activeTrigger = null;
    }

    /**
     * Register interactive spots (chests, NPCs, signs, teleporters) on the map.
     * This establishes an extensible baseline for NPCs, quests, and objects.
     */
    setupInteractions(player, mapManager) {
        this.player = player;
        this.mapManager = mapManager;

        // Register default interactive items based on map coordinates
        // For example, we know we have Wooden Signs (GID 12) at specific locations
        const signPositions = [
            { x: 12, y: 17, name: "Panneau de l'Ouest", text: "<- Forêt Secrète | Lac Tranquille ->" },
            { x: 49, y: 17, name: "Panneau de l'Est", text: "Attention: Les eaux profondes du fleuve bloquent le passage. Utilisez le pont !" },
            { x: 12, y: 44, name: "Panneau du Sud-Ouest", text: "Chemin menant aux clairières herbeuses du Sud." },
            { x: 49, y: 44, name: "Panneau du Sud-Est", text: "Zone rocheuse. Des monstres sauvages pourraient apparaître ici à l'avenir !" }
        ];

        signPositions.forEach(sign => {
            this.registerTrigger({
                id: `sign_${sign.x}_${sign.y}`,
                type: 'sign',
                gridX: sign.x,
                gridY: sign.y,
                // Center of 32x32 tile
                x: sign.x * 32 + 16,
                y: sign.y * 32 + 16,
                radius: 40,
                name: sign.name,
                action: () => {
                    this.scene.events.emit('show-dialog', {
                        title: sign.name,
                        message: sign.text
                    });
                }
            });
        });

        // Add modular hooks for other future elements
        this.registerTrigger({
            id: 'secret_chest',
            type: 'chest',
            x: 200,
            y: 200,
            radius: 35,
            name: "Coffre Ancien",
            action: () => {
                this.scene.events.emit('show-dialog', {
                    title: "Coffre au Trésor",
                    message: "Vous avez trouvé une Épée en bois ancienne ! (Inventaire bientôt disponible)"
                });
            }
        });
    }

    /**
     * Add a custom trigger zone to the interactive registry.
     * @param {Object} trigger - Trigger data including position, radius, and action
     */
    registerTrigger(trigger) {
        this.interactables.push(trigger);
        console.log(`Registered interactive trigger: [${trigger.type}] ${trigger.name}`);
    }

    /**
     * Scan around the player's current position to detect nearby interactive triggers.
     */
    update() {
        if (!this.player || this.interactables.length === 0) return;

        const px = this.player.x;
        const py = this.player.y;
        let closestTrigger = null;
        let minDistance = Infinity;

        // Find the closest trigger within interaction radius
        for (const trigger of this.interactables) {
            const dx = px - trigger.x;
            const dy = py - trigger.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < trigger.radius && distance < minDistance) {
                closestTrigger = trigger;
                minDistance = distance;
            }
        }

        // Trigger transition events
        if (closestTrigger) {
            if (this.activeTrigger !== closestTrigger) {
                this.activeTrigger = closestTrigger;
                // Emit event that player is near an interactable item
                this.scene.events.emit('near-interactable', closestTrigger);
            }
        } else {
            if (this.activeTrigger !== null) {
                this.activeTrigger = null;
                // Emit event that player walked away
                this.scene.events.emit('leave-interactable');
            }
        }
    }

    /**
     * Fire the action associated with the currently adjacent trigger.
     */
    interact() {
        if (this.activeTrigger && typeof this.activeTrigger.action === 'function') {
            this.activeTrigger.action();
        }
    }
}
