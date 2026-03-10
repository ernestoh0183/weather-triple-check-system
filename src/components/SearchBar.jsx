/**
 * SearchBar.jsx
 * ============================================================
 * EN: Search bar component for the Triple-Check™ weather app.
 *     Provides a debounced city search input that queries the
 *     Open-Meteo geocoding API and displays results in a dropdown.
 *     Also shows recent search history when no results are active.
 *     Includes a geo-location button for one-tap "My Location" access.
 *
 * ES: Componente de barra de búsqueda para la app del clima Triple-Check™.
 *     Provee una entrada de búsqueda de ciudades con debounce que consulta
 *     la API de geocodificación de Open-Meteo y muestra resultados en un dropdown.
 *     También muestra el historial de búsqueda reciente cuando no hay resultados activos.
 *     Incluye un botón de geolocalización para acceso de un toque a "Mi Ubicación".
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 *
 * @param {Function} onSearch         - EN: Async function to query the geocoding API.
 *                                      ES: Función asíncrona para consultar la API de geocodificación.
 * @param {Function} onSelect         - EN: Callback invoked when the user picks a city.
 *                                      ES: Callback invocado cuando el usuario selecciona una ciudad.
 * @param {Array}    recentLocations  - EN: Array of up to 5 recently searched city objects.
 *                                      ES: Arreglo de hasta 5 objetos de ciudades buscadas recientemente.
 * @param {Object}   t                - EN: Active translation dictionary from i18n.js.
 *                                      ES: Diccionario de traducciones activo de i18n.js.
 */

import { useState, useRef, useEffect } from 'react';
import { Search, MapPin, History } from 'lucide-react';

export function SearchBar({ onSearch, onSelect, recentLocations, t }) {
    const [query, setQuery] = useState('');        // EN: Controlled input value / ES: Valor de entrada controlado
    const [results, setResults] = useState([]);    // EN: Search results from geocoding API / ES: Resultados de búsqueda de la API de geocodificación
    const [isOpen, setIsOpen] = useState(false);   // EN: Controls dropdown visibility / ES: Controla la visibilidad del dropdown
    const wrapperRef = useRef(null);               // EN: Ref to the wrapper div (for future click-outside handling) / ES: Ref al div contenedor (para futura gestión de click-afuera)

    // --------------------------------------------------------
    // EN: Debounce the search query to avoid hitting the API on
    //     every single keystroke. 400ms delay is a good UX balance.
    // ES: Aplica debounce a la consulta de búsqueda para evitar golpear la API
    //     en cada tecla presionada. Un retraso de 400ms es un buen balance de UX.
    // --------------------------------------------------------
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.length >= 2) {
                const data = await onSearch(query);
                setResults(data);
                setIsOpen(true);
            } else {
                // EN: Clear results for short queries to keep the dropdown clean.
                // ES: Limpia los resultados para consultas cortas para mantener el dropdown limpio.
                setResults([]);
            }
        }, 400);
        // EN: Cleanup — clears the previous timer on each re-render.
        // ES: Limpieza — cancela el temporizador anterior en cada re-renderizado.
        return () => clearTimeout(timer);
    }, [query, onSearch]);

    return (
        <div className="glass-input-wrapper" ref={wrapperRef}>
            {/* EN: Input row — search icon + text field + geo button
                ES: Fila de entrada — icono de búsqueda + campo de texto + botón geo */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search className="search-icon" size={18} />
                <input
                    type="text"
                    className="glass-input h-10 py-1.5 text-sm placeholder:text-sm"
                    placeholder={t?.search_placeholder || 'Address, City or Zip Code'}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsOpen(true)}
                    style={{ paddingRight: '3.5rem' }} // EN: Reserve space for geo button / ES: Reserva espacio para el botón de geo
                />

                {/* EN: GEOLOCATION BUTTON — uses browser Geolocation API to get user coordinates.
                    ES: BOTÓN DE GEOLOCALIZACIÓN — usa la API de Geolocalización del navegador para obtener las coordenadas del usuario. */}
                <button
                    onClick={() => {
                        if (navigator.geolocation) {
                            navigator.geolocation.getCurrentPosition(
                                (pos) => onSelect({
                                    latitude: pos.coords.latitude,
                                    longitude: pos.coords.longitude
                                }),
                                // EN: On permission denied or error, log silently.
                                // ES: Al denegar permiso o error, registrar silenciosamente.
                                (err) => console.error('[SearchBar] Geolocation error:', err)
                            );
                        }
                    }}
                    className="absolute right-2 p-2 text-cyan hover:text-white transition-colors hover:bg-white/10 rounded-full"
                    title="Use my location / Usar mi ubicación"
                >
                    <MapPin size={20} />
                </button>
            </div>

            {/* EN: RESULTS DROPDOWN — visible only when isOpen is true.
                ES: DROPDOWN DE RESULTADOS — visible solo cuando isOpen es verdadero. */}
            {isOpen && (
                <div className="search-dropdown">

                    {/* EN: API Search Results — shown when the geocoding API returns matches.
                        ES: Resultados de la API de búsqueda — mostrados cuando la API de geocodificación retorna coincidencias. */}
                    {results.length > 0 && (
                        <div>
                            <div className="search-section-title">Search Results</div>
                            {results.map(city => (
                                <button
                                    key={city.id}
                                    onClick={() => {
                                        onSelect(city);
                                        setIsOpen(false);
                                        setQuery(''); // EN: Clear field after selection / ES: Limpia el campo después de seleccionar
                                    }}
                                    className="search-result-item"
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <MapPin size={16} className="text-cyan" />
                                        <div className="search-result-info">
                                            <span className="search-result-name">{city.name}</span>
                                            <span className="search-result-sub">{city.admin1}, {city.country}</span>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* EN: Recent History — shown as a fallback when there are no live search results.
                        ES: Historial reciente — mostrado como fallback cuando no hay resultados de búsqueda activos. */}
                    {results.length === 0 && recentLocations.length > 0 && (
                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                            <div className="search-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <History size={12} /> Recent Locations
                            </div>
                            {recentLocations.map(city => (
                                <button
                                    key={`hist-${city.id}`}
                                    onClick={() => {
                                        onSelect(city);
                                        setIsOpen(false);
                                    }}
                                    className="search-result-item"
                                >
                                    <span style={{ fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>{city.name}</span>
                                    <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>{city.country_code}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
