import { createContext, useContext, useState, useEffect } from 'react';
import { getWeather, searchCity } from '../services/weatherApi';
import { useGeoLocation } from '../hooks/useGeoLocation';

const WeatherContext = createContext();

export function WeatherProvider({ children }) {
    const [currentWeather, setCurrentWeather] = useState(null);
    const [loading, setLoading] = useState(false); // Global loading state for fetches
    const [error, setError] = useState(null);
    const [favorites, setFavorites] = useState(() => {
        const saved = localStorage.getItem('weather_favorites');
        return saved ? JSON.parse(saved) : [];
    });
    const [selectedCity, setSelectedCity] = useState(null); // { name, lat, lon, country }

    // Initial Geo Location
    const { location: geoLoc, loading: geoLoading, error: geoError } = useGeoLocation();

    // Load initial weather based on geolocation if no city selected
    useEffect(() => {
        if (geoLoc && !selectedCity) {
            fetchWeather(geoLoc.lat, geoLoc.lon, 'Your Location');
        }
    }, [geoLoc]);

    const fetchWeather = async (lat, lon, cityName) => {
        setLoading(true);
        setError(null);
        try {
            const data = await getWeather(lat, lon);
            setCurrentWeather({ ...data, cityName });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const addFavorite = (city) => {
        // Avoid duplicates
        if (favorites.some(f => f.id === city.id)) return;
        const newFavs = [...favorites, city];
        setFavorites(newFavs);
        localStorage.setItem('weather_favorites', JSON.stringify(newFavs));
    };

    const removeFavorite = (cityId) => {
        const newFavs = favorites.filter(f => f.id !== cityId);
        setFavorites(newFavs);
        localStorage.setItem('weather_favorites', JSON.stringify(newFavs));
    };

    const loadCity = (city) => {
        setSelectedCity(city);
        fetchWeather(city.latitude, city.longitude, city.name);
    };

    return (
        <WeatherContext.Provider value={{
            currentWeather,
            loading: loading || (geoLoading && !selectedCity),
            error: error || geoError,
            favorites,
            addFavorite,
            removeFavorite,
            fetchWeather,
            loadCity,
            searchCity, // Exposed for the search component
            selectedCity
        }}>
            {children}
        </WeatherContext.Provider>
    );
}

export function useWeather() {
    return useContext(WeatherContext);
}
