/**
 * weatherApi.js
 * ============================================================
 * EN: Weather data service layer for the Triple-Check™ system.
 *     Handles all external API communication with Open-Meteo,
 *     including geocoding searches and weather data fetching.
 *     Implements a client-side localStorage cache (15 minutes)
 *     to minimize redundant API requests.
 *
 * ES: Capa de servicio de datos del clima para el sistema Triple-Check™.
 *     Maneja toda la comunicación con la API externa de Open-Meteo,
 *     incluyendo búsquedas de geocodificación y consultas de datos del clima.
 *     Implementa caché en localStorage del navegador (15 minutos) para
 *     minimizar solicitudes redundantes a la API.
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 */

import { differenceInMinutes } from 'date-fns';

// --- API ENDPOINT CONSTANTS ---
// --- CONSTANTES DE ENDPOINTS DE LA API ---
const BASE_URL = 'https://api.open-meteo.com/v1';         // EN: Weather forecast endpoint / ES: Endpoint de pronóstico del clima
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1'; // EN: Geocoding/search endpoint / ES: Endpoint de geocodificación/búsqueda
const CACHE_PREFIX = 'weather_cache_';                     // EN: Key prefix for localStorage entries / ES: Prefijo de clave para entradas de localStorage
const CACHE_DURATION_MINUTES = 15;                         // EN: Cache TTL in minutes / ES: Tiempo de vida de la caché en minutos

/**
 * EN: Validates whether cached data is still fresh (less than 15 minutes old).
 * ES: Valida si los datos en caché aún son válidos (menos de 15 minutos de antigüedad).
 *
 * @param {string} timestamp - EN: ISO date string of when the cache was saved.
 *                             ES: Cadena de fecha ISO de cuando se guardó la caché.
 * @returns {boolean} EN: true if cache is valid, false otherwise.
 *                    ES: true si la caché es válida, false en caso contrario.
 */
const isCacheValid = (timestamp) => {
    if (!timestamp) return false;
    return differenceInMinutes(new Date(), new Date(timestamp)) < CACHE_DURATION_MINUTES;
};

/**
 * EN: Generic fetch wrapper that serves data from localStorage cache when available.
 *     Falls back to the provided async fetch function on cache miss or expiry.
 *     Silently ignores QuotaExceededError when trying to persist data.
 *
 * ES: Wrapper de fetch genérico que sirve datos desde el caché de localStorage cuando están disponibles.
 *     Recurre a la función de fetch asíncrona proporcionada si la caché no existe o expiró.
 *     Ignora silenciosamente el error QuotaExceededError al intentar persistir datos.
 *
 * @param {string}   key     - EN: Unique string key to identify the cache entry.
 *                             ES: Clave de cadena única para identificar la entrada del caché.
 * @param {Function} fetchFn - EN: Async function that performs the actual API request.
 *                             ES: Función asíncrona que realiza la solicitud real a la API.
 * @returns {Promise<any>} EN: The data, from cache or fresh API call.
 *                         ES: Los datos, del caché o de una llamada fresca a la API.
 */
const fetchWithCache = async (key, fetchFn) => {
    const cacheKey = `${CACHE_PREFIX}${key}`;
    const cached = localStorage.getItem(cacheKey);

    if (cached) {
        try {
            const { timestamp, data } = JSON.parse(cached);
            if (isCacheValid(timestamp)) {
                // EN: Cache hit — return stored data immediately.
                // ES: Caché válida — retorna los datos almacenados inmediatamente.
                return data;
            }
        } catch (e) {
            // EN: If cache is corrupt, remove it and fall through to a fresh fetch.
            // ES: Si la caché está corrupta, eliminarla y continuar con una nueva solicitud.
            console.warn('[Cache] Failed to parse cached data. Removing entry.', e);
            localStorage.removeItem(cacheKey);
        }
    }

    // EN: Cache miss or expired — fetch fresh data from the API.
    // ES: Caché ausente o expirada — obtiene datos frescos de la API.
    const data = await fetchFn();

    try {
        localStorage.setItem(cacheKey, JSON.stringify({
            timestamp: new Date().toISOString(),
            data
        }));
    } catch (e) {
        // EN: Gracefully handle storage quota issues (common on private/incognito mode).
        // ES: Maneja de forma elegante los errores de cuota de almacenamiento (común en modo privado/incógnito).
        console.warn('[Cache] localStorage quota exceeded. Data will not be cached.', e);
    }

    return data;
};

/**
 * EN: Searches for cities matching the given query string using the Open-Meteo Geocoding API.
 *     Results are cached to avoid redundant calls for the same query within 15 minutes.
 *
 * ES: Busca ciudades que coincidan con la cadena de consulta dada usando la API de Geocodificación de Open-Meteo.
 *     Los resultados se cachean para evitar llamadas redundantes para la misma consulta en 15 minutos.
 *
 * @param {string} query - EN: The user's search string (city name, address, zip code).
 *                         ES: La cadena de búsqueda del usuario (nombre de ciudad, dirección, código postal).
 * @returns {Promise<Array>} EN: Array of matching city objects from the geocoding API.
 *                           ES: Arreglo de objetos de ciudad coincidentes de la API de geocodificación.
 */
