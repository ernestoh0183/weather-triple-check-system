/**
 * App.jsx — Root Application Component
 * ============================================================
 * EN: The root component of the Triple-Check™ Weather System (v7.0).
 *     Serves as the top-level orchestrator for the entire UI tree:
 *       1. Initializes the `useWeather` custom hook for all weather state & actions.
 *       2. Manages the active language state and derives the translation object `t`.
 *       3. Renders the full page layout: Header → Search → Favorites → Hero → Chart → Weekly → Footer.
 *
 *     Layout Architecture:
 *       - Outer wrapper: full-screen flex container with animated body gradient.
 *       - Inner wrapper: max-width (7xl) centered column with responsive padding.
 *       - Main section: narrower max-width (5xl) for content readability.
 *
 * ES: El componente raíz del Sistema de Clima Triple-Check™ (v7.0).
 *     Sirve como el orquestador de nivel superior para todo el árbol de UI:
 *       1. Inicializa el hook personalizado `useWeather` para todo el estado y acciones del clima.
 *       2. Gestiona el estado del idioma activo y deriva el objeto de traducción `t`.
 *       3. Renderiza el diseño completo: Header → Búsqueda → Favoritos → Hero → Gráfica → Semanal → Footer.
 *
 *     Arquitectura del Layout:
 *       - Wrapper exterior: contenedor flex de pantalla completa con gradiente animado de fondo.
 *       - Wrapper interior: columna centrada de ancho máximo (7xl) con padding responsivo.
 *       - Sección principal: ancho máximo más angosto (5xl) para mejor legibilidad del contenido.
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 */

import { useState } from 'react';
import { useWeather } from './hooks/useWeather';
import { DICTIONARY } from './utils/i18n';
import { SearchBar } from './components/SearchBar';
import { FavoritesGrid } from './components/FavoritesGrid';
import { WeatherHero } from './components/WeatherHero';
import { ForecastChart } from './components/ForecastChart';
import { WeeklyForecast } from './components/WeeklyForecast';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { InteractiveBackground } from './components/InteractiveBackground';
import { Loader2 } from 'lucide-react';
import './App.css';

