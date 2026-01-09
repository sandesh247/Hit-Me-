/**
 * Hit Me! - Effects Manager
 * 
 * Central registry for all dynamic effects in the app.
 */

import backgroundList from './backgrounds.js';
import celebrationList from './celebrations.js';
import FloatingEnhanced from './floating.js';
import TouchEffects from './touch.js';

const Effects = {
  // Background effects registry
  backgrounds: {
    _effects: [],
    _current: null,
    _container: null,

    register(effect) {
      this._effects.push(effect);
    },

    init(container) {
      this._container = container;
      // Register imported backgrounds
      backgroundList.forEach(bg => this.register(bg));

      // Pick a random background on init
      this.randomize();
    },

    randomize() {
      if (this._current) {
        this._current.stop?.();
      }
      const effect = this._effects[Math.floor(Math.random() * this._effects.length)];
      if (effect && this._container) {
        this._current = effect;
        effect.init(this._container);
        effect.start?.();
      }
    },

    stop() {
      if (this._current) {
        this._current.stop?.();
        this._current = null;
      }
    }
  },

  // Celebration effects registry
  celebrations: {
    _effects: [],
    _container: null,

    register(effect) {
      this._effects.push(effect);
    },

    init(container) {
      this._container = container;
      // Register imported celebrations
      celebrationList.forEach(c => this.register(c));
    },

    trigger(x = window.innerWidth / 2, y = window.innerHeight / 2) {
      if (!this._container || this._effects.length === 0) return;

      // Pick a random celebration effect
      const effect = this._effects[Math.floor(Math.random() * this._effects.length)];
      effect.trigger(this._container, x, y);
    },

    triggerAll(x, y) {
      if (!this._container) return;
      this._effects.forEach(effect => effect.trigger(this._container, x, y));
    }
  },

  // Floating animation utilities
  floating: FloatingEnhanced,

  // Touch feedback utilities
  touch: {
    ...TouchEffects,
    attach(element, options = {}) {
      const {
        onPress = 'scale(0.95)',
        onRelease = 'scale(1.05)',
        releaseDuration = 200
      } = options;

      const handlers = {
        start: (e) => {
          element.style.transform = onPress;
          element.style.transition = 'transform 0.1s ease';
        },
        end: (e) => {
          element.style.transform = onRelease;
          setTimeout(() => {
            element.style.transform = '';
            element.style.transition = '';
          }, releaseDuration);
        }
      };

      element.addEventListener('touchstart', handlers.start, { passive: true });
      element.addEventListener('touchend', handlers.end, { passive: true });
      element.addEventListener('mousedown', handlers.start);
      element.addEventListener('mouseup', handlers.end);
      element.addEventListener('mouseleave', handlers.end);
    },
    ripple: TouchEffects.ripple
  }
};

export default Effects;
