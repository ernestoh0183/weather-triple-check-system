/**
 * weatherCodes.js — Complete WMO Weather Code Mapper (Day/Night & 4 Languages)
 * ============================================================
 * Covers all 28 Open-Meteo WMO weather interpretation codes with day/night
 * icon differentiation, localized descriptions (EN, ES, FR, DE), and
 * scientifically calibrated severe weather alerts.
 */

export const WMO_CODES = {
    0: {
        dayIcon: '☀️',
        nightIcon: '🌙',
        labels: { EN: 'Clear Sky', ES: 'Cielo despejado', FR: 'Ciel dégagé', DE: 'Klarer Himmel' }
    },
    1: {
        dayIcon: '🌤️',
        nightIcon: '🌙',
        labels: { EN: 'Mainly Clear', ES: 'Mayormente despejado', FR: 'Plutôt dégagé', DE: 'Überwiegend klar' }
    },
    2: {
        dayIcon: '⛅',
        nightIcon: '☁️',
        labels: { EN: 'Partly Cloudy', ES: 'Parcialmente nublado', FR: 'Partiellement nuageux', DE: 'Teilweise bewölkt' }
    },
    3: {
        dayIcon: '☁️',
        nightIcon: '☁️',
        labels: { EN: 'Overcast', ES: 'Nublado', FR: 'Couvert', DE: 'Bedeckt' }
    },
    45: {
        dayIcon: '🌫️',
        nightIcon: '🌫️',
        labels: { EN: 'Fog', ES: 'Niebla', FR: 'Brouillard', DE: 'Nebel' }
    },
    48: {
        dayIcon: '🌫️',
        nightIcon: '🌫️',
        labels: { EN: 'Depositing Rime Fog', ES: 'Niebla con escarcha', FR: 'Brouillard givrant', DE: 'Reifnebel' }
    },
    51: {
        dayIcon: '🌦️',
        nightIcon: '🌧️',
        labels: { EN: 'Light Drizzle', ES: 'Llovizna ligera', FR: 'Bruine légère', DE: 'Leichter Nieselregen' }
    },
    53: {
        dayIcon: '🌦️',
        nightIcon: '🌧️',
        labels: { EN: 'Moderate Drizzle', ES: 'Llovizna moderada', FR: 'Bruine modérée', DE: 'Mäßiger Nieselregen' }
    },
    55: {
        dayIcon: '🌧️',
        nightIcon: '🌧️',
        labels: { EN: 'Dense Drizzle', ES: 'Llovizna intensa', FR: 'Bruine dense', DE: 'Starker Nieselregen' }
    },
    56: {
        dayIcon: '🌧️',
        nightIcon: '🌧️',
        labels: { EN: 'Light Freezing Drizzle', ES: 'Llovizna helada ligera', FR: 'Bruine verglaçante légère', DE: 'Leichter gefrierender Nieselregen' }
    },
    57: {
        dayIcon: '🌧️',
        nightIcon: '🌧️',
        labels: { EN: 'Dense Freezing Drizzle', ES: 'Llovizna helada intensa', FR: 'Bruine verglaçante dense', DE: 'Starker gefrierender Nieselregen' }
    },
    61: {
        dayIcon: '🌧️',
        nightIcon: '🌧️',
        labels: { EN: 'Slight Rain', ES: 'Lluvia ligera', FR: 'Pluie légère', DE: 'Leichter Regen' }
    },
    63: {
        dayIcon: '🌧️',
        nightIcon: '🌧️',
        labels: { EN: 'Moderate Rain', ES: 'Lluvia moderada', FR: 'Pluie modérée', DE: 'Mäßiger Regen' }
    },
    65: {
        dayIcon: '🌧️',
        nightIcon: '🌧️',
        labels: { EN: 'Heavy Rain', ES: 'Lluvia fuerte', FR: 'Pluie forte', DE: 'Starker Regen' }
    },
    66: {
        dayIcon: '🌨️',
        nightIcon: '🌨️',
        labels: { EN: 'Light Freezing Rain', ES: 'Lluvia helada ligera', FR: 'Pluie verglaçante légère', DE: 'Leichter gefrierender Regen' }
    },
    67: {
        dayIcon: '🌨️',
        nightIcon: '🌨️',
        labels: { EN: 'Heavy Freezing Rain', ES: 'Lluvia helada intensa', FR: 'Pluie verglaçante forte', DE: 'Starker gefrierender Regen' }
    },
    71: {
        dayIcon: '🌨️',
        nightIcon: '🌨️',
        labels: { EN: 'Slight Snowfall', ES: 'Nevada ligera', FR: 'Chute de neige légère', DE: 'Leichter Schneefall' }
    },
    73: {
        dayIcon: '❄️',
        nightIcon: '❄️',
        labels: { EN: 'Moderate Snowfall', ES: 'Nevada moderada', FR: 'Chute de neige modérée', DE: 'Mäßiger Schneefall' }
    },
    75: {
        dayIcon: '❄️',
        nightIcon: '❄️',
        labels: { EN: 'Heavy Snowfall', ES: 'Nevada intensa', FR: 'Chute de neige forte', DE: 'Starker Schneefall' }
    },
    77: {
        dayIcon: '🌨️',
        nightIcon: '🌨️',
        labels: { EN: 'Snow Grains', ES: 'Granos de nieve', FR: 'Neige en grains', DE: 'Schneegriesel' }
    },
    80: {
        dayIcon: '🌦️',
        nightIcon: '🌧️',
        labels: { EN: 'Slight Rain Showers', ES: 'Chubascos ligeros', FR: 'Averses légères', DE: 'Leichte Regenschauer' }
    },
    81: {
        dayIcon: '🌧️',
        nightIcon: '🌧️',
        labels: { EN: 'Moderate Rain Showers', ES: 'Chubascos moderados', FR: 'Averses modérées', DE: 'Mäßige Regenschauer' }
    },
    82: {
        dayIcon: '⛈️',
        nightIcon: '⛈️',
        labels: { EN: 'Violent Rain Showers', ES: 'Chubascos violentos', FR: 'Averses violentes', DE: 'Heftige Regenschauer' }
    },
    85: {
        dayIcon: '🌨️',
        nightIcon: '🌨️',
        labels: { EN: 'Slight Snow Showers', ES: 'Chubascos de nieve ligeros', FR: 'Averses de neige légères', DE: 'Leichte Schneeschauer' }
    },
    86: {
        dayIcon: '❄️',
        nightIcon: '❄️',
        labels: { EN: 'Heavy Snow Showers', ES: 'Chubascos de nieve intensos', FR: 'Averses de neige fortes', DE: 'Starke Schneeschauer' }
    },
    95: {
        dayIcon: '⛈️',
        nightIcon: '⛈️',
        labels: { EN: 'Thunderstorm', ES: 'Tormenta eléctrica', FR: 'Orage', DE: 'Gewitter' }
    },
    96: {
        dayIcon: '⛈️',
        nightIcon: '⛈️',
        labels: { EN: 'Thunderstorm w/ Slight Hail', ES: 'Tormenta con granizo ligero', FR: 'Orage avec grêle légère', DE: 'Gewitter mit leichtem Hagel' }
    },
    99: {
        dayIcon: '⛈️',
        nightIcon: '⛈️',
        labels: { EN: 'Thunderstorm w/ Heavy Hail', ES: 'Tormenta con granizo fuerte', FR: 'Orage avec forte grêle', DE: 'Gewitter mit starkem Hagel' }
    }
};

