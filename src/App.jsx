/**
 * App.jsx — Root Orchestrator for Weather Triple-Check™ System v8.0
 */

import { useState, useEffect } from 'react';
import { MapPin, RefreshCw, AlertCircle, Compass, Loader2 } from 'lucide-react';
import { useWeather } from './hooks/useWeather';
import { DICTIONARY, HTML_LANG_MAP, detectInitialLanguage, formatCountryName } from './utils/i18n';
import { SearchBar } from './components/SearchBar';
import { FavoritesGrid } from './components/FavoritesGrid';
import { WeatherHero } from './components/WeatherHero';
import { ForecastChart } from './components/ForecastChart';
import { WeeklyForecast } from './components/WeeklyForecast';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { InteractiveBackground } from './components/InteractiveBackground';
import './App.css';

const QUICK_CITIES = [
    {
        id: 3530597,
        name: 'Mexico City',
        names: { EN: 'Mexico City', ES: 'Ciudad de México', FR: 'Mexico', DE: 'Mexiko-Stadt' },
        admin1: 'CDMX',
        country: 'Mexico',
        country_code: 'MX',
        latitude: 19.4285,
        longitude: -99.1277
    },
    {
        id: 3117735,
        name: 'Madrid',
        names: { EN: 'Madrid', ES: 'Madrid', FR: 'Madrid', DE: 'Madrid' },
        admin1: 'Madrid',
        country: 'Spain',
        country_code: 'ES',
        latitude: 40.4165,
        longitude: -3.7026
    },
    {
        id: 3688689,
        name: 'Bogota',
        names: { EN: 'Bogotá', ES: 'Bogotá', FR: 'Bogota', DE: 'Bogotá' },
        admin1: 'Bogotá D.C.',
        country: 'Colombia',
        country_code: 'CO',
        latitude: 4.6097,
        longitude: -74.0818
    },
    {
        id: 3435910,
        name: 'Buenos Aires',
        names: { EN: 'Buenos Aires', ES: 'Buenos Aires', FR: 'Buenos Aires', DE: 'Buenos Aires' },
        admin1: 'Buenos Aires',
        country: 'Argentina',
        country_code: 'AR',
        latitude: -34.6132,
        longitude: -58.3772
    },
    {
        id: 5128581,
        name: 'New York',
        names: { EN: 'New York', ES: 'Nueva York', FR: 'New York', DE: 'New York' },
        admin1: 'New York',
        country: 'United States',
        country_code: 'US',
        latitude: 40.7143,
        longitude: -74.006
    },
    {
        id: 1850147,
        name: 'Tokyo',
        names: { EN: 'Tokyo', ES: 'Tokio', FR: 'Tokyo', DE: 'Tokio' },
        admin1: '',
        country: 'Japan',
        country_code: 'JP',
        latitude: 35.6895,
        longitude: 139.6917
    }
];

const ERROR_KEY_MAP = {
    GEO_UNSUPPORTED: 'geo_unsupported',
    GEO_DENIED: 'geo_denied',
    GEO_TIMEOUT: 'geo_timeout',
    GEO_ERROR: 'geo_error',
    FETCH_ERROR: 'fetch_error'
};

function WeatherSkeleton({ label }) {
    return (
        <div aria-busy="true" aria-label={label} className="flex flex-col gap-5">
            <div className="glass-card p-5 sm:p-8 animate-pulse">
                <div className="h-8 w-44 bg-white/10 rounded-lg mb-2" />
                <div className="h-4 w-32 bg-white/10 rounded-lg mb-6" />
                <div className="grid grid-cols-3 gap-3 mb-6">
                    <div className="h-28 bg-white/10 rounded-xl" />
                    <div className="h-28 bg-white/10 rounded-xl" />
                    <div className="h-28 bg-white/10 rounded-xl" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-16 bg-white/10 rounded-xl" />
                    ))}
                </div>
            </div>
            <div className="glass-card h-64 animate-pulse" />
        </div>
    );
}

