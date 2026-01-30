import { useState, useEffect } from 'react';
import { getWeather, searchCity as apiSearchCity } from '../services/weatherApi';

/**
 * Custom hook to manage weather state, history, and user interactions.
 * 
 * CORE LOGIC:
 * - Manages Current City & Weather Data
 * - Handles Async Searching & Loading States
 * - Persists "Recent Locations" to LocalStorage (Max 5 items)
 * 
 * @author Rodrigo.us
 */
export function useWeather() {
    // Top - Level States
    const [currentCity, setCurrentCity] = useState(null);
    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [recentLocations, setRecentLocations] = useState([]);

    // Load history from local storage on mount
    useEffect(() => {
        const history = localStorage.getItem('weather_history');
        if (history) {
            setRecentLocations(JSON.parse(history));
        }
    }, []);

    /**
     * Internal helper to add a city to history
     * Keeps only unique last 5 entries
     */
    const addToHistory = (city) => {
        const newHistory = [city, ...recentLocations.filter(c => c.id !== city.id)].slice(0, 5);
        setRecentLocations(newHistory);
        localStorage.setItem('weather_history', JSON.stringify(newHistory));
    };

    /**
     * Remove a specific city from history
     */
    const removeFromHistory = (id) => {
        const newHistory = recentLocations.filter(c => c.id !== id);
        setRecentLocations(newHistory);
        localStorage.setItem('weather_history', JSON.stringify(newHistory));
    };

    /**
     * Proxy for the API search function
     */
    const searchCity = async (query) => {
        try {
            return await apiSearchCity(query);
        } catch (e) {
            console.error("Search failed", e);
            return [];
        }
    };

    /**
     * Main action to load weather for a city
     * Updates state and history
     */
    const loadWeather = async (city) => {
        setLoading(true);
        setError(null);
        try {
            const data = await getWeather(city.latitude, city.longitude);
            setWeatherData(data);
            setCurrentCity(city);
            addToHistory(city);
        } catch (err) {
            setError(err.message || "Failed to load weather data");
        } finally {
            setLoading(false);
        }
    };

    return {
        // State
        currentCity,
        weatherData,
        loading,
        error,
        recentLocations,
        // Actions
        removeFromHistory,
        searchCity,
        loadWeather
    };
}
