/**
 * LanguageSelector.jsx
 * ============================================================
 * EN: Custom-styled language selector dropdown for the Triple-Check™ system.
 *     Renders a trigger button that shows the active language flag and code.
 *     Clicking it opens an overlay dropdown with all supported languages.
 *     Implements a transparent overlay div to handle click-outside-to-close UX.
 *     All styles are inline JavaScript objects (Pure CSS / no framework).
 *
 * ES: Dropdown selector de idioma con estilo personalizado para el sistema Triple-Check™.
 *     Renderiza un botón disparador que muestra la bandera y el código del idioma activo.
 *     Al hacer clic, abre un dropdown con todos los idiomas soportados.
 *     Implementa un div de overlay transparente para manejar el cierre al hacer clic afuera.
 *     Todos los estilos son objetos JavaScript en línea (CSS Puro / sin framework).
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 *
 * @param {string}   lang    - EN: Active language code (e.g. 'EN', 'ES', 'FR', 'DE').
 *                             ES: Código de idioma activo (ej. 'EN', 'ES', 'FR', 'DE').
 * @param {Function} setLang - EN: State setter to update the global active language.
 *                             ES: Setter de estado para actualizar el idioma activo global.
 */

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

// --------------------------------------------------------
// EN: Supported language registry — add new entries here to expand language support.
// ES: Registro de idiomas soportados — agregar nuevas entradas aquí para expandir los idiomas.
// --------------------------------------------------------
const LANGUAGES = [
    { code: 'EN', flag: '🇺🇸', label: 'English'  },
    { code: 'ES', flag: '🇪🇸', label: 'Español'  },
    { code: 'FR', flag: '🇫🇷', label: 'Français' },
    { code: 'DE', flag: '🇩🇪', label: 'Deutsch'  }
];

export function LanguageSelector({ lang, setLang }) {
    const [isOpen, setIsOpen]         = useState(false); // EN: Controls dropdown visibility / ES: Controla la visibilidad del dropdown
    const [hoveredItem, setHoveredItem] = useState(null); // EN: Tracks hovered item for highlight effect / ES: Rastrea el item con hover para efecto de resaltado

    // --------------------------------------------------------
    // EN: Inline style objects — replaces Tailwind utility classes with pure inline CSS.
    //     This keeps the component self-contained and avoids App.css coupling.
    // ES: Objetos de estilo en línea — reemplaza las utilidades de Tailwind con CSS en línea puro.
    //     Esto mantiene el componente autocontenido y evita el acoplamiento con App.css.
    // --------------------------------------------------------
    const styles = {
        container: {
            position: 'relative',
            zIndex: 50,   // EN: Above most content / ES: Por encima de la mayoría del contenido
        },
        button: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(13, 25, 48, 0.6)',  // EN: Deep Blue Glass / ES: Vidrio Azul Oscuro
            border: '1px solid rgba(30, 64, 175, 0.5)', // EN: Blue-800 border / ES: Borde blue-800
            borderRadius: '0.5rem',
            padding: '6px 12px',
            color: 'white',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 'bold',
            outline: 'none',
            transition: 'all 0.2s ease',
        },
        dropdown: {
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: '10px',
            backgroundColor: '#0B1120',                       // EN: Solid dark blue / ES: Azul oscuro sólido
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
            minWidth: '150px',
        },
        // EN: Item style is a function so it can react to hover/active state.
        // ES: El estilo del item es una función para que pueda reaccionar al estado hover/activo.
        item: (isHovered, isActive) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            width: '100%',
            padding: '12px 16px',
            backgroundColor: isHovered ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
            border: 'none',
            color: isActive ? '#5BC0DE' : '#E0E0E0', // EN: Cyan if active, grey otherwise / ES: Cian si activo, gris en caso contrario
            textAlign: 'left',
            cursor: 'pointer',
            fontSize: '14px',
            transition: 'background-color 0.2s',
        })
    };

    // EN: Look up the full language object for the currently active code.
    // ES: Busca el objeto de idioma completo para el código activo actual.
    const currentLang = LANGUAGES.find(l => l.code === lang) || LANGUAGES[0];

    return (
        <div style={styles.container}>

            {/* EN: TRIGGER BUTTON — shows active flag, code, and a chevron indicator.
                ES: BOTÓN DISPARADOR — muestra la bandera activa, el código y un indicador chevron. */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={styles.button}
                onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(13, 25, 48, 0.8)';
                    e.currentTarget.style.borderColor = 'rgba(34, 211, 238, 0.5)'; // EN: Cyan glow on hover / ES: Brillo cian al pasar el cursor
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(13, 25, 48, 0.6)';
                    e.currentTarget.style.borderColor = 'rgba(30, 64, 175, 0.5)';
                }}
            >
                <span style={{ fontSize: '14px', lineHeight: 1 }}>{currentLang.flag}</span>
                <span>{currentLang.code}</span>
                {/* EN: Chevron flips direction based on open/closed state.
                    ES: El chevron cambia de dirección según el estado abierto/cerrado. */}
                {isOpen
                    ? <ChevronUp size={14} style={{ opacity: 0.7 }} />
                    : <ChevronDown size={14} style={{ opacity: 0.7 }} />
                }
            </button>

            {/* EN: DROPDOWN MENU — lists all supported languages with flag, name, and active dot.
                ES: MENÚ DROPDOWN — lista todos los idiomas soportados con bandera, nombre y punto activo. */}
            {isOpen && (
                <div style={styles.dropdown}>
                    {LANGUAGES.map((l) => (
                        <button
                            key={l.code}
                            onClick={() => {
                                setLang(l.code);
                                setIsOpen(false); // EN: Close after selection / ES: Cerrar después de seleccionar
                            }}
                            style={styles.item(hoveredItem === l.code, lang === l.code)}
                            onMouseEnter={() => setHoveredItem(l.code)}
                            onMouseLeave={() => setHoveredItem(null)}
                        >
                            <span style={{ fontSize: '18px' }}>{l.flag}</span>
                            <span style={{ fontWeight: 500 }}>{l.label}</span>
                            {/* EN: Active indicator dot — shown only for the selected language.
                                ES: Punto indicador activo — mostrado solo para el idioma seleccionado. */}
                            {lang === l.code && <span style={{ marginLeft: 'auto', color: '#5BC0DE' }}>•</span>}
                        </button>
                    ))}
                </div>
            )}

            {/* EN: TRANSPARENT OVERLAY — renders behind the dropdown to catch click-outside events.
                    Clicking this area closes the menu without requiring a complex event listener.
                ES: OVERLAY TRANSPARENTE — se renderiza detrás del dropdown para capturar clics fuera.
                    Hacer clic en esta área cierra el menú sin necesitar un listener de eventos complejo. */}
            {isOpen && (
                <div
                    style={{ position: 'fixed', inset: 0, zIndex: -1, cursor: 'default' }}
                    onClick={() => setIsOpen(false)}
                />
            )}
        </div>
    );
}