export const searchCity = async (query) => {
    // EN: Skip API call for very short queries to avoid noise.
    // ES: Omite la llamada a la API para consultas muy cortas para evitar resultados irrelevantes.
    if (!query || query.length < 2) return [];

    return fetchWithCache(`search_${query}`, async () => {
        const res = await fetch(`${GEO_URL}/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
        if (!res.ok) throw new Error('Geocoding API Error');
        const data = await res.json();
        return data.results || [];
    });
};

/**
 * EN: Fetches comprehensive weather data for a given geographic coordinate.
 *     Requests current conditions, hourly (for charts), and daily (for weekly grid).
 *     Includes 1 past day to ensure the time-window is always continuous,
 *     which means today corresponds to array index [1] in the daily data arrays.
 *
 * ES: Obtiene datos climáticos completos para una coordinada geográfica dada.
 *     Solicita las condiciones actuales, por hora (para gráficas) y diarias (para la cuadrícula semanal).
 *     Incluye 1 día pasado para garantizar que la ventana de tiempo siempre sea continua,
 *     lo que significa que "Hoy" corresponde al índice [1] en los arreglos de datos diarios.
 *
 * @param {number} lat - EN: Latitude of the location. / ES: Latitud de la ubicación.
 * @param {number} lon - EN: Longitude of the location. / ES: Longitud de la ubicación.
 * @returns {Promise<Object>} EN: Full weather data object from Open-Meteo.
 *                            ES: Objeto completo de datos climáticos de Open-Meteo.
 */
export const getWeather = async (lat, lon) => {
    // EN: Use rounded coordinates for the cache key to avoid per-decimal-place cache misses.
    // ES: Usa coordenadas redondeadas para la clave de caché para evitar fallos por decimales distintos.
    const key = `weather_${lat.toFixed(4)}_${lon.toFixed(4)}`;

    return fetchWithCache(key, async () => {
        const params = new URLSearchParams({
            latitude: lat,
            longitude: lon,
            // EN: Current Conditions: Temp, Humidity, Weather Code, Wind Speed, Feels Like
            // ES: Condiciones Actuales: Temp, Humedad, Código Climático, Velocidad del Viento, Sensación Térmica
            current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,apparent_temperature',
            // EN: Hourly data fields — used to power the ForecastChart component
            // ES: Campos de datos por hora — utilizados para alimentar el componente ForecastChart
            hourly: 'temperature_2m,weather_code,precipitation_probability',
            // EN: Daily data fields — used for WeatherHero High/Low and WeeklyForecast grid
            // ES: Campos de datos diarios — usados para el Max/Min del WeatherHero y la cuadrícula semanal
            daily: 'temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max',
            forecast_days: 7,
            past_days: 1,     // EN: Includes yesterday to maintain timeline continuity / ES: Incluye ayer para mantener la continuidad de la línea de tiempo
            timezone: 'auto'  // EN: Automatically detect location's timezone / ES: Detecta automáticamente la zona horaria de la ubicación
        });

        const res = await fetch(`${BASE_URL}/forecast?${params.toString()}`);
        if (!res.ok) throw new Error('Weather API Error');
        return await res.json();
    });
};


// ============================================================
// EN: UTILITY CONVERTERS — Temperature and speed conversion helpers.
// ES: CONVERTIDORES DE UTILIDAD — Auxiliares de conversión de temperatura y velocidad.
// ============================================================

/** EN: Converts Celsius to Fahrenheit. / ES: Convierte Celsius a Fahrenheit. */
export const toFahrenheit = (c) => (c * 9 / 5) + 32;

/** EN: Converts Celsius to Kelvin. / ES: Convierte Celsius a Kelvin. */
export const toKelvin = (c) => c + 273.15;

/** EN: Converts km/h to mph. / ES: Convierte km/h a mph. */
export const toMph = (kmh) => kmh * 0.621371;

/**
 * EN: Safely formats a Celsius temperature value into all three unit representations.
 *     Returns 'N/A' when the input is missing or invalid to prevent render crashes.
 *
 * ES: Formatea de forma segura un valor de temperatura en Celsius a las tres representaciones de unidades.
 *     Devuelve 'N/A' cuando la entrada no existe o es inválida para evitar errores de renderizado.
 *
 * @param {number|null|undefined} c - EN: Temperature in Celsius. / ES: Temperatura en Celsius.
 * @returns {{ c: string, f: string, k: string }} EN: Formatted temperature strings for each unit.
 *                                                 ES: Cadenas de temperatura formateadas para cada unidad.
 */
export const formatTemp = (c) => {
    if (c === undefined || c === null) return 'N/A';
    return {
        c: `${Math.round(c)}°C`,
        f: `${Math.round(toFahrenheit(c))}°F`,
        k: `${Math.round(toKelvin(c))}K`
    };
};
