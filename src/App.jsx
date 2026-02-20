import { useState } from 'react';
import { useWeather } from './hooks/useWeather';
import { SearchBar } from './components/SearchBar';
import { FavoritesGrid } from './components/FavoritesGrid';
import { WeatherHero } from './components/WeatherHero';
import { ForecastChart } from './components/ForecastChart';
import { WeeklyForecast } from './components/WeeklyForecast'; // New Component
import { Loader2 } from 'lucide-react';
import './App.css';

// I18N DICTIONARY
// Simple dictionary for UI translation
const DICTIONARY = {
  EN: {
    current: "Current Weather",
    forecast: "Advanced Forecast",
    wind: "Wind",
    humidity: "Humidity",
    feels_like: "Feels Like",
    loading: "Scanning Atmosphere...",
    select_city: "Select a city to begin analysis",
    seven_day: "7-Day Triple-Check",
    day: "Day",
    precip: "Precip",
    celsius: "Celsius",
    fahrenheit: "Fahrenheit",
    kelvin: "Kelvin",
    hourly_forecast: "Hourly Forecast",
    search_placeholder: "Address, City, or Zip Code"
  },
  ES: {
    current: "Clima Actual",
    forecast: "Pronóstico Avanzado",
    wind: "Viento",
    humidity: "Humedad",
    feels_like: "Sensación",
    loading: "Escaneando Atmósfera...",
    select_city: "Selecciona una ciudad para analizar",
    seven_day: "Triple Chequeo 7 Días",
    day: "Día",
    precip: "Precip",
    celsius: "Celsius",
    fahrenheit: "Fahrenheit",
    kelvin: "Kelvin",
    hourly_forecast: "Pronóstico por Hora",
    search_placeholder: "Dirección, Ciudad o Código Postal"
  },
  FR: {
    current: "Météo Actuelle",
    forecast: "Prévisions Avancées",
    wind: "Vent",
    humidity: "Humidité",
    feels_like: "Ressenti",
    loading: "Scan de l'Atmosphère...",
    select_city: "Sélectionnez une ville",
    seven_day: "Contrôle Triple 7 Jours",
    day: "Jour",
    precip: "Précip",
    celsius: "Celsius",
    fahrenheit: "Fahrenheit",
    kelvin: "Kelvin",
    hourly_forecast: "Prévisions Horaires",
    search_placeholder: "Adresse, Ville ou Code Postal"
  },
  DE: {
    current: "Aktuelles Wetter",
    forecast: "Erweiterte Vorhersage",
    wind: "Wind",
    humidity: "Feuchtigkeit",
    feels_like: "Gefühlt",
    loading: "Atmosphäre scannen...",
    select_city: "Stadt auswählen",
    seven_day: "7-Tage-Triple-Check",
    day: "Tag",
    precip: "Niederschlag",
    celsius: "Celsius",
    fahrenheit: "Fahrenheit",
    kelvin: "Kelvin",
    hourly_forecast: "Stündliche Vorhersage",
    search_placeholder: "Adresse, Stadt oder Postleitzahl"
  }
};

import { Header } from './components/Header';
import { Footer } from './components/Footer';

/**
 * Main Application Component
 * Orchestrates the weather data flow and UI layout.
 * Uses a centralized column layout designed for mobile-first but scales to desktop.
 */
function App() {
  const { currentCity, weatherData, loading, error, recentLocations, searchCity, loadWeather, removeFromHistory } = useWeather();
  const [lang, setLang] = useState('EN');
  const t = DICTIONARY[lang];

  return (
    <div className="min-h-screen bg-body-gradient text-white font-sans selection:bg-cyan-500/30 flex justify-center overflow-x-hidden">

      {/* 
          V7.0 CONTAINER ARCHITECTURE
          - Centered layout with max-w-7xl
          - Responsive padding (px-4 mobile, px-8 desktop)
          - Linear vertical stack (Header -> Search -> Favorites -> Main -> Footer)
      */}
      <div className="w-full min-h-screen px-4 md:px-8 max-w-7xl mx-auto flex flex-col gap-8 py-8">

        {/* 1. HEADER (Logo & Language) */}
        <Header lang={lang} setLang={setLang} t={t} />

        {/* 2. CENTRALIZED SEARCH BAR */}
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

        {/* 3. FAVORITES RIBBON (Horizontal Scroll / Wrap) */}
        <div className="w-full">
          <FavoritesGrid
            locations={recentLocations}
            onSelect={loadWeather}
            onRemove={removeFromHistory}
          />
        </div>

        {/* MAIN CONTENT STACK */}
        <main className="w-full flex flex-col gap-8 max-w-5xl mx-auto">

          {/* 4. HERO SECTION - Current Weather Display */}
          <div className="weather-hero-section w-full">
            {loading && (
              <div className="glass-card flex flex-col items-center justify-center gap-4" style={{ minHeight: '300px' }}>
                <Loader2 className="animate-spin text-cyan" size={48} />
                <span className="tracking-widest text-sm uppercase text-cyan">{t.loading}</span>
              </div>
            )}

            {error && (
              <div className="glass-card" style={{ borderColor: 'red', color: '#ffaaaa' }}>
                {error}
              </div>
            )}

            {!loading && !weatherData && !error && (
              <div className="glass-card flex flex-col items-center justify-center text-white" style={{ minHeight: '300px', opacity: 0.5 }}>
                <p className="uppercase tracking-widest">{t.select_city}</p>
              </div>
            )}

            {!loading && weatherData && currentCity && (
              <WeatherHero
                current={weatherData.current}
                daily={weatherData.daily}
                city={currentCity}
                t={t}
              />
            )}
          </div>

          {/* 5. CHART - Hourly Forecast Data */}
          {!loading && weatherData && (
            <ForecastChart weatherData={weatherData} t={t} />
          )}

          {/* 6. WEEKLY FORECAST (Card Grid) */}
          {!loading && weatherData && (
            <WeeklyForecast daily={weatherData.daily} t={t} />
          )}

        </main>

        {/* 7. FOOTER */}
        <Footer />

      </div> {/* End Max-Width Container */}
    </div>
  );
}

export default App;
