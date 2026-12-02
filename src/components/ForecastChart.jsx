/**
 * ForecastChart.jsx — Timezone-Exact, Scale-Synchronized Hourly Chart
 * ============================================================
 * - Centers on the queried city's current hour (`weatherData.current.time`)
 * - Synchronized Y-axes (yC, yF, yK) mathematically aligned from [minC, maxC]
 * - Poka-Yoke prevents disabling all 3 temperature units simultaneously
 * - Mobile-friendly: 6H fits 100% width with zero horizontal scrolling
 */

import { useState, useRef, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { getWeatherStatus } from '../utils/weatherCodes';
import { formatTripleTemp, toFahrenheit, toKelvin } from '../utils/weatherMath';
import { formatChartHourLabel, getCurrentHourIndex } from '../utils/timeUtils';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export function ForecastChart({ weatherData, lang, t }) {
    const [toggles, setToggles] = useState({ c: true, f: true, k: false });
    const [range, setRange] = useState(12);
    const scrollContainerRef = useRef(null);

    useEffect(() => {
        const el = scrollContainerRef.current;
        if (!el) return;
        if (range > 6 && el.scrollWidth > el.clientWidth) {
            el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
        } else {
            el.scrollLeft = 0;
        }
    }, [range, weatherData?.current?.time]);

    if (!weatherData?.hourly?.time?.length) return null;

    const hourlyData = weatherData.hourly;
    const hourlyTimes = hourlyData.time;

    const currIdx = getCurrentHourIndex(hourlyTimes, weatherData.current?.time);
    const halfRange = Math.round(range / 2);

    let startIdx = currIdx - halfRange;
    let endIdx = currIdx + halfRange;

    if (startIdx < 0) {
        endIdx += Math.abs(startIdx);
        startIdx = 0;
    }
    if (endIdx > hourlyTimes.length) {
        startIdx -= endIdx - hourlyTimes.length;
        endIdx = hourlyTimes.length;
        if (startIdx < 0) startIdx = 0;
    }

    const nowOffset = currIdx - startIdx;
    const times = hourlyTimes.slice(startIdx, endIdx);
    const tempsC = hourlyData.temperature_2m.slice(startIdx, endIdx);
    const apparentC = (hourlyData.apparent_temperature || []).slice(startIdx, endIdx);

    const rawPrecip = hourlyData.precipitation_probability || hourlyData.precipitation_probability_2m || [];
    const rawCodes = hourlyData.weather_code || hourlyData.weathercode || [];
    const rawIsDay = hourlyData.is_day || [];

    const precipProbs = rawPrecip.length > 0 ? rawPrecip.slice(startIdx, endIdx) : new Array(times.length).fill(0);
    const weatherCodes = rawCodes.length > 0 ? rawCodes.slice(startIdx, endIdx) : new Array(times.length).fill(0);
    const isDays = rawIsDay.length > 0 ? rawIsDay.slice(startIdx, endIdx) : new Array(times.length).fill(1);

    const hours = times.map((timeStr, idx) =>
        idx === nowOffset ? `${formatChartHourLabel(timeStr)} (${t.now})` : formatChartHourLabel(timeStr)
    );

    const validTemps = tempsC.filter((v) => v !== null && v !== undefined);
    const rawMinC = validTemps.length ? Math.min(...validTemps) : 0;
    const rawMaxC = validTemps.length ? Math.max(...validTemps) : 20;
    const padC = Math.max(1.5, (rawMaxC - rawMinC) * 0.18);
    const minC = Math.floor(rawMinC - padC);
    const maxC = Math.ceil(rawMaxC + padC);

    const datasets = [];

    if (toggles.c) {
        datasets.push({
            label: '°C',
            data: tempsC,
            borderColor: '#38BDF8',
            backgroundColor: 'rgba(56, 189, 248, 0.14)',
            fill: true,
            tension: 0.35,
            borderWidth: 2.5,
            pointRadius: times.map((_, i) => (i === nowOffset ? 6 : 2.5)),
            pointBackgroundColor: times.map((_, i) => (i === nowOffset ? '#F8FAFC' : '#38BDF8')),
            pointBorderColor: '#38BDF8',
            yAxisID: 'yC'
        });
    }

    if (toggles.f) {
        datasets.push({
            label: '°F',
            data: tempsC.map((c) => Number(toFahrenheit(c).toFixed(1))),
            borderColor: '#F8FAFC',
            backgroundColor: 'transparent',
            borderDash: [6, 4],
            fill: false,
            tension: 0.35,
            borderWidth: 2,
            pointRadius: times.map((_, i) => (i === nowOffset ? 5 : 2)),
            pointBackgroundColor: '#F8FAFC',
            yAxisID: 'yF'
        });
    }

    if (toggles.k) {
        datasets.push({
            label: 'K',
            data: tempsC.map((c) => Number(toKelvin(c).toFixed(1))),
            borderColor: '#FBBF24',
            backgroundColor: 'transparent',
            borderDash: [2, 4],
            fill: false,
            tension: 0.35,
            borderWidth: 2,
            pointRadius: times.map((_, i) => (i === nowOffset ? 5 : 2)),
            pointBackgroundColor: '#FBBF24',
            yAxisID: 'yK'
        });
    }

    const showRightF = toggles.f && !toggles.k;

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                mode: 'index',
                intersect: false,
                backgroundColor: 'rgba(6, 18, 46, 0.96)',
                borderColor: 'rgba(56, 189, 248, 0.4)',
                borderWidth: 1,
                titleColor: '#38BDF8',
                bodyColor: '#F8FAFC',
                padding: 10,
                callbacks: {
                    title: (items) => {
                        if (!items.length) return '';
                        const i = items[0].dataIndex;
                        const status = getWeatherStatus(weatherCodes[i], isDays[i], lang);
                        return `${hours[i]} · ${status.icon} ${status.label}`;
                    },
                    label: () => null,
                    afterBody: (items) => {
                        if (!items.length) return [];
                        const i = items[0].dataIndex;
                        const triple = formatTripleTemp(tempsC[i]);
                        const lines = [];
                        if (triple) {
                            lines.push(`${triple.formatted.c}  |  ${triple.formatted.f}  |  ${triple.formatted.k}`);
                        }
                        if (apparentC[i] !== undefined) {
                            const feels = formatTripleTemp(apparentC[i]);
                            if (feels) {
                                lines.push(`${t.feels_like}: ${feels.formatted.c} / ${feels.formatted.f} / ${feels.formatted.k}`);
                            }
                        }
                        lines.push(`${t.precip}: ${precipProbs[i] ?? 0}%`);
                        return lines;
                    }
                }
            }
        },
        interaction: { mode: 'index', intersect: false },
        layout: { padding: { left: 6, right: 6, top: 8, bottom: 0 } },
        scales: {
            x: {
                grid: { color: 'rgba(255, 255, 255, 0.05)', drawTicks: false },
                ticks: {
                    padding: 8,
                    color: (ctx) => (ctx.index === nowOffset ? '#38BDF8' : 'rgba(226, 232, 240, 0.8)'),
                    font: { family: 'JetBrains Mono, monospace', size: 11, weight: '600' },
                    maxRotation: 0
                }
            },
            yC: {
                display: toggles.c,
                position: 'left',
                min: minC,
                max: maxC,
                grid: { color: 'rgba(255, 255, 255, 0.06)' },
                ticks: {
                    padding: 8,
                    maxTicksLimit: 6,
                    color: '#38BDF8',
                    font: { family: 'JetBrains Mono, monospace', size: 11 },
                    callback: (val) => `${Math.round(val)}°C`
                }
            },
            yF: {
                display: showRightF || (!toggles.c && toggles.f),
                position: toggles.c ? 'right' : 'left',
                min: toFahrenheit(minC),
                max: toFahrenheit(maxC),
                grid: { drawOnChartArea: !toggles.c, color: 'rgba(255, 255, 255, 0.06)' },
                ticks: {
                    padding: 8,
                    maxTicksLimit: 6,
                    color: '#F8FAFC',
                    font: { family: 'JetBrains Mono, monospace', size: 11 },
                    callback: (val) => `${Math.round(val)}°F`
                }
            },
            yK: {
                display: toggles.k,
                position: toggles.c || toggles.f ? 'right' : 'left',
                min: toKelvin(minC),
                max: toKelvin(maxC),
                grid: { drawOnChartArea: !toggles.c && !toggles.f, color: 'rgba(255, 255, 255, 0.06)' },
                ticks: {
                    padding: 8,
                    maxTicksLimit: 6,
                    color: '#FBBF24',
                    font: { family: 'JetBrains Mono, monospace', size: 11 },
                    callback: (val) => `${Math.round(val)} K`
                }
            }
        }
    };

    const toggleUnit = (unit) => {
        setToggles((prev) => {
            const activeCount = Object.values(prev).filter(Boolean).length;
            if (prev[unit] && activeCount <= 1) {
                return prev; // Poka-Yoke: keep at least one scale visible
            }
            return { ...prev, [unit]: !prev[unit] };
        });
    };

    const mobileMinWidthClass =
        range === 6 ? 'w-full' : range === 12 ? 'min-w-[560px] md:min-w-0 md:w-full' : 'min-w-[920px] md:min-w-0 md:w-full';

    return (
        <section aria-label={t.hourly_forecast} className="glass-card p-4 sm:p-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sky-300 text-xs sm:text-sm font-bold uppercase tracking-widest">
                        {t.hourly_forecast}
                    </h2>
                    {range > 6 && (
                        <span className="md:hidden text-[11px] text-slate-300 bg-white/5 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0">
                            ↔ {t.swipe_hint}
                        </span>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1.5" role="group" aria-label={t.temperature_scales}>
                        <button
                            type="button"
                            aria-pressed={toggles.c}
                            onClick={() => toggleUnit('c')}
                            className={`min-h-[44px] px-3 rounded-xl text-xs font-bold uppercase border transition-all cursor-pointer ${
                                toggles.c
                                    ? 'bg-sky-400/20 border-sky-400 text-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.22)]'
                                    : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                            }`}
                        >
                            {t.celsius}
                        </button>
                        <button
                            type="button"
                            aria-pressed={toggles.f}
                            onClick={() => toggleUnit('f')}
                            className={`min-h-[44px] px-3 rounded-xl text-xs font-bold uppercase border transition-all cursor-pointer ${
                                toggles.f
                                    ? 'bg-white/15 border-white text-white shadow-[0_0_12px_rgba(255,255,255,0.2)]'
                                    : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                            }`}
                        >
                            {t.fahrenheit}
                        </button>
                        <button
                            type="button"
                            aria-pressed={toggles.k}
                            onClick={() => toggleUnit('k')}
                            className={`min-h-[44px] px-3 rounded-xl text-xs font-bold uppercase border transition-all cursor-pointer ${
                                toggles.k
                                    ? 'bg-amber-400/20 border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.2)]'
                                    : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                            }`}
                        >
                            {t.kelvin}
                        </button>
                    </div>

                    <div className="inline-flex items-center bg-white/5 border border-white/10 rounded-xl p-0.5" role="group" aria-label={t.time_range}>
                        {[6, 12, 24].map((r) => (
                            <button
                                key={r}
                                type="button"
                                aria-pressed={range === r}
                                onClick={() => setRange(r)}
                                className={`min-h-[44px] min-w-[44px] px-2.5 rounded-lg text-xs font-bold font-mono-tech transition-colors cursor-pointer ${
                                    range === r
                                        ? 'bg-sky-400/25 text-sky-300'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                {r}H
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div ref={scrollContainerRef} className="w-full overflow-x-auto md:overflow-visible no-scrollbar">
                <div className={`${mobileMinWidthClass} flex flex-col`} style={{ height: '250px' }}>
                    <div className="flex-1 min-h-0 w-full relative">
                        <Line data={{ labels: hours, datasets }} options={chartOptions} />
                    </div>

                    {/* Hourly Condition & Precipitation Strip */}
                    <div className="flex w-full mt-3 border-t border-white/10 pt-2 px-1">
                        {weatherCodes.map((code, i) => {
                            const status = getWeatherStatus(code, isDays[i], lang);
                            const prob = precipProbs[i] ?? 0;
                            const isNow = i === nowOffset;
                            return (
                                <div
                                    key={times[i] || i}
                                    className={`flex-1 flex flex-col items-center justify-start gap-0.5 rounded-lg py-0.5 ${
                                        isNow ? 'bg-sky-400/15' : ''
                                    }`}
                                >
                                    <span className="text-sm leading-none" title={status.label} aria-label={status.label}>
                                        {status.icon}
                                    </span>
                                    {prob > 0 ? (
                                        <span className="text-sky-300 text-[11px] font-mono-tech font-bold leading-tight">
                                            {prob}%
                                        </span>
                                    ) : (
                                        <span className="h-3.5" aria-hidden="true" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
