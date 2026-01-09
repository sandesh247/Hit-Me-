/**
 * Hit Me! - Touch Feedback Effects
 * 
 * Dramatic touch/click responses: bounce, wiggle, stretch, squeeze.
 * Makes the UI feel alive and responsive.
 */

const TouchEffects = {
    // Apply bounce animation
    bounce(element) {
        if (!element) return;
        element.classList.remove('bounce');
        void element.offsetWidth; // Force reflow
        element.classList.add('bounce');

        setTimeout(() => {
            element.classList.remove('bounce');
        }, 500);
    },

    // Apply wiggle animation
    wiggle(element) {
        if (!element) return;
        element.classList.remove('wiggle');
        void element.offsetWidth;
        element.classList.add('wiggle');

        setTimeout(() => {
            element.classList.remove('wiggle');
        }, 300);
    },

    // Apply shake animation
    shake(element) {
        if (!element) return;
        element.classList.remove('shake');
        void element.offsetWidth;
        element.classList.add('shake');

        setTimeout(() => {
            element.classList.remove('shake');
        }, 600);
    },

    // Pop in animation
    pop(element) {
        if (!element) return;
        element.classList.remove('pop');
        void element.offsetWidth;
        element.classList.add('pop');
    },

    // Scale in animation
    scaleIn(element) {
        if (!element) return;
        element.classList.remove('scale-in');
        void element.offsetWidth;
        element.classList.add('scale-in');
    },

    // Stretch effect (squeeze then stretch)
    stretch(element) {
        if (!element) return;
        element.animate([
            { transform: 'scale(1, 1)' },
            { transform: 'scale(0.9, 1.1)' },
            { transform: 'scale(1.1, 0.9)' },
            { transform: 'scale(0.95, 1.05)' },
            { transform: 'scale(1, 1)' }
        ], {
            duration: 400,
            easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
        });
    },

    // Squeeze effect (compress then release)
    squeeze(element) {
        if (!element) return;
        element.animate([
            { transform: 'scale(1)' },
            { transform: 'scale(0.85)' },
            { transform: 'scale(1.1)' },
            { transform: 'scale(1)' }
        ], {
            duration: 300,
            easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
        });
    },

    // Jelly wobble effect
    jelly(element) {
        if (!element) return;

        element.animate([
            { transform: 'scale(1, 1)', offset: 0 },
            { transform: 'scale(1.25, 0.75)', offset: 0.15 },
            { transform: 'scale(0.75, 1.25)', offset: 0.30 },
            { transform: 'scale(1.12, 0.88)', offset: 0.45 },
            { transform: 'scale(0.97, 1.03)', offset: 0.65 },
            { transform: 'scale(1.02, 0.98)', offset: 0.80 },
            { transform: 'scale(1, 1)', offset: 1 }
        ], {
            duration: 600,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards'
        });
    },

    // Create ripple at touch point
    ripple(x, y, container = document.body) {
        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        container.appendChild(ripple);

        setTimeout(() => ripple.remove(), 600);
    },

    // Pulse glow effect
    pulseGlow(element) {
        element.classList.add('pulse-glow');

        setTimeout(() => {
            element.classList.remove('pulse-glow');
        }, 2000);
    },

    // Random dramatic effect
    randomDramatic(element) {
        const effects = [
            () => this.bounce(element),
            () => this.wiggle(element),
            () => this.stretch(element),
            () => this.squeeze(element),
            () => this.jelly(element)
        ];

        const effect = effects[Math.floor(Math.random() * effects.length)];
        effect();
    }
};

export default TouchEffects;
