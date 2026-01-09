/**
 * Hit Me! - Background Effects
 * 
 * Animated background effects that run behind the app.
 */

const backgrounds = [
    // ---- Shifting Gradient Background ----
    {
        name: 'gradient-shift',
        _element: null,

        init(container) {
            this._element = document.createElement('div');
            this._element.className = 'bg-gradient';
            this._element.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(
          -45deg,
          var(--bg-primary),
          var(--bg-secondary),
          var(--accent-primary),
          var(--bg-tertiary)
        );
        background-size: 400% 400%;
        animation: gradientShift 15s ease infinite;
        opacity: 0.5;
      `;
            container.appendChild(this._element);
        },

        start() {
            if (this._element) {
                this._element.style.animationPlayState = 'running';
            }
        },

        stop() {
            if (this._element) {
                this._element.remove();
                this._element = null;
            }
        }
    },

    // ---- Floating Particles Background ----
    {
        name: 'particles',
        _particles: [],
        _container: null,

        init(container) {
            this._container = container;
            this._createParticles(30);
        },

        _createParticles(count) {
            const colors = [
                'var(--accent-primary)',
                'var(--accent-secondary)',
                'rgba(255, 255, 255, 0.3)'
            ];

            for (let i = 0; i < count; i++) {
                const particle = document.createElement('div');
                particle.className = 'bg-particle';
                particle.style.cssText = `
          left: ${Math.random() * 100}%;
          top: ${Math.random() * 100}%;
          width: ${2 + Math.random() * 4}px;
          height: ${2 + Math.random() * 4}px;
          background: ${colors[Math.floor(Math.random() * colors.length)]};
          opacity: ${0.2 + Math.random() * 0.4};
          animation: particle-float ${8 + Math.random() * 12}s ease-in-out infinite;
          animation-delay: ${-Math.random() * 10}s;
        `;
                this._container.appendChild(particle);
                this._particles.push(particle);
            }
        },

        start() { },

        stop() {
            this._particles.forEach(p => p.remove());
            this._particles = [];
        }
    },

    // ---- Geometric Shapes Background ----
    {
        name: 'geometric',
        _shapes: [],
        _container: null,

        init(container) {
            this._container = container;
            this._createShapes(8);
        },

        _createShapes(count) {
            const shapeTypes = ['square', 'circle'];

            for (let i = 0; i < count; i++) {
                const shape = document.createElement('div');
                const type = shapeTypes[Math.floor(Math.random() * shapeTypes.length)];
                const size = 50 + Math.random() * 150;

                shape.className = `bg-shape ${type}`;
                shape.style.cssText = `
          left: ${Math.random() * 100}%;
          top: ${Math.random() * 100}%;
          width: ${size}px;
          height: ${size}px;
          animation: shape-rotate ${20 + Math.random() * 40}s linear infinite;
          animation-direction: ${Math.random() > 0.5 ? 'normal' : 'reverse'};
        `;
                this._container.appendChild(shape);
                this._shapes.push(shape);
            }
        },

        start() { },

        stop() {
            this._shapes.forEach(s => s.remove());
            this._shapes = [];
        }
    },

    // ---- Aurora/Wave Background ----
    {
        name: 'aurora',
        _element: null,

        init(container) {
            this._element = document.createElement('div');
            this._element.className = 'bg-aurora';
            this._element.style.cssText = `
        position: absolute;
        top: -50%;
        left: -50%;
        right: -50%;
        bottom: -50%;
        background: 
          radial-gradient(ellipse at 20% 20%, rgba(99, 102, 241, 0.3) 0%, transparent 50%),
          radial-gradient(ellipse at 80% 80%, rgba(139, 92, 246, 0.3) 0%, transparent 50%),
          radial-gradient(ellipse at 40% 60%, rgba(79, 172, 254, 0.2) 0%, transparent 50%);
        animation: spin-slow 60s linear infinite;
      `;
            container.appendChild(this._element);
        },

        start() {
            if (this._element) {
                this._element.style.animationPlayState = 'running';
            }
        },

        stop() {
            if (this._element) {
                this._element.remove();
                this._element = null;
            }
        }
    },

    // ---- Mesh Gradient Background ----
    {
        name: 'mesh',
        _element: null,
        _animationFrame: null,
        _blobs: [],

        init(container) {
            this._element = document.createElement('div');
            this._element.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        overflow: hidden;
        filter: blur(60px);
      `;

            // Create animated blobs
            const colors = [
                'rgba(99, 102, 241, 0.6)',
                'rgba(139, 92, 246, 0.5)',
                'rgba(79, 172, 254, 0.5)',
                'rgba(245, 87, 108, 0.4)'
            ];

            colors.forEach((color, i) => {
                const blob = document.createElement('div');
                const size = 200 + Math.random() * 200;
                blob.style.cssText = `
          position: absolute;
          width: ${size}px;
          height: ${size}px;
          background: ${color};
          border-radius: 50%;
          left: ${Math.random() * 100}%;
          top: ${Math.random() * 100}%;
          animation: particle-float ${15 + i * 5}s ease-in-out infinite;
          animation-delay: ${-i * 3}s;
        `;
                this._element.appendChild(blob);
                this._blobs.push(blob);
            });

            container.appendChild(this._element);
        },

        start() { },

        stop() {
            if (this._element) {
                this._element.remove();
                this._element = null;
                this._blobs = [];
            }
        }
    }
];

export default backgrounds;
