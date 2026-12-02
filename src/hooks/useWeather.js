/**
 * useWeather.js — Centralized Weather State, Persistence & GPS Hook
 */

import { useState, useEffect, useCallback } from 'react';
import { getWeather, searchCity as apiSearchCity, reverseGeocode } from '../services/weatherApi';

const HISTORY_KEY = 'weather_history';
const LAST_CITY_KEY = 'weather_last_city';

const readStoredJson = (key, fallback) => {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        localStorage.removeItem(key);
        return fallback;
    }
};

export function useWeather() {
    const [currentCity, setCurrentCity] = useState(null);
    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [locating, setLocating] = useState(false);
    const [error, setError] = useState(null);
    const [recentLocations, setRecentLocations] = useState(() => readStoredJson(HISTORY_KEY, []));

    const addToHistory = useCallback((city) => {
        if (!city || !city.id) return;
        setRecentLocations((prev) => {
            const newHistory = [city, ...prev.filter((c) => c.id !== city.id)].slice(0, 5);
            try {
                localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
                localStorage.setItem(LAST_CITY_KEY, JSON.stringify(city));
            } catch {
                // Ignore storage quota errors
            }
            return newHistory;
        });
    }, []);

    const removeFromHistory = useCallback((id) => {
        setRecentLocations((prev) => {
            const newHistory = prev.filter((c) => c.id !== id);
            try {
                localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
                const storedLast = readStoredJson(LAST_CITY_KEY, null);
                if (storedLast && storedLast.id === id) {
                    if (newHistory.length > 0) {
                        localStorage.setItem(LAST_CITY_KEY, JSON.stringify(newHistory[0]));
                    } else {
                        localStorage.removeItem(LAST_CITY_KEY);
                    }
                }
            } catch {
                // Ignore storage quota errors
            }
            return newHistory;
        });
    }, []);

    const searchCity = useCallback(async (query, lang = 'EN') => {
        try {
            return await apiSearchCity(query, lang);
        } catch (e) {
            console.error('[useWeather] City search failed:', e);
            return [];
        }
    }, []);

    const loadWeather = useCallback(
        async (city, options = {}) => {
            if (!city || city.latitude === undefined || city.longitude === undefined) return;
            setLoading(true);
            setError(null);
            try {
                const data = await getWeather(city.latitude, city.longitude, options);
                setWeatherData(data);
                setCurrentCity(city);
                addToHistory(city);
            } catch {
                setError('FETCH_ERROR');
            } finally {
                setLoading(false);
            }
        },
        [addToHistory]
    );

    const refreshWeather = useCallback(() => {
        if (currentCity) {
            return loadWeather(currentCity, { forceRefresh: true });
        }
        return Promise.resolve();
    }, [currentCity, loadWeather]);

    const locateUser = useCallback(
        (lang = 'EN') => {
            if (!navigator.geolocation) {
                setError('GEO_UNSUPPORTED');
                return;
            }
            setLocating(true);
            setError(null);

            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    try {
                        const city = await reverseGeocode(pos.coords.latitude, pos.coords.longitude, lang);
                        await loadWeather(city);
                    } catch {
                        setError('GEO_ERROR');
                    } finally {
                        setLocating(false);
                    }
                },
                (geoErr) => {
                    setLocating(false);
                    if (geoErr.code === 1) {
                        setError('GEO_DENIED');
                    } else if (geoErr.code === 3) {
                        setError('GEO_TIMEOUT');
                    } else {
                        setError('GEO_ERROR');
                    }
                },
                {
                    enableHighAccuracy: false,
                    timeout: 10000,
                    maximumAge: 300000
                }
            );
        },
        [loadWeather]
    );

    // Auto-load last viewed city on initial mount
    useEffect(() => {
        const lastCity = readStoredJson(LAST_CITY_KEY, null);
        if (lastCity && lastCity.latitude !== undefined && lastCity.longitude !== undefined) {
            loadWeather(lastCity);
        }
    }, [loadWeather]);

    return {
        currentCity,
        weatherData,
        loading,
        locating,
        error,
        recentLocations,
        removeFromHistory,
        searchCity,
        loadWeather,
        refreshWeather,
        locateUser
    };
}
