/**
 * Header.jsx
 * ============================================================
 * EN: Application header component for the Triple-Check™ Weather System.
 *     Renders the Rodrigo.us branding (logo + name link) on the left,
 *     the system title in the center-right (desktop only), and the
 *     LanguageSelector dropdown on the far right.
 *
 * ES: Componente de encabezado de la aplicación del Sistema de Clima Triple-Check™.
 *     Renderiza la marca Rodrigo.us (logo + enlace de nombre) a la izquierda,
 *     el título del sistema al centro-derecha (solo en escritorio), y el
 *     dropdown de selección de idioma en el extremo derecho.
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 *
 * @param {string}   lang    - EN: Active language code (e.g. 'EN', 'ES').
 *                             ES: Código de idioma activo (ej. 'EN', 'ES').
 * @param {Function} setLang - EN: Setter to change the active language.
 *                             ES: Setter para cambiar el idioma activo.
 * @param {Object}   t       - EN: Active translation dictionary (passed down for potential future use).
 *                             ES: Diccionario de traducciones activo (pasado hacia abajo para posible uso futuro).
 */

import logo from '../assets/logo.jpg';
import { LanguageSelector } from './LanguageSelector';

export function Header({ lang, setLang, t }) {
    return (
        <header className="flex justify-between items-center w-full py-2">

            {/* EN: LEFT — Rodrigo.us branding link. Entire block (logo + name) is clickable.
                ES: IZQUIERDA — Enlace de marca Rodrigo.us. Todo el bloque (logo + nombre) es clickeable. */}
            <a href="https://rodrigo.us" className="flex items-center gap-2 md:gap-4 hover:opacity-80 transition-opacity">
                {/* EN: Circular logo image — smaller on mobile, larger on desktop.
                    ES: Imagen circular del logo — más pequeña en móvil, más grande en escritorio. */}
                <img src={logo} alt="Rodrigo.us Logo" className="header-logo shadow-lg h-6 w-6 md:h-8 md:w-8 rounded-full" />
                {/* EN: Brand name — reduced font size on mobile (text-sm) for compact header feel.
                    ES: Nombre de marca — tamaño de fuente reducido en móvil (text-sm) para un encabezado compacto. */}
                <h1 className="text-white font-bold text-sm md:text-3xl uppercase font-sans tracking-wide">
                    RODRIGO.US
                </h1>
            </a>

            {/* EN: RIGHT — System title (desktop only) + language selector.
                ES: DERECHA — Título del sistema (solo escritorio) + selector de idioma. */}
            <div className="flex items-center gap-6">
                {/* EN: System title — hidden on mobile to save header space.
                    ES: Título del sistema — oculto en móvil para ahorrar espacio en el encabezado. */}
                <h2 className="hidden md:block text-cyan text-lg md:text-3xl font-mono tracking-widest font-bold opacity-80">
                    WEATHER TRIPLE-CHECK SYSTEM
                </h2>

                {/* EN: Custom language dropdown — see LanguageSelector.jsx for full implementation.
                    ES: Dropdown de idioma personalizado — ver LanguageSelector.jsx para implementación completa. */}
                <LanguageSelector lang={lang} setLang={setLang} />
            </div>
        </header>
    );
}
