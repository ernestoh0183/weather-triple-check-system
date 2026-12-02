/**
 * InteractiveBackground.jsx — Battery & Motion-Safe Canvas Particle Field
 */

import { useEffect, useRef } from 'react';

const PARTICLE_COLORS = ['#38BDF8', '#F8FAFC', '#FBBF24', '#3B82F6'];

class Particle {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.size = Math.random() * 2 + 0.8;
        this.color = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];
        this.density = Math.random() * 14 + 4;
        this.friction = 0.94;
        this.alpha = Math.random() * 0.45 + 0.25;
        this.boundsW = width;
        this.boundsH = height;
    }

    setBounds(width, height) {
        this.boundsW = width;
        this.boundsH = height;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    update(pointer) {
        const dx = pointer.x - this.x;
        const dy = pointer.y - this.y;
        const distance = Math.hypot(dx, dy) || 1;

        if (distance < pointer.radius) {
            const force = (pointer.radius - distance) / pointer.radius;
            const multiplier = pointer.isClicking ? -4 : 0.35;
            this.vx += (dx / distance) * force * this.density * multiplier * 0.1;
            this.vy += (dy / distance) * force * this.density * multiplier * 0.1;
        }

        this.vx = (this.vx + (Math.random() - 0.5) * 0.08) * this.friction;
        this.vy = (this.vy + (Math.random() - 0.5) * 0.08) * this.friction;

        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0) {
            this.x = 0;
            this.vx *= -1;
        } else if (this.x > this.boundsW) {
            this.x = this.boundsW;
            this.vx *= -1;
        }

        if (this.y < 0) {
            this.y = 0;
            this.vy *= -1;
        } else if (this.y > this.boundsH) {
            this.y = this.boundsH;
            this.vy *= -1;
        }
    }
}

export function InteractiveBackground() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const ctx = canvas.getContext('2d');
        if (!ctx) return undefined;

        const prefersReducedMotion =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let animationFrameId = null;
        let particles = [];
        const pointer = {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
            radius: 140,
            isClicking: false
        };

        const createParticles = () => {
            const count = window.innerWidth < 768 ? 32 : 75;
            particles = Array.from(
                { length: count },
                () =>
                    new Particle(
                        Math.random() * canvas.width,
                        Math.random() * canvas.height,
                        canvas.width,
                        canvas.height
                    )
            );
        };

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            if (particles.length === 0) {
                createParticles();
            } else {
                particles.forEach((p) => p.setBounds(canvas.width, canvas.height));
            }
        };

        const drawStaticFrame = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < particles.length; i += 1) {
                particles[i].draw(ctx);
            }
        };

        const animate = () => {
            if (document.hidden) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < particles.length; i += 1) {
                particles[i].update(pointer);
                particles[i].draw(ctx);
            }
            animationFrameId = requestAnimationFrame(animate);
        };

        const onMouseMove = (e) => {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
        };
        const onPointerDown = () => {
            pointer.isClicking = true;
            pointer.radius = 240;
        };
        const onPointerUp = () => {
            pointer.isClicking = false;
            pointer.radius = 140;
        };
        const onTouchMove = (e) => {
            if (e.touches.length > 0) {
                pointer.x = e.touches[0].clientX;
                pointer.y = e.touches[0].clientY;
            }
        };
        const onVisibilityChange = () => {
            if (prefersReducedMotion) return;
            if (document.hidden && animationFrameId) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            } else if (!document.hidden && !animationFrameId) {
                animationFrameId = requestAnimationFrame(animate);
            }
        };

        resize();

        if (prefersReducedMotion) {
            drawStaticFrame();
            window.addEventListener('resize', () => {
                resize();
                drawStaticFrame();
            });
            return () => {
                window.removeEventListener('resize', resize);
            };
        }

        animationFrameId = requestAnimationFrame(animate);

        window.addEventListener('resize', resize);
        window.addEventListener('mousemove', onMouseMove, { passive: true });
        window.addEventListener('mousedown', onPointerDown, { passive: true });
        window.addEventListener('mouseup', onPointerUp, { passive: true });
        window.addEventListener('touchmove', onTouchMove, { passive: true });
        window.addEventListener('touchstart', onPointerDown, { passive: true });
        window.addEventListener('touchend', onPointerUp, { passive: true });
        document.addEventListener('visibilitychange', onVisibilityChange);

        return () => {
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mousedown', onPointerDown);
            window.removeEventListener('mouseup', onPointerUp);
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('touchstart', onPointerDown);
            window.removeEventListener('touchend', onPointerUp);
            document.removeEventListener('visibilitychange', onVisibilityChange);
        };
    }, []);

    return (
        <div
            aria-hidden="true"
            className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
        >
            <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
        </div>
    );
}
