/**
 * weatherMath.js — Scientific Unit Conversion & Meteorological Helpers
 * ============================================================
 * Converts raw API Celsius and km/h floating-point values BEFORE rounding
 * to guarantee 100% numerical consistency across Hero, Chart, Weekly, and Favorites.
 * Adheres strictly to SI notation: Kelvin never carries a degree (°) symbol.
 */

export const toFahrenheit = (celsius) => (celsius * 9) / 5 + 32;

export const toKelvin = (celsius) => celsius + 273.15;

export const toMph = (kmh) => kmh * 0.621371;

/**
 * Converts a raw Celsius temperature into rounded integers and formatted strings
 * for Celsius (°C), Fahrenheit (°F), and Kelvin (K — strictly without °).
 *
 * @param {number|null|undefined} rawCelsius
 * @returns {{
 *   c: number, f: number, k: number,
 *   formatted: { c: string, f: string, k: string },
 *   short: { c: string, f: string, k: string }
 * } | null}
 */
export const formatTripleTemp = (rawCelsius) => {
    if (rawCelsius === undefined || rawCelsius === null || Number.isNaN(Number(rawCelsius))) {
        return null;
    }
    const baseC = Number(rawCelsius);
    const c = Math.round(baseC);
    const f = Math.round(toFahrenheit(baseC));
    const k = Math.round(toKelvin(baseC));

    return {
        c,
        f,
        k,
        formatted: {
            c: `${c}°C`,
            f: `${f}°F`,
            k: `${k} K`
        },
        short: {
            c: `${c}°`,
            f: `${f}°`,
            k: `${k}`
        }
    };
};

const COMPASS_LABELS = {
    EN: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
    ES: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
    FR: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
    DE: ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW']
};

/**
 * Maps wind direction in degrees (0-360) to a localized 8-point cardinal label.
 */
export const getWindDirectionLabel = (degrees, lang = 'EN') => {
    if (degrees === undefined || degrees === null || Number.isNaN(Number(degrees))) {
        return '--';
    }
    const normalized = ((Number(degrees) % 360) + 360) % 360;
    const index = Math.round(normalized / 45) % 8;
    const table = COMPASS_LABELS[lang] || COMPASS_LABELS.EN;
    return table[index];
};

/**
 * Classifies UV index according to WHO/WMO thresholds.
 */
export const getUvRiskInfo = (uvIndex) => {
    if (uvIndex === undefined || uvIndex === null || Number.isNaN(Number(uvIndex))) {
        return { key: 'uv_low', colorClass: 'text-emerald-300', value: '--' };
    }
    const val = Math.round(Number(uvIndex) * 10) / 10;
    if (val < 3) return { key: 'uv_low', colorClass: 'text-emerald-300', value: val };
    if (val < 6) return { key: 'uv_moderate', colorClass: 'text-amber-300', value: val };
    if (val < 8) return { key: 'uv_high', colorClass: 'text-orange-400', value: val };
    if (val < 11) return { key: 'uv_very_high', colorClass: 'text-rose-400', value: val };
    return { key: 'uv_extreme', colorClass: 'text-fuchsia-400', value: val };
};
