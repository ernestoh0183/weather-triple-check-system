/**
 * useWeather.js
 * ============================================================
 * EN: Custom React hook that centralizes all weather-related state
 *     and user interaction logic for the Triple-Check™ application.
 *
 *     Responsibilities:
 *     - Maintains the currently displayed city and its weather data.
 *     - Manages async loading and error states for all API calls.
 *     - Persists up to 5 recent locations in localStorage for quick access.
 *     - Exposes clean action functions (searchCity, loadWeather, removeFromHistory)
 *       to the UI layer with minimal coupling.
 *
 * ES: Hook personalizado de React que centraliza todo el estado relacionado
 *     con el clima y la lógica de interacción del usuario para la aplicación Triple-Check™.
 *
 *     Responsabilidades:
 *     - Mantiene la ciudad actualmente mostrada y sus datos climáticos.
 *     - Gestiona los estados de carga asíncrona y errores para todas las llamadas a la API.
 *     - Persiste hasta 5 ubicaciones recientes en localStorage para acceso rápido.
 *     - Expone funciones de acción limpias (searchCity, loadWeather, removeFromHistory)
 *       a la capa de UI con el mínimo acoplamiento posible.
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 */

import { useState, useEffect } from 'react';
import { getWeather, searchCity as apiSearchCity } from '../services/weatherApi';

export function useWeather() {

    // --------------------------------------------------------
    // EN: Top-level state declarations
    // ES: Declaraciones de estado de nivel superior
    // --------------------------------------------------------
    const [currentCity, setCurrentCity] = useState(null);       // EN: The active city object / ES: El objeto de ciudad activa
    const [weatherData, setWeatherData] = useState(null);       // EN: Full weather payload from Open-Meteo / ES: Datos climáticos completos de Open-Meteo
    const [loading, setLoading] = useState(false);              // EN: True while an API call is in flight / ES: True mientras hay una llamada a la API en curso
    const [error, setError] = useState(null);                   // EN: Holds error message string if a fetch fails / ES: Contiene la cadena de error si falla una solicitud
    const [recentLocations, setRecentLocations] = useState([]); // EN: Array of up to 5 recently viewed cities / ES: Arreglo de hasta 5 ciudades vistas recientemente

    // --------------------------------------------------------
    // EN: On mount, restore search history from localStorage.
    //     The empty dependency array ensures this runs only once.
    // ES: Al montar, restaura el historial de búsqueda desde localStorage.
    //     El arreglo de dependencias vacío garantiza que se ejecute solo una vez.
    // --------------------------------------------------------
    useEffect(() => {
        const history = localStorage.getItem('weather_history');
        if (history) {
            try {
                setRecentLocations(JSON.parse(history));
            } catch {
                // EN: Corrupt history data — clear it to avoid future issues.
                // ES: Datos de historial corruptos — limpiarlos para evitar problemas futuros.
                localStorage.removeItem('weather_history');
            }
        }
    }, []);

    /**
     * EN: Adds a city to the top of the recent locations list.
     *     Deduplicates by city ID and trims the list to a maximum of 5 entries.
     *
     * ES: Agrega una ciudad al inicio de la lista de ubicaciones recientes.
     *     Elimina duplicados por ID de ciudad y recorta la lista a un máximo de 5 entradas.
     *
     * @param {Object} city - EN: City object from the geocoding API.
     *                        ES: Objeto de ciudad de la API de geocodificación.
     */
    const addToHistory = (city) => {
        const newHistory = [city, ...recentLocations.filter(c => c.id !== city.id)].slice(0, 5);
        setRecentLocations(newHistory);
        localStorage.setItem('weather_history', JSON.stringify(newHistory));
    };

    /**
     * EN: Removes a specific city from the recent locations list by its unique ID.
     *     Updates both the React state and the localStorage copy simultaneously.
     *
     * ES: Elimina una ciudad específica de la lista de ubicaciones recientes por su ID único.
     *     Actualiza simultáneamente el estado de React y la copia en localStorage.
     *
     * @param {number|string} id - EN: Unique identifier of the city to remove.
     *                             ES: Identificador único de la ciudad a eliminar.
     */
    const removeFromHistory = (id) => {
        const newHistory = recentLocations.filter(c => c.id !== id);
        setRecentLocations(newHistory);
        localStorage.setItem('weather_history', JSON.stringify(newHistory));
    };

    /**
     * EN: Proxies the API search function, catching any network errors gracefully
     *     so the Search Bar UI never crashes even if the geocoding service is down.
     *
     * ES: Hace de proxy a la función de búsqueda de la API, capturando errores de red
     *     de forma elegante para que la UI de la barra de búsqueda no falle aunque
     *     el servicio de geocodificación no esté disponible.
     *
     * @param {string} query - EN: The search string entered by the user.
     *                         ES: La cadena de búsqueda ingresada por el usuario.
     * @returns {Promise<Array>} EN: Array of city results, or empty array on error.
     *                           ES: Arreglo de ciudades resultantes, o arreglo vacío en caso de error.
     */
    const searchCity = async (query) => {
        try {
            return await apiSearchCity(query);
        } catch (e) {
            console.error('[useWeather] City search failed:', e);
            return [];
        }
    };

    /**
     * EN: Main action to load weather for a selected city.
     *     Sets loading true, fetches data, updates all relevant states,
     *     and adds the city to the history on success.
     *     On failure, populates the error state with a user-readable message.
     *
     * ES: Acción principal para cargar el clima de una ciudad seleccionada.
     *     Establece loading en true, obtiene los datos, actualiza todos los estados relevantes
     *     y agrega la ciudad al historial en caso de éxito.
     *     En caso de fallo, rellena el estado de error con un mensaje legible por el usuario.
     *
     * @param {Object} city - EN: City object containing latitude and longitude.
     *                        ES: Objeto de ciudad que contiene latitud y longitud.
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
            // EN: Surface the error message to the user. Fall back to a generic string.
            // ES: Muestra el mensaje de error al usuario. Usa una cadena genérica como fallback.
            setError(err.message || 'Failed to load weather data / No se pudieron cargar los datos del clima');
        } finally {
            // EN: Always reset loading, even if the fetch fails.
            // ES: Siempre reinicia el estado de carga, incluso si la solicitud falla.
            setLoading(false);
        }
    };

    // --------------------------------------------------------
    // EN: Public hook interface — expose only what the UI needs.
    // ES: Interfaz pública del hook — exponer solo lo que la UI necesita.
    // --------------------------------------------------------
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
