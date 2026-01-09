/**
 * Hit Me! - Celebration Effects
 * 
 * Confetti, balloons, fireworks, and more!
 * Triggered when rolling the dice.
 */

const celebrations = [
    // ---- Confetti Effect ----
    {
        name: 'confetti',

        trigger(container, x, y) {
            const colors = [
                '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4',
                '#ffeaa7', '#dfe6e9', '#fd79a8', '#a29bfe',
                '#6c5ce7', '#00b894', '#e17055', '#fdcb6e'
            ];

            const count = 60;

            for (let i = 0; i < count; i++) {
                const confetti = document.createElement('div');
                confetti.className = 'confetti-piece';

                const color = colors[Math.floor(Math.random() * colors.length)];
                const size = 5 + Math.random() * 10;
                const angle = (Math.random() - 0.5) * 120; // Spread angle
                const velocity = 200 + Math.random() * 400;
                const rotation = Math.random() * 360;

                confetti.style.cssText = `
          left: ${x}px;
          top: ${y}px;
          width: ${size}px;
          height: ${size * 0.6}px;
          background: ${color};
          border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
          transform: rotate(${rotation}deg);
        `;

                container.appendChild(confetti);

                // Animate with physics
                const radians = (angle - 90) * (Math.PI / 180);
                const vx = Math.cos(radians) * velocity * 0.3;
                const vy = Math.sin(radians) * velocity;

                confetti.animate([
                    {
                        transform: `translate(0, 0) rotate(${rotation}deg)`,
                        opacity: 1
                    },
                    {
                        transform: `translate(${vx}px, ${vy + 500}px) rotate(${rotation + 720}deg)`,
                        opacity: 0
                    }
                ], {
                    duration: 2000 + Math.random() * 1000,
                    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
                }).onfinish = () => confetti.remove();
            }
        }
    },

    // ---- Balloon Effect ----
    {
        name: 'balloons',

        trigger(container, x, y) {
            const balloons = ['🎈', '🎈', '🎈', '🎊', '🎉', '🪅', '🎀'];
            const count = 15;

            for (let i = 0; i < count; i++) {
                const balloon = document.createElement('div');
                balloon.className = 'balloon';
                balloon.textContent = balloons[Math.floor(Math.random() * balloons.length)];

                const startX = x + (Math.random() - 0.5) * 200;
                const drift = (Math.random() - 0.5) * 100;
                const delay = Math.random() * 500;
                const duration = 3000 + Math.random() * 2000;
                const scale = 0.8 + Math.random() * 0.8;

                balloon.style.cssText = `
          left: ${startX}px;
          bottom: -50px;
          font-size: ${3 * scale}rem;
          opacity: 0;
        `;

                container.appendChild(balloon);

                balloon.animate([
                    {
                        transform: `translateY(0) translateX(0) rotate(0deg) scale(0)`,
                        opacity: 0
                    },
                    {
                        transform: `translateY(-100px) translateX(${drift * 0.3}px) rotate(5deg) scale(1)`,
                        opacity: 1,
                        offset: 0.1
                    },
                    {
                        transform: `translateY(-${window.innerHeight + 100}px) translateX(${drift}px) rotate(-10deg) scale(1)`,
                        opacity: 0.5
                    }
                ], {
                    duration: duration,
                    delay: delay,
                    easing: 'ease-out'
                }).onfinish = () => balloon.remove();
            }
        }
    },

    // ---- Fireworks Effect ----
    {
        name: 'fireworks',

        trigger(container, x, y) {
            this._createBurst(container, x, y);

            // Multiple bursts with delays
            setTimeout(() => {
                this._createBurst(container, x + (Math.random() - 0.5) * 200, y + (Math.random() - 0.5) * 100);
            }, 200);

            setTimeout(() => {
                this._createBurst(container, x + (Math.random() - 0.5) * 200, y + (Math.random() - 0.5) * 100);
            }, 400);
        },

        _createBurst(container, x, y) {
            const colors = [
                'radial-gradient(circle, #ff6b6b 0%, transparent 70%)',
                'radial-gradient(circle, #4ecdc4 0%, transparent 70%)',
                'radial-gradient(circle, #ffd93d 0%, transparent 70%)',
                'radial-gradient(circle, #a29bfe 0%, transparent 70%)',
                'radial-gradient(circle, #fd79a8 0%, transparent 70%)'
            ];

            const particleCount = 20;

            for (let i = 0; i < particleCount; i++) {
                const particle = document.createElement('div');
                const angle = (i / particleCount) * 360;
                const velocity = 100 + Math.random() * 100;
                const size = 4 + Math.random() * 8;
                const color = colors[Math.floor(Math.random() * colors.length)];

                particle.style.cssText = `
          position: absolute;
          left: ${x}px;
          top: ${y}px;
          width: ${size}px;
          height: ${size}px;
          background: ${color};
          border-radius: 50%;
          pointer-events: none;
        `;

                container.appendChild(particle);

                const radians = angle * (Math.PI / 180);
                const endX = Math.cos(radians) * velocity;
                const endY = Math.sin(radians) * velocity;

                particle.animate([
                    {
                        transform: `translate(-50%, -50%) scale(0)`,
                        opacity: 1
                    },
                    {
                        transform: `translate(calc(-50% + ${endX}px), calc(-50% + ${endY}px)) scale(1)`,
                        opacity: 1,
                        offset: 0.3
                    },
                    {
                        transform: `translate(calc(-50% + ${endX * 1.5}px), calc(-50% + ${endY * 1.5 + 50}px)) scale(0.5)`,
                        opacity: 0
                    }
                ], {
                    duration: 800 + Math.random() * 400,
                    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
                }).onfinish = () => particle.remove();
            }

            // Center flash
            const flash = document.createElement('div');
            flash.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        width: 100px;
        height: 100px;
        background: radial-gradient(circle, rgba(255,255,255,0.8) 0%, transparent 70%);
        transform: translate(-50%, -50%);
        pointer-events: none;
      `;
            container.appendChild(flash);

            flash.animate([
                { transform: 'translate(-50%, -50%) scale(0)', opacity: 1 },
                { transform: 'translate(-50%, -50%) scale(2)', opacity: 0 }
            ], {
                duration: 300,
                easing: 'ease-out'
            }).onfinish = () => flash.remove();
        }
    },

    // ---- Star Burst Effect ----
    {
        name: 'stars',

        trigger(container, x, y) {
            const stars = ['⭐', '✨', '🌟', '💫', '⚡'];
            const count = 20;

            for (let i = 0; i < count; i++) {
                const star = document.createElement('div');
                star.textContent = stars[Math.floor(Math.random() * stars.length)];

                const angle = (i / count) * 360;
                const velocity = 80 + Math.random() * 120;
                const delay = Math.random() * 200;

                star.style.cssText = `
          position: absolute;
          left: ${x}px;
          top: ${y}px;
          font-size: ${1.5 + Math.random() * 1.5}rem;
          pointer-events: none;
        `;

                container.appendChild(star);

                const radians = angle * (Math.PI / 180);
                const endX = Math.cos(radians) * velocity;
                const endY = Math.sin(radians) * velocity;

                star.animate([
                    {
                        transform: `translate(-50%, -50%) scale(0) rotate(0deg)`,
                        opacity: 1
                    },
                    {
                        transform: `translate(calc(-50% + ${endX}px), calc(-50% + ${endY}px)) scale(1) rotate(360deg)`,
                        opacity: 0
                    }
                ], {
                    duration: 1000,
                    delay: delay,
                    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
                }).onfinish = () => star.remove();
            }
        }
    },

    // ---- Emoji Explosion Effect ----
    {
        name: 'emoji',

        trigger(container, x, y) {
            const emojis = ['🎲', '🎯', '🎪', '🎨', '🎭', '🎪', '🃏', '🎰', '🎱'];
            const count = 25;

            for (let i = 0; i < count; i++) {
                const emoji = document.createElement('div');
                emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];

                const angle = Math.random() * 360;
                const velocity = 100 + Math.random() * 200;
                const spin = (Math.random() - 0.5) * 720;

                emoji.style.cssText = `
          position: absolute;
          left: ${x}px;
          top: ${y}px;
          font-size: ${1.5 + Math.random() * 2}rem;
          pointer-events: none;
        `;

                container.appendChild(emoji);

                const radians = angle * (Math.PI / 180);
                const endX = Math.cos(radians) * velocity;
                const endY = Math.sin(radians) * velocity;

                emoji.animate([
                    {
                        transform: `translate(-50%, -50%) scale(0) rotate(0deg)`,
                        opacity: 1
                    },
                    {
                        transform: `translate(calc(-50% + ${endX * 0.5}px), calc(-50% + ${endY * 0.5}px)) scale(1.2) rotate(${spin * 0.5}deg)`,
                        opacity: 1,
                        offset: 0.3
                    },
                    {
                        transform: `translate(calc(-50% + ${endX}px), calc(-50% + ${endY + 100}px)) scale(0.5) rotate(${spin}deg)`,
                        opacity: 0
                    }
                ], {
                    duration: 1200 + Math.random() * 600,
                    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
                }).onfinish = () => emoji.remove();
            }
        }
    }
];

export default celebrations;
