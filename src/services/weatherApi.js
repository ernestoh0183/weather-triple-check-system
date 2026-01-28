import { differenceInMinutes } from 'date-fns';

const BASE_URL = 'https://api.open-meteo.com/v1';
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1';
const CACHE_PREFIX = 'weather_cache_';
const CACHE_DURATION_MINUTES = 15;

/**
 * Validates if the cached data is still valid (less than 15 mins old)
 * @param {string} timestamp - ISO string of cache time
 * @returns {boolean}
 */
const isCacheValid = (timestamp) => {
    if (!timestamp) return false;
    return differenceInMinutes(new Date(), new Date(timestamp)) < CACHE_DURATION_MINUTES;
};

/**
 * Generic fetch with caching wrapper
 * Store data in LocalStorage to prevent rate limiting
 * @param {string} key - Unique cache key
 * @param {Function} fetchFn - Async function to fetch data if cache invalid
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

/**
 * Search for a city by name
 * @param {string} query - City name to search
 * @returns {Promise<Array>} List of matching cities
 */
export const searchCity = async (query) => {
    if (!query || query.length < 2) return [];

    return fetchWithCache(`search_${query}`, async () => {
        const res = await fetch(`${GEO_URL}/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
        if (!res.ok) throw new Error('Geocoding API Error');
        const data = await res.json();
        return data.results || [];
    });
};

/**
 * Fetch comprehensive weather data
 * Includes current conditions, hourly forecast, and daily forecast
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<Object>} Weather data object
 */
export const getWeather = async (lat, lon) => {
    const key = `weather_${lat.toFixed(4)}_${lon.toFixed(4)}`;

    return fetchWithCache(key, async () => {
        // Construct params for a 7-day forecast including yesterday (past_days: 1)
        // This ensures the charts and grids have full context
        const params = new URLSearchParams({
            latitude: lat,
            longitude: lon,
            // Current Conditions: Temp, Humidity, Weather Code, Wind Speed, Feels Like
            current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,apparent_temperature',
            // Hourly: Extended fields for charts
            hourly: 'temperature_2m,weather_code,precipitation_probability',
            // Daily: Max/Min temps, Precip, Weather Code
            daily: 'temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max',
            forecast_days: 7,
            past_days: 1,
            timezone: 'auto'
        });

        const res = await fetch(`${BASE_URL}/forecast?${params.toString()}`);
        if (!res.ok) throw new Error('Weather API Error');
        return await res.json();
    });
};

// --- UTILITY CONVERTERS ---

export const toFahrenheit = (c) => (c * 9 / 5) + 32;
export const toKelvin = (c) => c + 273.15;
export const toMph = (kmh) => kmh * 0.621371;

/**
 * Safe formatting for temperature display
 */
export const formatTemp = (c) => {
    if (c === undefined || c === null) return 'N/A';
    return {
        c: `${Math.round(c)}°C`,
        f: `${Math.round(toFahrenheit(c))}°F`,
        k: `${Math.round(toKelvin(c))}K`
    };
};
