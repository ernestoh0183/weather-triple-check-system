/**
 * WeatherHero.jsx — Triple-Check™ Primary Atmospheric Telemetry Card
 */

import { Wind, Droplets, Sun, Gauge, Sunrise, Thermometer, AlertTriangle, WifiOff, Clock } from 'lucide-react';
import { formatTripleTemp, getWindDirectionLabel, getUvRiskInfo, toMph } from '../utils/weatherMath';
import {
    formatCityDateTime,
    formatCityTime,
    formatShortClock,
    formatUtcOffset,
    getCurrentHourIndex,
    getTodayDailyIndex
} from '../utils/timeUtils';
import { getWeatherStatus, getWeatherAlert } from '../utils/weatherCodes';
import { formatCountryName } from '../utils/i18n';

export function WeatherHero({ weatherData, city, lang, t }) {
    const current = weatherData?.current;
    const daily = weatherData?.daily;
    const hourly = weatherData?.hourly;

    if (!current || !city) return null;

    const todayIdx = getTodayDailyIndex(daily?.time, current.time);
    const currHourIdx = getCurrentHourIndex(hourly?.time, current.time);

    const currentTriple = formatTripleTemp(current.temperature_2m);
    const feelsTriple = formatTripleTemp(current.apparent_temperature);
    const highTriple = formatTripleTemp(daily?.temperature_2m_max?.[todayIdx]);
    const lowTriple = formatTripleTemp(daily?.temperature_2m_min?.[todayIdx]);

    const status = getWeatherStatus(current.weather_code, current.is_day, lang);
    const alertInfo = getWeatherAlert(current);

    const windKmh = Math.round(current.wind_speed_10m ?? 0);
    const windMph = Math.round(toMph(current.wind_speed_10m ?? 0));
    const gustsKmh = current.wind_gusts_10m !== undefined ? Math.round(current.wind_gusts_10m) : null;
    const windDir = getWindDirectionLabel(current.wind_direction_10m, lang);

    const uvRaw = hourly?.uv_index?.[currHourIdx] ?? daily?.uv_index_max?.[todayIdx];
    const uvInfo = getUvRiskInfo(uvRaw);

    const pressureHpa = current.surface_pressure !== undefined ? Math.round(current.surface_pressure) : '--';
    const sunriseStr = formatCityTime(daily?.sunrise?.[todayIdx], lang);
    const sunsetStr = formatCityTime(daily?.sunset?.[todayIdx], lang);

    const localizedCountry = formatCountryName(city.country_code, city.country, lang);
    const showAdmin =
        city.admin1 &&
        city.admin1.toLowerCase() !== city.name.toLowerCase() &&
        !(city.country_code === 'JP' && city.admin1.toLowerCase() === 'tokyo');
    const locationSubtitle = [showAdmin ? city.admin1 : '', localizedCountry].filter(Boolean).join(', ');
    const cityClock = formatCityDateTime(current.time, lang);
    const utcLabel = formatUtcOffset(weatherData.utc_offset_seconds);
    const updatedClock = formatShortClock(weatherData._meta?.fetchedAt, lang);

    return (
        <section aria-label={t.current} className="glass-card overflow-hidden animate-fade-in">
            {alertInfo && (
                <div
                    role="alert"
                    className={`px-4 py-2.5 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold border-b ${
                        alertInfo.severity === 'high'
                            ? 'bg-rose-950/75 border-rose-400/40 text-rose-100'
                            : 'bg-amber-950/70 border-amber-400/40 text-amber-100'
                    }`}
                >
                    <AlertTriangle size={16} className="shrink-0" aria-hidden="true" />
                    <span>{t[alertInfo.key]}</span>
                </div>
            )}

            {weatherData._meta?.isStaleOffline && (
                <div className="px-4 py-2 bg-amber-500/15 border-b border-amber-400/30 flex items-center justify-center gap-2 text-xs text-amber-200">
                    <WifiOff size={14} className="shrink-0" aria-hidden="true" />
                    <span>{t.offline_notice}</span>
                </div>
            )}

            <div className="p-4 sm:p-6 md:p-8 flex flex-col gap-5 sm:gap-6">
                {/* City Header + Current Condition */}
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight break-words">
                            {city.name}
                        </h1>
                        {locationSubtitle && (
                            <p className="text-sky-300 uppercase tracking-wider text-xs sm:text-sm font-semibold mt-1">
                                {locationSubtitle}
                            </p>
                        )}
                        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-200 font-mono-tech">
                            <span>
                                {cityClock}
                                {utcLabel ? ` (${utcLabel})` : ''}
                            </span>
                            {updatedClock && (
                                <span className="inline-flex items-center gap-1 text-slate-300/90 text-xs">
                                    <Clock size={12} aria-hidden="true" />
                                    {t.updated_at} {updatedClock}
                                    {weatherData._meta?.isStaleOffline && (
                                        <span className="ml-1 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 text-[11px]">
                                            {t.offline_badge}
                                        </span>
                                    )}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="glass-subcard px-3 py-2 sm:px-4 sm:py-3 flex flex-col items-center text-center shrink-0">
                        <span className="text-3xl sm:text-4xl leading-none" role="img" aria-label={status.label}>
                            {status.icon}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-slate-100 mt-1.5 max-w-[110px] sm:max-w-[150px] leading-tight">
                            {status.label}
                        </span>
                    </div>
                </div>

                {/* TRIPLE-CHECK™ 3-UNIT MATRIX (Always 3 columns on mobile & desktop) */}
                {currentTriple && (
                    <div className="grid grid-cols-3 gap-2 sm:gap-4">
                        {/* Celsius */}
                        <div className="glass-subcard p-3 sm:p-5 flex flex-col items-center text-center border-sky-400/25">
                            <span className="text-[11px] sm:text-xs font-bold tracking-widest uppercase text-sky-300">
                                {t.celsius}
                            </span>
                            <span className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-sky-300 tabular-nums tracking-tight my-1.5">
                                {currentTriple.short.c}
                            </span>
                            {highTriple && lowTriple && (
                                <div className="flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-mono-tech font-bold">
                                    <span className="text-rose-300">
                                        {t.high_short}:{highTriple.short.c}
                                    </span>
                                    <span className="text-sky-300">
                                        {t.low_short}:{lowTriple.short.c}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Fahrenheit */}
                        <div className="glass-subcard p-3 sm:p-5 flex flex-col items-center text-center border-white/20">
                            <span className="text-[11px] sm:text-xs font-bold tracking-widest uppercase text-slate-100">
                                {t.fahrenheit}
                            </span>
                            <span className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white tabular-nums tracking-tight my-1.5">
                                {currentTriple.short.f}
                            </span>
                            {highTriple && lowTriple && (
                                <div className="flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-mono-tech font-bold">
                                    <span className="text-rose-300">
                                        {t.high_short}:{highTriple.short.f}
                                    </span>
                                    <span className="text-sky-300">
                                        {t.low_short}:{lowTriple.short.f}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Kelvin (Strictly NO ° symbol per SI standard) */}
                        <div className="glass-subcard p-3 sm:p-5 flex flex-col items-center text-center border-amber-400/25">
                            <span className="text-[11px] sm:text-xs font-bold tracking-widest uppercase text-amber-300">
                                {t.kelvin}
                            </span>
                            <div className="flex items-baseline justify-center gap-1 my-1.5">
                                <span className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-amber-300 tabular-nums tracking-tight">
                                    {currentTriple.short.k}
                                </span>
                                <span className="text-xs sm:text-base font-bold text-amber-300/90">K</span>
                            </div>
                            {highTriple && lowTriple && (
                                <div className="flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-mono-tech font-bold">
                                    <span className="text-rose-300">
                                        {t.high_short}:{highTriple.short.k}
                                    </span>
                                    <span className="text-sky-300">
                                        {t.low_short}:{lowTriple.short.k}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* 6-Metric Atmospheric Telemetry Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
                    {/* Feels Like */}
                    <div className="glass-subcard p-3 flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                            <Thermometer size={14} className="text-sky-300 shrink-0" aria-hidden="true" />
                            {t.feels_like}
                        </span>
                        {feelsTriple ? (
                            <span className="inline-flex flex-wrap items-center gap-1.5 mt-0.5 text-xs font-mono-tech font-bold leading-none">
                                <span className="px-1.5 py-1 rounded-md bg-white/5 text-sky-300 whitespace-nowrap">
                                    {feelsTriple.formatted.c}
                                </span>
                                <span className="px-1.5 py-1 rounded-md bg-white/5 text-white whitespace-nowrap">
                                    {feelsTriple.formatted.f}
                                </span>
                                <span className="px-1.5 py-1 rounded-md bg-white/5 text-amber-300 whitespace-nowrap">
                                    {feelsTriple.formatted.k}
                                </span>
                            </span>
                        ) : (
                            <span className="text-sm font-bold text-slate-300">--</span>
                        )}
                    </div>

                    {/* Wind */}
                    <div className="glass-subcard p-3 flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                            <Wind size={14} className="text-sky-300 shrink-0" aria-hidden="true" />
                            {t.wind} ({windDir})
                        </span>
                        <span className="text-xs sm:text-sm font-mono-tech font-bold text-white">
                            {windKmh} km/h · {windMph} mph
                        </span>
                        {gustsKmh !== null && gustsKmh > windKmh + 4 && (
                            <span className="text-[11px] text-slate-300 font-mono-tech">
                                {t.gusts}: {gustsKmh} km/h
                            </span>
                        )}
                    </div>

                    {/* Humidity */}
                    <div className="glass-subcard p-3 flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                            <Droplets size={14} className="text-sky-300 shrink-0" aria-hidden="true" />
                            {t.humidity}
                        </span>
                        <span className="text-base sm:text-lg font-mono-tech font-bold text-white">
                            {current.relative_humidity_2m ?? '--'}%
                        </span>
                    </div>

                    {/* UV Index */}
                    <div className="glass-subcard p-3 flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                            <Sun size={14} className="text-amber-300 shrink-0" aria-hidden="true" />
                            {t.uv_index}
                        </span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-base sm:text-lg font-mono-tech font-bold text-white">
                                {uvInfo.value}
                            </span>
                            <span className={`text-xs font-bold ${uvInfo.colorClass}`}>
                                {t[uvInfo.key]}
                            </span>
                        </div>
                    </div>

                    {/* Surface Pressure */}
                    <div className="glass-subcard p-3 flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                            <Gauge size={14} className="text-sky-300 shrink-0" aria-hidden="true" />
                            {t.pressure}
                        </span>
                        <span className="text-base sm:text-lg font-mono-tech font-bold text-white">
                            {pressureHpa} <span className="text-xs font-normal text-slate-300">hPa</span>
                        </span>
                    </div>

                    {/* Sunrise / Sunset */}
                    <div className="glass-subcard p-3 flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                            <Sunrise size={14} className="text-amber-300 shrink-0" aria-hidden="true" />
                            {t.solar_cycle}
                        </span>
                        <span className="text-xs font-mono-tech font-bold text-white leading-snug">
                            ☀️ {sunriseStr}
                            <br />
                            🌇 {sunsetStr}
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
