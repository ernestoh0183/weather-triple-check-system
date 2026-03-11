/**
 * InteractiveBackground.jsx
 * ============================================================
 * EN: Ambient Canvas particle background animation.
 *     Creates hundreds of small dots that follow the mouse cursor
 *     and scatter/disperse when the user clicks.
 *     Uses the specific color palette: Cyan, White, Yellow, Blue.
 *     Runs on a high-performance requestAnimationFrame loop.
 *
 * ES: Animación de fondo de partículas en Canvas.
 *     Crea cientos de puntos pequeños que siguen el cursor del mouse
 *     y se dispersan cuando el usuario hace clic.
 *     Usa la paleta de colores específica: Cian, Blanco, Amarillo, Azul.
 *     Se ejecuta en un bucle requestAnimationFrame de alto rendimiento.
 * ============================================================
 * @author Rodrigo.us
 * @version 7.1
 */

import { useEffect, useRef } from 'react';

export function InteractiveBackground() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;

        // Configuration
        const colors = [
            '#5BC0DE', // Cyan
            '#FFFFFF', // White
            '#FBBF24', // Yellow/Amber
            '#3B82F6'  // Blue (Light enough to be seen on dark bg)
        ];
        
        let particles = [];
        const numParticles = 120; // Number of dots
        
        // Mouse state tracking
        let mouse = {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
            radius: 150,    // Radius for repel effect
            isClicking: false
        };

        // Resize handler to keep canvas full screen
        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            init(); // Re-initialize particles on resize to spread them out
        };

        // Mouse Event Listeners
        const onMouseMove = (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        };

        const onMouseDown = () => {
            mouse.isClicking = true;
            mouse.radius = 300; // Increase radius to scatter widely
        };

        const onMouseUp = () => {
            mouse.isClicking = false;
            mouse.radius = 150; // Restore normal radius
        };

        // Touch support for mobile devices
        const onTouchMove = (e) => {
            if (e.touches.length > 0) {
                mouse.x = e.touches[0].clientX;
                mouse.y = e.touches[0].clientY;
            }
        };

        window.addEventListener('resize', resize);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mousedown', onMouseDown);
        window.addEventListener('mouseup', onMouseUp);
        window.addEventListener('touchmove', onTouchMove);
        window.addEventListener('touchstart', onMouseDown);
        window.addEventListener('touchend', onMouseUp);

        // Particle Class
        class Particle {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                // Base positions are used to wander around
                this.baseX = x;
                this.baseY = y;
                
                // Random size between 1.5px and 3.5px
                this.size = Math.random() * 2 + 1.5;
                
                // Random color from pallete
                this.color = colors[Math.floor(Math.random() * colors.length)];
                
                // Physics properties
                this.density = (Math.random() * 30) + 1;
                this.friction = 0.92;
                this.vx = 0;
                this.vy = 0;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.closePath();
                ctx.fillStyle = this.color;
                // Adding a slight glow to each dot
                ctx.shadowBlur = 8;
                ctx.shadowColor = this.color;
                ctx.fill();
            }

            update() {
                // Vector pointing from particle to mouse
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                
                // Normalize the direction vector
                let forceDirectionX = dx / distance;
                let forceDirectionY = dy / distance;

                // Max distance, past that the force is 0
                let maxDistance = mouse.radius;
                // Force gets stronger as it gets closer 
                let force = (maxDistance - distance) / maxDistance;
                
                // Direction of force: 
                // If clicking, REPEL (scatter). 
                // If not clicking, ATTRACT (follow) slightly if far, or just idle.
                // To create the "follow mouse" effect, we apply a gentle pull towards the mouse globally,
                // but if it gets too close, it swirls.
                
                let directionMultiplier = mouse.isClicking ? -5 : 0.5;

                // Application of force based on distance
                if (distance < mouse.radius) {
                    this.vx += forceDirectionX * force * this.density * directionMultiplier;
                    this.vy += forceDirectionY * force * this.density * directionMultiplier;
                } else {
                    // Gentle global attraction to mouse so they "follow" over time
                    // Very weak force so it looks like a swarm
                    if (!mouse.isClicking) {
                        this.vx += dx * 0.0001 * this.density;
                        this.vy += dy * 0.0001 * this.density;
                    }
                }

                // Add some wandering/noise so they aren't static
                this.vx += (Math.random() - 0.5) * 0.2;
                this.vy += (Math.random() - 0.5) * 0.2;

                // Apply friction
                this.vx *= this.friction;
                this.vy *= this.friction;

                // Move particle
                this.x += this.vx;
                this.y += this.vy;

                // Boundary collision (bounce off walls gently)
                if (this.x < 0) { this.x = 0; this.vx *= -1; }
                if (this.x > canvas.width) { this.x = canvas.width; this.vx *= -1; }
                if (this.y < 0) { this.y = 0; this.vy *= -1; }
                if (this.y > canvas.height) { this.y = canvas.height; this.vy *= -1; }
            }
        }

        const init = () => {
            particles = [];
            for (let i = 0; i < numParticles; i++) {
                // Spawn randomly across the screen initially
                let x = Math.random() * canvas.width;
                let y = Math.random() * canvas.height;
                particles.push(new Particle(x, y));
            }
        };

        const animate = () => {
            // Semi-transparent clear for trailing effect (optional, set alpha 1 for sharp dots)
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();
            }
            animationFrameId = requestAnimationFrame(animate);
        };

        // Start
        resize(); // sets dimensions and calls init
        animate();

        // Cleanup
        return () => {
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mousedown', onMouseDown);
            window.removeEventListener('mouseup', onMouseUp);
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('touchstart', onMouseDown);
            window.removeEventListener('touchend', onMouseUp);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    const styles = {
        wrapper: {
            position: 'fixed',
            inset: 0,
            overflow: 'hidden',
            zIndex: -1,
            pointerEvents: 'none', // Allow clicks to pass through to underlying UI
            background: 'linear-gradient(-45deg, #00102b, #00205B, #003070, #001a4d)',
            backgroundSize: '400% 400%',
            animation: 'bgGradient 15s ease infinite',
        },
        canvas: {
            display: 'block',
            width: '100%',
            height: '100%',
            pointerEvents: 'auto', // We need events on the canvas wrapper or capture them from window
            // Setting the canvas to pointer-events none allows the window listeners to catch mouse movements 
            // from Anywhere on the page without blocking button clicks.
        }
    };

    return (
        <div style={styles.wrapper}>
            <canvas ref={canvasRef} style={{...styles.canvas, pointerEvents: 'none'}} />
        </div>
    );
}