function App() {
    // --------------------------------------------------------
    // EN: Weather hook — provides all state (currentCity, weatherData, loading, error,
    //     recentLocations) and action functions (searchCity, loadWeather, removeFromHistory).
    // ES: Hook del clima — provee todo el estado (currentCity, weatherData, loading, error,
    //     recentLocations) y funciones de acción (searchCity, loadWeather, removeFromHistory).
    // --------------------------------------------------------
    const {
        currentCity,
        weatherData,
        loading,
        error,
        recentLocations,
        searchCity,
        loadWeather,
        removeFromHistory
    } = useWeather();

    // EN: Language state — defaults to English. Drives all UI text through the `t` object.
    // ES: Estado del idioma — por defecto Inglés. Alimenta todo el texto de la UI mediante el objeto `t`.
    const [lang, setLang] = useState('EN');
    const t = DICTIONARY[lang]; // EN: Active translation slice / ES: Slice de traducción activo

    return (
        // EN: Full-screen wrapper.
        // ES: Wrapper de pantalla completa.
        <div className="min-h-screen text-white font-sans selection:bg-cyan-500/30 flex justify-center overflow-x-hidden relative">

            {/* EN: Interactive SVG Background / ES: Fondo SVG interactivo */}
            <InteractiveBackground />

            {/*
             * EN: V7.0 CONTAINER ARCHITECTURE
             *   - max-w-7xl centered column layout.
             *   - px-4 / md:px-8 responsive side padding.
             *   - gap-8 vertical rhythm between all major sections.
             *
             * ES: ARQUITECTURA DE CONTENEDOR V7.0
             *   - Diseño de columna centrada max-w-7xl.
             *   - px-4 / md:px-8 padding lateral responsivo.
             *   - gap-8 ritmo vertical entre todas las secciones principales.
             */}
            <div className="w-full min-h-screen px-4 md:px-8 max-w-7xl mx-auto flex flex-col gap-8 py-8">

                {/* ── 1. HEADER (Logo & Language / Logo e Idioma) ── */}
                <Header lang={lang} setLang={setLang} t={t} />

                {/* ── 2. SEARCH BAR — Centered, max 2xl wide (Barra de búsqueda — Centrada, máx 2xl de ancho) ── */}
                <div className="w-full flex justify-center">
                    <div className="w-full max-w-2xl text-center">
                        <SearchBar
                            onSearch={searchCity}
                            onSelect={loadWeather}
                            recentLocations={recentLocations}
                            t={t}
                        />
                    </div>
                </div>

                {/* ── 3. FAVORITES RIBBON — Horizontal scroll strip of pinned cities
                        (Franja de favoritos — tira de ciudades fijadas con scroll horizontal) ── */}
                <div className="w-full">
                    <FavoritesGrid
                        locations={recentLocations}
                        onSelect={loadWeather}
                        onRemove={removeFromHistory}
                    />
                </div>

                {/* ── MAIN CONTENT STACK — narrower max-w-5xl for reading comfort
                        (Pila de contenido principal — max-w-5xl más angosta para comodidad de lectura) ── */}
                <main className="w-full flex flex-col gap-8 max-w-5xl mx-auto">

                    {/* ── 4. HERO SECTION — Current weather display with 3 conditional states:
                              [Loading spinner] | [Error message] | [Empty prompt] | [Weather data]
                              (Sección Hero — Visualización del clima actual con 3 estados condicionales) ── */}
                    <div className="weather-hero-section w-full">

                        {/* EN: Loading spinner — shown while API call is in progress.
                            ES: Spinner de carga — mostrado mientras la llamada a la API está en curso. */}
                        {loading && (
                            <div className="glass-card flex flex-col items-center justify-center gap-4" style={{ minHeight: '300px' }}>
                                <Loader2 className="animate-spin text-cyan" size={48} />
                                <span className="tracking-widest text-sm uppercase text-cyan">{t.loading}</span>
                            </div>
                        )}

                        {/* EN: Error card — shown with a red accent border when a fetch fails.
                            ES: Tarjeta de error — mostrada con borde rojo cuando una solicitud falla. */}
                        {error && (
                            <div className="glass-card" style={{ borderColor: 'red', color: '#ffaaaa' }}>
                                {error}
                            </div>
                        )}

                        {/* EN: Empty state — initial prompt to guide the user to search for a city.
                            ES: Estado vacío — aviso inicial para guiar al usuario a buscar una ciudad. */}
                        {!loading && !weatherData && !error && (
                            <div className="glass-card flex flex-col items-center justify-center text-white" style={{ minHeight: '300px', opacity: 0.5 }}>
                                <p className="uppercase tracking-widest">{t.select_city}</p>
                            </div>
                        )}

                        {/* EN: Weather hero — the main data display, shown only when data is available.
                            ES: Hero del clima — la visualización principal de datos, mostrada solo cuando hay datos disponibles. */}
                        {!loading && weatherData && currentCity && (
                            <WeatherHero
                                current={weatherData.current}
                                daily={weatherData.daily}
                                city={currentCity}
                                t={t}
                            />
                        )}
                    </div>

                    {/* ── 5. HOURLY CHART — Interactive 6/12/24h forecast graph (Gráfica Horaria Interactiva) ── */}
                    {!loading && weatherData && (
                        <ForecastChart weatherData={weatherData} t={t} />
                    )}

                    {/* ── 6. WEEKLY FORECAST — 7-day Triple-Check™ card grid (Cuadrícula de pronóstico 7 días) ── */}
                    {!loading && weatherData && (
                        <WeeklyForecast daily={weatherData.daily} t={t} />
                    )}

                </main>

                {/* ── 7. FOOTER ── */}
                <Footer />

            </div> {/* End Max-Width Container / Fin del Contenedor de Ancho Máximo */}
        </div>
    );
}

export default App;
