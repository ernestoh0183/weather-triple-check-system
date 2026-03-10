/**
 * weatherCodes.js — WMO Weather Interpretation Code Mapper
 * ============================================================
 * EN: Maps numeric WMO (World Meteorological Organization) weather codes
 *     returned by the Open-Meteo API to a human-readable label and
 *     a representative emoji icon for display in the UI.
 *
 *     Reference: https://open-meteo.com/en/docs#weathervariables
 *
 * ES: Mapea los códigos climáticos numéricos WMO (Organización Meteorológica Mundial)
 *     devueltos por la API de Open-Meteo a una etiqueta legible por humanos
 *     y un icono emoji representativo para mostrar en la interfaz.
 *
 *     Referencia: https://open-meteo.com/en/docs#weathervariables
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 */

/**
 * EN: Lookup table of WMO weather codes to { label, icon }.
 *     Keys are WMO integer codes; values are display objects.
 *
 * ES: Tabla de búsqueda de códigos WMO a { label, icon }.
 *     Las claves son enteros de código WMO; los valores son objetos de visualización.
 */
const WEATHER_CODES = {
    0:  { label: 'Clear Sky',                 icon: '☀️' },
    1:  { label: 'Mainly Clear',              icon: '🌤️' },
    2:  { label: 'Partly Cloudy',             icon: '⛅' },
    3:  { label: 'Overcast',                  icon: '☁️' },
    45: { label: 'Fog',                       icon: '🌫️' },
    48: { label: 'Depositing Rime Fog',       icon: '🌫️' },
    51: { label: 'Light Drizzle',             icon: '🌦️' },
    53: { label: 'Moderate Drizzle',          icon: '🌦️' },
    55: { label: 'Dense Drizzle',             icon: '🌧️' },
    61: { label: 'Slight Rain',               icon: '🌧️' },
    63: { label: 'Moderate Rain',             icon: '🌧️' },
    65: { label: 'Heavy Rain',                icon: '🌧️' },
    71: { label: 'Slight Snow Fall',          icon: '🌨️' },
    73: { label: 'Moderate Snow Fall',        icon: '❄️' },
    75: { label: 'Heavy Snow Fall',           icon: '❄️' },
    77: { label: 'Snow Grains',               icon: '🌨️' },
    80: { label: 'Slight Rain Showers',       icon: '🌦️' },
    81: { label: 'Moderate Rain Showers',     icon: '🌧️' },
    82: { label: 'Violent Rain Showers',      icon: '⛈️' },
    85: { label: 'Slight Snow Showers',       icon: '🌨️' },
    86: { label: 'Heavy Snow Showers',        icon: '❄️' },
    95: { label: 'Thunderstorm',              icon: '⛈️' },
    96: { label: 'Thunderstorm w/ Slight Hail', icon: '⛈️' },
    99: { label: 'Thunderstorm w/ Heavy Hail',  icon: '⛈️' },
};

/** EN: Fallback object used when an unknown WMO code is encountered. */
/** ES: Objeto de fallback usado cuando se encuentra un código WMO desconocido. */
const UNKNOWN_STATUS = { label: 'Unknown', icon: '🌡️' };

/**
 * EN: Returns the display object (label + icon) for a given WMO weather code.
 *     Gracefully falls back to a generic indicator for any unrecognized code.
 *
 * ES: Retorna el objeto de visualización (etiqueta + icono) para un código climático WMO dado.
 *     Regresa de forma elegante a un indicador genérico para cualquier código no reconocido.
 *
 * @param {number} code - EN: The WMO weather interpretation code.
 *                        ES: El código de interpretación climática WMO.
 * @returns {{ label: string, icon: string }} EN: Display object for the given code.
 *                                             ES: Objeto de visualización para el código dado.
 */
export const getWeatherStatus = (code) => {
    return WEATHER_CODES[code] ?? UNKNOWN_STATUS;
};
