/**
 * InteractiveBackground.jsx
 * ============================================================
 * EN: Ambient SVG background animation that tracks the user's mouse pointer.
 *     Uses the Triple-Check™ color logic to create glowing overlapping
 *     orbs (Cyan for Celsius, White for Fahrenheit, Amber for Kelvin, Red for Danger).
 *     Coordinates are handled via CSS variables updated on window `mousemove`
 *     to prevent costly React re-renders and achieve smooth 60fps performance.
 *
 * ES: Animación de fondo SVG ambiental que sigue el puntero del mouse del usuario.
 *     Usa la lógica de colores Triple-Check™ para crear orbes brillantes superpuestos
 *     (Cian para Celsius, Blanco para Fahrenheit, Ámbar para Kelvin, Rojo para Peligro).
 *     Las coordenadas se manejan mediante variables CSS actualizadas en el `mousemove` de la ventana
 *     para prevenir costosos re-renders de React y lograr un rendimiento fluido a 60fps.
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 */

import { useEffect, useRef } from 'react';

export function InteractiveBackground() {
    const bgRef = useRef(null);

    // --------------------------------------------------------
    // EN: High-performance mouse tracker using CSS Custom Properties.
    //     Updates `--mouse-x` and `--mouse-y` dynamically on the wrapper element.
    // ES: Rastreador de mouse de alto rendimiento usando Propiedades Personalizadas CSS.
    //     Actualiza `--mouse-x` y `--mouse-y` dinámicamente en el elemento contenedor.
    // --------------------------------------------------------
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (bgRef.current) {
                // Ensure values are numbers mapped to viewport client coordinates
                bgRef.current.style.setProperty('--mouse-x', `${e.clientX}px`);
                bgRef.current.style.setProperty('--mouse-y', `${e.clientY}px`);
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        
        // Initial setup in case mouse hasn't moved yet (center of screen)
        if (bgRef.current) {
            bgRef.current.style.setProperty('--mouse-x', `${window.innerWidth / 2}px`);
            bgRef.current.style.setProperty('--mouse-y', `${window.innerHeight / 2}px`);
        }

        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // --------------------------------------------------------
    // EN: Base styles for the interactive layer and SVG filter setup.
    // ES: Estilos base para la capa interactiva y configuración del filtro SVG.
    // --------------------------------------------------------
    const styles = {
        wrapper: {
            position: 'fixed',
            inset: 0,
            overflow: 'hidden',
            zIndex: -1,         // Always behind content
            pointerEvents: 'none', // Allow clicks to pass through
            background: 'linear-gradient(-45deg, #00102b, #00205B, #003070, #001a4d)',
            backgroundSize: '400% 400%',
            animation: 'bgGradient 15s ease infinite',
        },
        // The container that follows the mouse using CSS transforms
        tracker: {
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100vw',
            height: '100vh',
            // Use CSS transform for hardware-accelerated movement.
            // Using clamp to ensure it doesn't break limits if needed.
            transform: 'translate(calc(var(--mouse-x, 50vw) - 50vw), calc(var(--mouse-y, 50vh) - 50vh))',
            // Add a slight spring/easing effect using transition on transform
            transition: 'transform 0.4s cubic-bezier(0.1, 0.9, 0.2, 1)',
            willChange: 'transform',
        },
        // Setup for the blurry SVG blobs
        blobContainer: {
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '800px',
            height: '800px',
            transform: 'translate(-50%, -50%)',
            filter: 'url(#gooey-blur)', 
            opacity: 0.6, // Overall ambient opacity
        },
        blob: (color, offsetX, offsetY, delay) => ({
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '300px',
            height: '300px',
            background: color,
            borderRadius: '50%',
            mixBlendMode: 'screen', // Beautiful light-additive blending
            // Complex ambient animation for organic feel
            animation: `ambient-float 8s ease-in-out infinite alternate`,
            animationDelay: `${delay}s`,
            transform: `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`,
        })
    };

    return (
        <div ref={bgRef} style={styles.wrapper}>
            
            {/* EN: SVG Filter Definitions for the "Gooey" Blur Effect
                ES: Definiciones de Filtro SVG para el efecto de Desenfoque "Gooey" */}
            <svg style={{ position: 'absolute', width: 0, height: 0 }}>
                <defs>
                    <filter id="gooey-blur">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="60" result="blur" />
                        <feColorMatrix in="blur" mode="matrix" values="
                            1 0 0 0 0  
                            0 1 0 0 0  
                            0 0 1 0 0  
                            0 0 0 18 -8" result="gooey" />
                        <feBlend in="SourceGraphic" in2="gooey" />
                    </filter>
                </defs>
            </svg>

            {/* EN: Style block injecting keyframes specifically for the ambient motion
                ES: Bloque de estilo que inyecta keyframes específicamente para el movimiento ambiental */}
            <style>
                {`
                @keyframes ambient-float {
                    0% { transform: translate(-50%, -50%) scale(1) rotate(0deg); }
                    33% { transform: translate(calc(-50% + 50px), calc(-50% - 30px)) scale(1.1) rotate(10deg); }
                    66% { transform: translate(calc(-50% - 40px), calc(-50% + 50px)) scale(0.9) rotate(-10deg); }
                    100% { transform: translate(-50%, -50%) scale(1) rotate(0deg); }
                }
                `}
            </style>

            <div style={styles.tracker}>
                <div style={styles.blobContainer}>
                    {/* TRIPLE-CHECK™ COLORS */}
                    {/* Cyan / Celsius */}
                    <div style={styles.blob('#5BC0DE', -80, -60, 0)}></div>
                    {/* Amber / Kelvin */}
                    <div style={styles.blob('#FBBF24', 80, 50, -2)}></div>
                    {/* Red / Danger */}
                    <div style={styles.blob('#FF6B6B', -50, 90, -4)}></div>
                    {/* White / Fahrenheit (Center Core) */}
                    <div style={styles.blob('#FFFFFF', 20, -20, -6)}></div>
                </div>
            </div>
        </div>
    );
}
