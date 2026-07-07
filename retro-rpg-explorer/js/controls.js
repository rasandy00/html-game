/**
 * Class representing keyboard inputs and virtual joystick coordinates.
 */
export class Controls {
    /**
     * @param {Phaser.Scene} scene - The Phaser scene context
     */
    constructor(scene) {
        this.scene = scene;

        // Initialize keyboard keys
        this.keys = scene.input.keyboard.addKeys({
            up_z: Phaser.Input.Keyboard.KeyCodes.Z,
            up_w: Phaser.Input.Keyboard.KeyCodes.W,
            up_arrow: Phaser.Input.Keyboard.KeyCodes.UP,

            down_s: Phaser.Input.Keyboard.KeyCodes.S,
            down_arrow: Phaser.Input.Keyboard.KeyCodes.DOWN,

            left_q: Phaser.Input.Keyboard.KeyCodes.Q,
            left_a: Phaser.Input.Keyboard.KeyCodes.A,
            left_arrow: Phaser.Input.Keyboard.KeyCodes.LEFT,

            right_d: Phaser.Input.Keyboard.KeyCodes.D,
            right_arrow: Phaser.Input.Keyboard.KeyCodes.RIGHT,

            shift: Phaser.Input.Keyboard.KeyCodes.SHIFT
        });

        // Joystick vectors
        this.joystickVector = { x: 0, y: 0 };
        this.mobileSprinting = false;

        // Set up the virtual joystick and action button bindings
        this.initMobileControls();
    }

    /**
     * Create event listeners for the HTML5 touch joystick overlay.
     */
    initMobileControls() {
        const zone = document.getElementById('joystick-zone');
        const knob = document.getElementById('joystick-knob');
        const sprintBtn = document.getElementById('mobile-btn-action');

        if (!zone || !knob) return;

        const maxRadius = 40; // Pixels
        let isDragging = false;
        let startX = 0;
        let startY = 0;

        // Reset knob visual and vector values
        const resetJoystick = () => {
            isDragging = false;
            knob.style.transform = 'translate(0px, 0px)';
            this.joystickVector = { x: 0, y: 0 };
        };

        const handleStart = (clientX, clientY) => {
            isDragging = true;
            const rect = zone.getBoundingClientRect();
            // Center of the joystick ring
            startX = rect.left + rect.width / 2;
            startY = rect.top + rect.height / 2;
            handleDrag(clientX, clientY);
        };

        const handleDrag = (clientX, clientY) => {
            if (!isDragging) return;

            let dx = clientX - startX;
            let dy = clientY - startY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > maxRadius) {
                // Keep the knob capped within the circular boundary
                dx = (dx / distance) * maxRadius;
                dy = (dy / distance) * maxRadius;
            }

            // Apply visual transformation
            knob.style.transform = `translate(${dx}px, ${dy}px)`;

            // Normalize vector outputs to range [-1, 1]
            this.joystickVector.x = dx / maxRadius;
            this.joystickVector.y = dy / maxRadius;
        };

        // TOUCH EVENTS
        zone.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            handleStart(touch.clientX, touch.clientY);
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            // Support scrolling prevention while walking
            if (e.cancelable) e.preventDefault();
            const touch = e.touches[0];
            handleDrag(touch.clientX, touch.clientY);
        }, { passive: false });

        window.addEventListener('touchend', () => {
            resetJoystick();
        }, { passive: true });

        // MOUSE FALLBACKS (For testing mobile on desktop layout)
        zone.addEventListener('mousedown', (e) => {
            e.preventDefault();
            handleStart(e.clientX, e.clientY);
        });

        window.addEventListener('mousemove', (e) => {
            handleDrag(e.clientX, e.clientY);
        });

        window.addEventListener('mouseup', () => {
            resetJoystick();
        });

        // MOBILE ACTION SPRINT BUTTON
        if (sprintBtn) {
            sprintBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.mobileSprinting = true;
                sprintBtn.classList.add('brightness-125', 'scale-95');
            });
            sprintBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.mobileSprinting = false;
                sprintBtn.classList.remove('brightness-125', 'scale-95');
            });
            // Mouse fallbacks
            sprintBtn.addEventListener('mousedown', () => {
                this.mobileSprinting = true;
            });
            sprintBtn.addEventListener('mouseup', () => {
                this.mobileSprinting = false;
            });
            sprintBtn.addEventListener('mouseleave', () => {
                this.mobileSprinting = false;
            });
        }
    }

    /**
     * Compute active direction vectors combining keyboard and joystick signals.
     * @returns {Object} { x, y } normalized vector coordinates
     */
    getDirections() {
        let x = 0;
        let y = 0;

        // 1. Read Keyboard Signals
        if (this.keys.left_q.isDown || this.keys.left_a.isDown || this.keys.left_arrow.isDown) {
            x = -1;
        } else if (this.keys.right_d.isDown || this.keys.right_arrow.isDown) {
            x = 1;
        }

        if (this.keys.up_z.isDown || this.keys.up_w.isDown || this.keys.up_arrow.isDown) {
            y = -1;
        } else if (this.keys.down_s.isDown || this.keys.down_arrow.isDown) {
            y = 1;
        }

        // 2. Read Mobile Joystick Signals (if active, override keys)
        if (this.joystickVector.x !== 0 || this.joystickVector.y !== 0) {
            x = this.joystickVector.x;
            y = this.joystickVector.y;
        }

        return { x, y };
    }

    /**
     * Check if player is currently sprinting.
     * @returns {boolean}
     */
    isSprinting() {
        return this.keys.shift.isDown || this.mobileSprinting;
    }
}