const UNKNOWN_LABELS = {
    EN: 'Unknown',
    ES: 'Desconocido',
    FR: 'Inconnu',
    DE: 'Unbekannt'
};

/**
 * Returns localized label and day/night-aware icon for a WMO weather code.
 */
export const getWeatherStatus = (code, isDay = 1, lang = 'EN') => {
    const entry = WMO_CODES[code];
    if (!entry) {
        return {
            label: UNKNOWN_LABELS[lang] || UNKNOWN_LABELS.EN,
            icon: '🌡️'
        };
    }
    return {
        label: entry.labels[lang] || entry.labels.EN,
        icon: isDay === 0 ? entry.nightIcon : entry.dayIcon
    };
};

/**
 * Evaluates current meteorological variables and returns a calibrated alert key
 * only when genuinely hazardous weather is present.
 *
 * @returns {{ key: string, severity: 'high' | 'moderate' } | null}
 */
export const getWeatherAlert = (current) => {
    if (!current) return null;
    const code = current.weather_code;
    const gusts = current.wind_gusts_10m ?? current.wind_speed_10m ?? 0;
    const temp = current.temperature_2m;

    if ([95, 96, 99].includes(code)) {
        return { key: 'alert_thunderstorm', severity: 'high' };
    }
    if ([56, 57, 66, 67].includes(code)) {
        return { key: 'alert_freezing_rain', severity: 'high' };
    }
    if ([75, 86].includes(code)) {
        return { key: 'alert_heavy_snow', severity: 'high' };
    }
    if ([65, 82].includes(code)) {
        return { key: 'alert_heavy_rain', severity: 'moderate' };
    }
    if (gusts >= 70) {
        return { key: 'alert_high_wind', severity: 'moderate' };
    }
    if (temp !== undefined && temp !== null && temp >= 40) {
        return { key: 'alert_extreme_heat', severity: 'high' };
    }
    if (temp !== undefined && temp !== null && temp <= -20) {
        return { key: 'alert_extreme_cold', severity: 'high' };
    }
    return null;
};
