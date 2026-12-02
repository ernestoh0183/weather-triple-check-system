/**
 * WeeklyForecast.jsx — 7-Day Triple-Check™ Forecast
 * ============================================================
 * - Mobile (<1024px): Full 7-row vertical list for effortless thumb scanning
 * - Desktop (>=1024px): 7-column precision card grid
 * - Synchronized raw-float conversions matching WeatherHero 100%
 */

import { getWeatherStatus } from '../utils/weatherCodes';
import { formatTripleTemp } from '../utils/weatherMath';
import { formatCityDay, getTodayDailyIndex } from '../utils/timeUtils';

export function WeeklyForecast({ daily, currentTime, lang, t }) {
    if (!daily?.time?.length) return null;

    const todayIdx = getTodayDailyIndex(daily.time, currentTime);
    const sliceEnd = Math.min(daily.time.length, todayIdx + 7);

    const days = daily.time.slice(todayIdx, sliceEnd).map((dateStr, idx) => {
        const i = todayIdx + idx;
        const { weekday, shortDate } = formatCityDay(dateStr, lang);
        const dayTitle = idx === 0 ? `${t.today} (${weekday})` : weekday;

        const high = formatTripleTemp(daily.temperature_2m_max?.[i]);
        const low = formatTripleTemp(daily.temperature_2m_min?.[i]);

        const rawCodes = daily.weather_code || daily.weathercode || [];
        const code = rawCodes[i];
        const status = getWeatherStatus(code, 1, lang);

        const precipProb = daily.precipitation_probability_max ? daily.precipitation_probability_max[i] ?? 0 : 0;

        let precipIcon = '💧';
        if ([71, 73, 75, 77, 85, 86].includes(code)) precipIcon = '❄️';
        if ([95, 96, 99].includes(code)) precipIcon = '⚡';

        return {
            dateStr,
            dayTitle,
            shortDate,
            isToday: idx === 0,
            high,
            low,
            status,
            precipProb,
            precipIcon
        };
    });

    return (
        <section aria-label={t.seven_day} className="w-full animate-fade-in">
            <h2 className="text-sky-300 text-xs sm:text-sm font-bold uppercase tracking-widest mb-3 px-1">
                {t.seven_day}
            </h2>

            {/* MOBILE & TABLET: Vertical 7-Row List */}
            <div className="flex flex-col gap-2.5 lg:hidden">
                {days.map((day) => (
                    <div
                        key={day.dateStr}
                        className={`glass-card px-3.5 py-3 flex items-center justify-between gap-3 ${
                            day.isToday ? 'border-sky-400/55 bg-sky-500/10' : ''
                        }`}
                    >
                        <div className="min-w-[84px]">
                            <p className="text-sm font-bold text-white capitalize leading-tight">{day.dayTitle}</p>
                            <p className="text-xs text-slate-300 font-mono-tech mt-0.5">{day.shortDate}</p>
                        </div>

                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <span className="text-2xl leading-none shrink-0" role="img" aria-label={day.status.label}>
                                {day.status.icon}
                            </span>
                            <div className="flex flex-col min-w-0">
                                <span className="text-xs font-medium text-slate-100 leading-snug">
                                    {day.status.label}
                                </span>
                                {day.precipProb > 0 && (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-mono-tech font-bold text-sky-300">
                                        <span aria-hidden="true">{day.precipIcon}</span>
                                        {day.precipProb}%
                                    </span>
                                )}
                            </div>
                        </div>

                        {day.high && day.low && (
                            <div className="flex flex-col items-end font-mono-tech text-xs font-bold leading-snug shrink-0">
                                <span className="text-sky-300">
                                    {day.high.short.c} <span className="text-slate-400">/</span> {day.low.short.c}
                                </span>
                                <span className="text-white">
                                    {day.high.short.f} <span className="text-slate-400">/</span> {day.low.short.f}
                                </span>
                                <span className="text-amber-300">
                                    {day.high.short.k} <span className="text-slate-400">/</span> {day.low.short.k} K
                                </span>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* DESKTOP: 7-Column Grid */}
            <div className="hidden lg:grid lg:grid-cols-7 gap-3">
                {days.map((day) => (
                    <div
                        key={day.dateStr}
                        className={`glass-card p-3.5 flex flex-col items-center text-center gap-2 transition-transform hover:-translate-y-0.5 ${
                            day.isToday ? 'border-sky-400/60 bg-sky-500/10' : ''
                        }`}
                    >
                        <div>
                            <p className="text-white font-bold text-xs uppercase tracking-wide capitalize">
                                {day.dayTitle}
                            </p>
                            <p className="text-slate-300 text-xs font-mono-tech mt-0.5">{day.shortDate}</p>
                        </div>

                        <div className="flex flex-col items-center gap-1 my-1">
                            <span
                                className="text-3xl leading-none"
                                title={day.status.label}
                                role="img"
                                aria-label={day.status.label}
                            >
                                {day.status.icon}
                            </span>
                            <span className="text-[11px] text-slate-200 line-clamp-1 max-w-full">
                                {day.status.label}
                            </span>
                            {day.precipProb > 0 ? (
                                <span className="text-sky-300 text-xs font-mono-tech font-bold bg-sky-900/40 px-2 py-0.5 rounded-full border border-sky-400/25">
                                    {day.precipIcon} {day.precipProb}%
                                </span>
                            ) : (
                                <span className="h-5" aria-hidden="true" />
                            )}
                        </div>

                        {day.high && day.low && (
                            <div className="w-full flex flex-col gap-1 mt-auto border-t border-white/10 pt-2.5 text-xs font-mono-tech font-bold">
                                <div className="text-sky-300 whitespace-nowrap">
                                    {day.high.short.c} <span className="text-slate-400">/</span> {day.low.short.c}
                                </div>
                                <div className="text-white whitespace-nowrap">
                                    {day.high.short.f} <span className="text-slate-400">/</span> {day.low.short.f}
                                </div>
                                <div className="text-amber-300 whitespace-nowrap">
                                    {day.high.short.k} <span className="text-slate-400">/</span> {day.low.short.k} K
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </section>
    );
}
