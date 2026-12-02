/**
 * timeUtils.js — Timezone-Immune City Date & Time Utilities
 * ============================================================
 * Open-Meteo returns naive ISO strings already shifted to the queried city's
 * local timezone when `timezone: 'auto'` is used (e.g. "2026-12-02T08:30").
 * Parsing them with `new Date(iso)` or comparing against browser `new Date()`
 * breaks for remote cities. All city timestamps here are converted to UTC
 * wall-clock components and formatted with `timeZone: 'UTC'`.
 */

export const LOCALE_MAP = {
    EN: 'en-US',
    ES: 'es-ES',
    FR: 'fr-FR',
    DE: 'de-DE'
};

const ISO_REGEX = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/;

/**
 * Parses a city-local ISO string into a UTC Date representing that exact wall-clock time.
 * @param {string} isoStr
 * @returns {Date | null}
 */
export const parseCityIso = (isoStr) => {
    if (!isoStr || typeof isoStr !== 'string') return null;
    const match = isoStr.match(ISO_REGEX);
    if (!match) return null;
    const [, year, month, day, hour = '0', minute = '0'] = match;
    return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute)));
};

/**
 * Formats a city's current ISO datetime (weekday + time) immune to browser timezone.
 */
export const formatCityDateTime = (isoStr, lang = 'EN') => {
    const date = parseCityIso(isoStr);
    if (!date) return '--';
    const locale = LOCALE_MAP[lang] || LOCALE_MAP.EN;
    return new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'UTC'
    }).format(date);
};

/**
 * Formats a city's ISO time (e.g. sunrise/sunset or chart hour) immune to browser timezone.
 */
export const formatCityTime = (isoStr, lang = 'EN') => {
    const date = parseCityIso(isoStr);
    if (!date) return '--';
    const locale = LOCALE_MAP[lang] || LOCALE_MAP.EN;
    return new Intl.DateTimeFormat(locale, {
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'UTC'
    }).format(date);
};

/**
 * Formats a chart X-axis hour label cleanly (e.g. "08:00" or "8 AM" / "08:00").
 */
export const formatChartHourLabel = (isoStr) => {
    if (!isoStr || typeof isoStr !== 'string') return '';
    const match = isoStr.match(/T(\d{2}):(\d{2})/);
    if (!match) return isoStr;
    return `${match[1]}:${match[2]}`;
};

/**
 * Formats a daily date string ("YYYY-MM-DD") into localized weekday and short date.
 */
export const formatCityDay = (dateStr, lang = 'EN') => {
    const date = parseCityIso(dateStr);
    if (!date) return { weekday: '--', shortDate: '--' };
    const locale = LOCALE_MAP[lang] || LOCALE_MAP.EN;
    const weekday = new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        timeZone: 'UTC'
    }).format(date);
    const shortDate = new Intl.DateTimeFormat(locale, {
        month: 'numeric',
        day: 'numeric',
        timeZone: 'UTC'
    }).format(date);
    return { weekday, shortDate };
};

/**
 * Finds the hourly array index matching the city's current hour (`current.time`).
 * Never uses the browser's local clock.
 */
export const getCurrentHourIndex = (hourlyTimes, currentIsoStr) => {
    if (!Array.isArray(hourlyTimes) || hourlyTimes.length === 0) return 0;
    if (currentIsoStr && typeof currentIsoStr === 'string' && currentIsoStr.length >= 13) {
        const hourPrefix = currentIsoStr.slice(0, 13); // "YYYY-MM-DDTHH"
        const idx = hourlyTimes.findIndex((t) => typeof t === 'string' && t.startsWith(hourPrefix));
        if (idx !== -1) return idx;
    }
    return Math.min(24, Math.max(0, hourlyTimes.length - 1));
};

/**
 * Finds the daily array index corresponding to "today" in the queried city,
 * avoiding hardcoded index assumptions when `past_days: 1` is active.
 */
export const getTodayDailyIndex = (dailyTimes, currentIsoStr) => {
    if (!Array.isArray(dailyTimes) || dailyTimes.length === 0) return 0;
    if (currentIsoStr && typeof currentIsoStr === 'string' && currentIsoStr.length >= 10) {
        const datePrefix = currentIsoStr.slice(0, 10); // "YYYY-MM-DD"
        const idx = dailyTimes.findIndex((d) => d === datePrefix);
        if (idx !== -1) return idx;
    }
    return dailyTimes.length > 1 ? 1 : 0;
};

/**
 * Formats UTC offset seconds (e.g. 32400 -> "UTC+9", 19800 -> "UTC+5:30").
 */
export const formatUtcOffset = (offsetSeconds) => {
    if (offsetSeconds === undefined || offsetSeconds === null || Number.isNaN(Number(offsetSeconds))) {
        return '';
    }
    const totalMinutes = Math.round(Number(offsetSeconds) / 60);
    const sign = totalMinutes >= 0 ? '+' : '-';
    const absMinutes = Math.abs(totalMinutes);
    const hours = Math.floor(absMinutes / 60);
    const minutes = absMinutes % 60;
    return minutes === 0
        ? `UTC${sign}${hours}`
        : `UTC${sign}${hours}:${String(minutes).padStart(2, '0')}`;
};

/**
 * Formats an absolute ISO timestamp (like cache `fetchedAt`) in the user's browser clock.
 */
export const formatShortClock = (isoInstant, lang = 'EN') => {
    if (!isoInstant) return '';
    const date = new Date(isoInstant);
    if (Number.isNaN(date.getTime())) return '';
    const locale = LOCALE_MAP[lang] || LOCALE_MAP.EN;
    return new Intl.DateTimeFormat(locale, {
        hour: 'numeric',
        minute: '2-digit'
    }).format(date);
};
