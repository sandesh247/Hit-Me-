/**
 * Hit Me! - Floating Animation Effects
 * 
 * Utilities for making elements float, bob, and drift gently.
 * These create a sense of playfulness and dynamism.
 */

// Enhanced floating behavior with mouse/touch interaction
const FloatingEnhanced = {
    _elements: new Map(),
    _mouseX: 0,
    _mouseY: 0,
    _initialized: false,

    init() {
        if (this._initialized) return;
        this._initialized = true;

        // Track mouse/touch position for parallax effect
        document.addEventListener('mousemove', (e) => {
            this._mouseX = e.clientX;
            this._mouseY = e.clientY;
            this._updateParallax();
        });

        document.addEventListener('touchmove', (e) => {
            if (e.touches[0]) {
                this._mouseX = e.touches[0].clientX;
                this._mouseY = e.touches[0].clientY;
                this._updateParallax();
            }
        }, { passive: true });
    },

    _updateParallax() {
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        const deltaX = (this._mouseX - centerX) / centerX;
        const deltaY = (this._mouseY - centerY) / centerY;

        this._elements.forEach((config, element) => {
            if (config.parallax) {
                const moveX = deltaX * config.parallaxStrength;
                const moveY = deltaY * config.parallaxStrength;
                element.style.setProperty('--parallax-x', `${moveX}px`);
                element.style.setProperty('--parallax-y', `${moveY}px`);
            }
        });
    },

    apply(element, options = {}) {
        const config = {
            amplitude: options.amplitude || 6,
            duration: options.duration || 4 + Math.random() * 2,
            delay: options.delay ?? Math.random() * 2,
            parallax: options.parallax ?? false,
            parallaxStrength: options.parallaxStrength || 10
        };

        // Apply CSS animation
        element.style.animation = `float ${config.duration}s ease-in-out ${config.delay}s infinite`;

        if (config.parallax) {
            element.style.transform = 'translate(var(--parallax-x, 0), var(--parallax-y, 0))';
        }

        this._elements.set(element, config);
    },

    remove(element) {
        element.style.animation = '';
        element.style.transform = '';
        this._elements.delete(element);
    }
};

export default FloatingEnhanced;
