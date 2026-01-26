import { useState, useEffect } from 'react';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1';
const WEATHER_URL = 'https://api.open-meteo.com/v1';

export function useWeather() {
    const [currentCity, setCurrentCity] = useState(null);
    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [recentLocations, setRecentLocations] = useState([]);

    // Load history on mount
    useEffect(() => {
        const history = localStorage.getItem('weather_history');
        if (history) {
            setRecentLocations(JSON.parse(history));
        }
    }, []);

    const addToHistory = (city) => {
        // Prevent duplicates
        const newHistory = [city, ...recentLocations.filter(c => c.id !== city.id)].slice(0, 5);
        setRecentLocations(newHistory);
        localStorage.setItem('weather_history', JSON.stringify(newHistory));
    };

    const removeFromHistory = (id) => {
        const newHistory = recentLocations.filter(c => c.id !== id);
        setRecentLocations(newHistory);
        localStorage.setItem('weather_history', JSON.stringify(newHistory));
    };

    const searchCity = async (query) => {
        if (!query || query.length < 2) return [];
        try {
            const res = await fetch(`${GEO_URL}/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
            const data = await res.json();
            return data.results || [];
        } catch (e) {
            console.error(e);
            return [];
        }
    };

    const loadWeather = async (city) => {
        setLoading(true);
        setError(null);
        try {
            // Fetch Current & Hourly (48h)
            const params = new URLSearchParams({
                latitude: city.latitude,
                longitude: city.longitude,
                current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,apparent_temperature',
                hourly: 'temperature_2m,weather_code,precipitation_probability', // Use standard keys
                daily: 'temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max',
                forecast_days: 7,
                past_days: 1,
                timezone: 'auto'
            });

            const res = await fetch(`${WEATHER_URL}/forecast?${params.toString()}`);
            if (!res.ok) throw new Error("Weather API failed");
            const data = await res.json();

            setWeatherData(data);
            setCurrentCity(city);
            addToHistory(city);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return {
        currentCity,
        weatherData,
        loading,
        error,
        recentLocations,
        removeFromHistory,
        searchCity,
        loadWeather
    };
}