function App() {
    const {
        currentCity,
        weatherData,
        loading,
        locating,
        error,
        recentLocations,
        searchCity,
        loadWeather,
        refreshWeather,
        locateUser,
        removeFromHistory
    } = useWeather();

    const [lang, setLang] = useState(detectInitialLanguage);
    const t = DICTIONARY[lang] || DICTIONARY.EN;

    useEffect(() => {
        try {
            localStorage.setItem('weather_lang', lang);
        } catch {
            // Ignore private mode restrictions
        }
        document.documentElement.lang = HTML_LANG_MAP[lang] || 'en';
        document.title = t.page_title;
    }, [lang, t.page_title]);

    const errorMessage = error ? t[ERROR_KEY_MAP[error]] || t.fetch_error : null;

    return (
        <div className="min-h-dvh text-white relative flex flex-col selection:bg-sky-500/30">
            <InteractiveBackground />

            <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex-1 flex flex-col gap-5 sm:gap-6">
                <Header
                    lang={lang}
                    setLang={setLang}
                    t={t}
                    onRefresh={refreshWeather}
                    canRefresh={Boolean(currentCity && weatherData)}
                    loading={loading}
                />

                <SearchBar
                    onSearch={searchCity}
                    onSelect={(city) => loadWeather(city)}
                    onLocate={() => locateUser(lang)}
                    locating={locating}
                    recentLocations={recentLocations}
                    lang={lang}
                    t={t}
                />

                <FavoritesGrid
                    locations={recentLocations}
                    activeCityId={currentCity?.id}
                    lang={lang}
                    t={t}
                    onSelect={(city) => loadWeather(city)}
                    onRemove={removeFromHistory}
                />

                <main className="w-full flex flex-col gap-5 sm:gap-6 flex-1" aria-live="polite">
                    {errorMessage && (
                        <div
                            role="alert"
                            className="glass-card p-5 border-rose-400/50 bg-rose-950/40 flex flex-col sm:flex-row items-center justify-between gap-4"
                        >
                            <div className="flex items-center gap-3 text-rose-100 text-sm">
                                <AlertCircle size={20} className="text-rose-300 shrink-0" aria-hidden="true" />
                                <span>{errorMessage}</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => (currentCity ? refreshWeather() : locateUser(lang))}
                                className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-500/25 hover:bg-rose-500/35 border border-rose-300/40 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer shrink-0"
                            >
                                <RefreshCw size={14} aria-hidden="true" />
                                {t.retry}
                            </button>
                        </div>
                    )}

                    {loading && <WeatherSkeleton label={t.loading} />}

                    {!loading && !weatherData && (
                        <section className="glass-card p-6 sm:p-10 flex flex-col items-center text-center gap-5 animate-fade-in">
                            <span className="px-3 py-1 rounded-full bg-sky-400/15 border border-sky-400/30 text-sky-300 text-xs font-bold uppercase tracking-widest">
                                {t.welcome_badge}
                            </span>

                            <div className="max-w-xl">
                                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                                    {t.welcome_title}
                                </h1>
                                <p className="text-slate-300 text-sm sm:text-base mt-2">
                                    {t.welcome_subtitle}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => locateUser(lang)}
                                disabled={locating}
                                className="min-h-[48px] px-6 py-3 rounded-2xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-sm inline-flex items-center gap-2.5 shadow-lg shadow-sky-500/25 transition-colors cursor-pointer disabled:opacity-70"
                            >
                                {locating ? (
                                    <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                                ) : (
                                    <MapPin size={18} aria-hidden="true" />
                                )}
                                <span>{locating ? t.locating : t.use_my_location}</span>
                            </button>

                            <div className="w-full max-w-2xl pt-4 border-t border-white/10">
                                <p className="text-xs font-bold uppercase tracking-widest text-slate-300 mb-3 inline-flex items-center gap-1.5">
                                    <Compass size={14} className="text-sky-300" aria-hidden="true" />
                                    {t.quick_cities_label}
                                </p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                    {QUICK_CITIES.map((city) => {
                                        const localizedName = city.names?.[lang] || city.name;
                                        const localizedCountry = formatCountryName(city.country_code, city.country, lang);
                                        return (
                                            <button
                                                key={city.id}
                                                type="button"
                                                onClick={() =>
                                                    loadWeather({
                                                        ...city,
                                                        name: localizedName,
                                                        country: localizedCountry
                                                    })
                                                }
                                                className="min-h-[44px] px-3 py-2 rounded-xl bg-white/5 hover:bg-sky-400/15 border border-white/10 hover:border-sky-400/50 text-left transition-colors cursor-pointer"
                                            >
                                                <span className="block text-sm font-bold text-white truncate">
                                                    {localizedName}
                                                </span>
                                                <span className="block text-xs text-slate-300 truncate">
                                                    {localizedCountry}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </section>
                    )}

                    {!loading && weatherData && currentCity && (
                        <>
                            <WeatherHero weatherData={weatherData} city={currentCity} lang={lang} t={t} />
                            <ForecastChart weatherData={weatherData} lang={lang} t={t} />
                            <WeeklyForecast
                                daily={weatherData.daily}
                                currentTime={weatherData.current?.time}
                                lang={lang}
                                t={t}
                            />
                        </>
                    )}
                </main>

                <Footer t={t} />
            </div>
        </div>
    );
}

export default App;
