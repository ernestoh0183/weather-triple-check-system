/**
 * Footer.jsx
 * ============================================================
 * EN: Application footer component for the Triple-Check™ Weather System.
 *     Displays the copyright attributon and the technology credits.
 *     The Rodrigo.us brand name links back to the portfolio site.
 *
 * ES: Componente de pie de página de la aplicación del Sistema de Clima Triple-Check™.
 *     Muestra la atribución de derechos de autor y los créditos de tecnología.
 *     El nombre de marca Rodrigo.us enlaza de vuelta al sitio de portafolio.
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 */

export function Footer() {
    return (
        <footer className="w-full mt-12 border-t border-white/10 pt-6 pb-8 text-center">
            {/* EN: Copyright line with brand link / ES: Línea de copyright con enlace de marca */}
            <p className="text-white/60 text-sm font-sans tracking-wide">
                &copy; 2026{' '}
                <a href="https://rodrigo.us" className="text-white hover:text-cyan transition-colors font-bold">
                    RODRIGO.US
                </a>
                <span className="mx-2 text-white/20">|</span>
                Engineering Portfolio
            </p>
            {/* EN: Tech stack credits / ES: Créditos del stack tecnológico */}
            <p className="text-white/30 text-xs mt-2 font-mono">
                Built with React 19 &amp; Pure CSS. Powered by Open-Meteo API.
            </p>
        </footer>
    );
}
