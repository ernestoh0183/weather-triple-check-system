import { format, differenceInMinutes } from 'date-fns';

const BASE_URL = 'https://api.open-meteo.com/v1';
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1';
const CACHE_PREFIX = 'weather_cache_';
const CACHE_DURATION_MINUTES = 15;

/**
 * Validates if the cached data is still valid (less than 15 mins old)
 */
const isCacheValid = (timestamp) => {
    if (!timestamp) return false;
    return differenceInMinutes(new Date(), new Date(timestamp)) < CACHE_DURATION_MINUTES;
};

/**
 * Generic fetch with caching wrapper
 */
const fetchWithCache = async (key, fetchFn) => {
    const cacheKey = `${CACHE_PREFIX}${key}`;
    const cached = localStorage.getItem(cacheKey);

    if (cached) {
        try {
            const { timestamp, data } = JSON.parse(cached);
            if (isCacheValid(timestamp)) {
                console.log(`[Cache Hit] Serving ${key} from local storage`);
                return data;
            }
        } catch (e) {
            console.warn('Cache parsing failed', e);
            localStorage.removeItem(cacheKey);
        }
    }

    console.log(`[API Call] Fetching fresh data for ${key}`);
    const data = await fetchFn();

    try {
        localStorage.setItem(cacheKey, JSON.stringify({
            timestamp: new Date().toISOString(),
            data
        }));
    } catch (e) {
        console.warn('LocalStorage Quota Exceeded probably', e);
    }

    return data;
};

export const searchCity = async (query) => {
    if (!query || query.length < 2) return [];

    return fetchWithCache(`search_${query}`, async () => {
        const res = await fetch(`${GEO_URL}/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
        if (!res.ok) throw new Error('Geocoding API Error');
        const data = await res.json();
        return data.results || [];
    });
};

export const getWeather = async (lat, lon) => {
    const key = `weather_${lat.toFixed(4)}_${lon.toFixed(4)}`;

    return fetchWithCache(key, async () => {
        // Current weather, hourly forecast for 48h, and DAILY Max/Min
        const params = new URLSearchParams({
            latitude: lat,
            longitude: lon,
            current_weather: true,
            hourly: 'temperature_2m,relativehumidity_2m,weathercode',
            daily: 'temperature_2m_max,temperature_2m_min', // Added Daily Max/Min
            timezone: 'auto',
            forecast_days: 3
        });

        const res = await fetch(`${BASE_URL}/forecast?${params.toString()}`);
        if (!res.ok) throw new Error('Weather API Error');
        return await res.json();
    });
};

// Converters
export const toFahrenheit = (c) => (c * 9 / 5) + 32;
export const toKelvin = (c) => c + 273.15;
export const toMph = (kmh) => kmh * 0.621371;

export const formatTemp = (c) => {
    if (c === undefined || c === null) return 'N/A';
    return {
        c: `${Math.round(c)}°C`,
        f: `${Math.round(toFahrenheit(c))}°F`,
        k: `${Math.round(toKelvin(c))}K` // Kelvin typically doesn't use degree symbol
    };
};
