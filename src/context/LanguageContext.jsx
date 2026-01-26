import { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

const translations = {
    en: {
        searchPlaceholder: 'Search city...',
        currentWeather: 'Current Weather',
        tripleCheck: 'Triple-Check Temperature',
        forecast: 'Forecast Limit',
        hours: 'Hours',
        loading: 'Loading Weather Data...',
        humidity: 'Humidity',
        wind: 'Wind Speed',
        favorites: 'Favorites'
    },
    es: {
        searchPlaceholder: 'Buscar ciudad...',
        currentWeather: 'Clima Actual',
        tripleCheck: 'Temperatura Triple-Check',
        forecast: 'Límite Pronóstico',
        hours: 'Horas',
        loading: 'Cargando Datos...',
        humidity: 'Humedad',
        wind: 'Viento',
        favorites: 'Favoritos'
    }
};

export function LanguageProvider({ children }) {
    const [language, setLanguage] = useState('en'); // 'en' | 'es'

    const t = (key) => {
        return translations[language][key] || key;
    };

    const toggleLanguage = () => {
        setLanguage(prev => prev === 'en' ? 'es' : 'en');
    };

    return (
        <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    return useContext(LanguageContext);
}
