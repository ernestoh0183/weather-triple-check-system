/**
 * weatherApi.js — Resilient Open-Meteo & Geocoding Service Layer
 * ============================================================
 * - 15-minute localStorage cache with stale-cache offline fallback
 * - Manual forceRefresh support & fetch metadata (_meta)
 * - Smart geocoding: Open-Meteo (localized) + comma retry + Nominatim fallback
 * - Reverse geocoding for mobile GPS coordinates via BigDataCloud
 */

import { differenceInMinutes } from 'date-fns';

const BASE_URL = 'https://api.open-meteo.com/v1';
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1';
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const REVERSE_GEO_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

const CACHE_PREFIX = 'weather_cache_v2_';
const CACHE_DURATION_MINUTES = 15;

const isCacheValid = (timestamp) => {
    if (!timestamp) return false;
    return differenceInMinutes(new Date(), new Date(timestamp)) < CACHE_DURATION_MINUTES;
};

const readCacheEntry = (cacheKey) => {
    try {
        const raw = localStorage.getItem(cacheKey);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch {
        localStorage.removeItem(cacheKey);
        return null;
    }
};

const writeCacheEntry = (cacheKey, payload) => {
    try {
        localStorage.setItem(cacheKey, JSON.stringify(payload));
    } catch {
        // Ignore QuotaExceededError in private browsing
    }
};

/**
 * Fetches with cache + optional bypass + graceful stale offline fallback.
 */
const fetchWithCache = async (key, fetchFn, { forceRefresh = false } = {}) => {
    const cacheKey = `${CACHE_PREFIX}${key}`;
    const cached = readCacheEntry(cacheKey);

    if (!forceRefresh && cached && isCacheValid(cached.timestamp)) {
        return {
            ...cached.data,
            _meta: {
                fetchedAt: cached.timestamp,
                fromCache: true,
                isStaleOffline: false
            }
        };
    }

    try {
        const data = await fetchFn();
        const nowIso = new Date().toISOString();
        writeCacheEntry(cacheKey, { timestamp: nowIso, data });
        return {
            ...data,
            _meta: {
                fetchedAt: nowIso,
                fromCache: false,
                isStaleOffline: false
            }
        };
    } catch (error) {
        if (cached && cached.data) {
            return {
                ...cached.data,
                _meta: {
                    fetchedAt: cached.timestamp,
                    fromCache: true,
                    isStaleOffline: true
                }
            };
        }
        throw error;
    }
};

const normalizeOpenMeteoResult = (item) => ({
    id: item.id ?? `om_${Number(item.latitude).toFixed(3)}_${Number(item.longitude).toFixed(3)}`,
    name: item.name,
    admin1: item.admin1 || '',
    country: item.country || '',
    country_code: item.country_code || '',
    latitude: Number(item.latitude),
    longitude: Number(item.longitude),
    postcodes: item.postcodes || []
});

const normalizeNominatimResult = (item) => {
    const addr = item.address || {};
    const name =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.municipality ||
        addr.suburb ||
        addr.county ||
        (item.display_name ? item.display_name.split(',')[0].trim() : 'Location');
    const admin1 = addr.state || addr.region || addr.province || '';
    const country = addr.country || '';
    const country_code = (addr.country_code || '').toUpperCase();

    return {
        id: `osm_${item.place_id}`,
        name,
        admin1,
        country,
        country_code,
        latitude: Number(item.lat),
        longitude: Number(item.lon),
        postcodes: addr.postcode ? [addr.postcode] : []
    };
};

const queryOpenMeteoGeo = async (term, langCode) => {
    const url = `${GEO_URL}/search?name=${encodeURIComponent(term)}&count=8&language=${langCode}&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Geocoding API Error');
    const data = await res.json();
    return (data.results || []).map(normalizeOpenMeteoResult);
};

/**
 * Searches cities, postal codes, and addresses with comma-aware retry and
 * Nominatim fallback.
 */
export const searchCity = async (query, lang = 'EN') => {
    const clean = (query || '').trim();
    if (clean.length < 2) return [];

    const langCode = (lang || 'EN').toLowerCase();
    const cacheKey = `${CACHE_PREFIX}search_${langCode}_${clean.toLowerCase()}`;
    const cached = readCacheEntry(cacheKey);
    if (cached && isCacheValid(cached.timestamp)) {
        return cached.data;
    }

    let results = [];
    try {
        results = await queryOpenMeteoGeo(clean, langCode);

        // Comma fallback: e.g. "Madrid, España" or "Monterrey, NL"
        if (results.length === 0 && clean.includes(',')) {
            const [primaryPart, ...restParts] = clean.split(',').map((s) => s.trim()).filter(Boolean);
            if (primaryPart && primaryPart.length >= 2) {
                const candidates = await queryOpenMeteoGeo(primaryPart, langCode);
                const hint = restParts.join(' ').toLowerCase();
                const filtered = hint
                    ? candidates.filter((c) =>
                          `${c.admin1} ${c.country} ${c.country_code}`.toLowerCase().includes(hint)
                      )
                    : candidates;
                results = filtered.length > 0 ? filtered : candidates;
            }
        }
    } catch {
        results = [];
    }

    // Address / postal fallback via OpenStreetMap Nominatim
    if (results.length === 0) {
        try {
            const nomUrl = `${NOMINATIM_URL}?q=${encodeURIComponent(clean)}&format=json&addressdetails=1&limit=5&accept-language=${langCode}`;
            const res = await fetch(nomUrl);
            if (res.ok) {
                const raw = await res.json();
                results = (raw || []).map(normalizeNominatimResult);
            }
        } catch {
            // Leave empty if both providers fail
        }
    }

    // Deduplicate near-identical coordinates/names
    const seen = new Set();
    const unique = results.filter((item) => {
        const sig = `${item.name.toLowerCase()}_${item.latitude.toFixed(2)}_${item.longitude.toFixed(2)}`;
        if (seen.has(sig)) return false;
        seen.add(sig);
        return true;
    }).slice(0, 6);

    writeCacheEntry(cacheKey, { timestamp: new Date().toISOString(), data: unique });
    return unique;
};

/**
 * Resolves GPS coordinates into a human-readable city object using BigDataCloud
 * with a clean coordinate fallback so the UI never displays blank headers.
 */
export const reverseGeocode = async (lat, lon, lang = 'EN') => {
    const id = `gps_${Number(lat).toFixed(3)}_${Number(lon).toFixed(3)}`;
    const langCode = (lang || 'EN').toLowerCase();

    try {
        const url = `${REVERSE_GEO_URL}?latitude=${lat}&longitude=${lon}&localityLanguage=${langCode}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Reverse geocode error');
        const data = await res.json();

        const name =
            data.city ||
            data.locality ||
            data.principalSubdivision ||
            `${Number(lat).toFixed(2)}, ${Number(lon).toFixed(2)}`;

        return {
            id,
            name,
            admin1: data.principalSubdivision && data.principalSubdivision !== name ? data.principalSubdivision : '',
            country: data.countryName || '',
            country_code: data.countryCode || '',
            latitude: Number(lat),
            longitude: Number(lon),
            isGps: true
        };
    } catch {
        return {
            id,
            name: `${Number(lat).toFixed(2)}°, ${Number(lon).toFixed(2)}°`,
            admin1: '',
            country: 'GPS',
            country_code: '',
            latitude: Number(lat),
            longitude: Number(lon),
            isGps: true
        };
    }
};

/**
 * Fetches rich current, hourly, and 7-day forecast data from Open-Meteo.
 */
export const getWeather = async (lat, lon, options = {}) => {
    const key = `weather_${Number(lat).toFixed(4)}_${Number(lon).toFixed(4)}`;

    return fetchWithCache(
        key,
        async () => {
            const params = new URLSearchParams({
                latitude: lat,
                longitude: lon,
                current:
                    'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
                hourly:
                    'temperature_2m,apparent_temperature,precipitation_probability,weather_code,is_day,uv_index',
                daily:
                    'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max',
                forecast_days: 7,
                past_days: 1,
                timezone: 'auto'
            });

            const res = await fetch(`${BASE_URL}/forecast?${params.toString()}`);
            if (!res.ok) throw new Error('Weather API Error');
            return await res.json();
        },
        options
    );
};
