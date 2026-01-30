import { useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

import { getWeatherStatus } from '../utils/weatherCodes';

/**
 * ForecastChart Component
 * Visualizes the hourly temperature forecast with an interactive Chart.js line graph.
 * Features:
 * features:
 * - Dynamic Time Range (6h, 12h, 24h)
 * - Unit Toggles (C, F, K) can be overlayed
 * - X-Axis Extension strip for precipitation and weather icons
 * - Mobile Optimized: Horizontal scroll container (1000px min-width) prevents data cramping.
 */
export function ForecastChart({ weatherData, t }) {
    // State Controls
    const [toggles, setToggles] = useState({ c: true, f: true, k: false });
    const [range, setRange] = useState(12); // 6, 12, 24 hours

    if (!weatherData) return null;

    // Pivot Logic: Center on Current Time to show past/future context
    const currentIsoTime = weatherData.current.time; // "2024-01-..T..:00"
    const hourlyTimes = weatherData.hourly.time;

    // Find index of current hour
    let currIdx = hourlyTimes.indexOf(currentIsoTime);

    // Fallback: finding closest if exact string match fails
    if (currIdx === -1) {
        const nowStr = new Date().toISOString().slice(0, 13);
        currIdx = hourlyTimes.findIndex(t => t.startsWith(nowStr));
    }

    // If absolutely failed, default to middle (e.g. 24h in)
    if (currIdx === -1) currIdx = 24;

    // Calculate Slice Window based on selected range
    const halfRange = Math.round(range / 2);
    let startIdx = currIdx - halfRange;
    let endIdx = currIdx + halfRange;

    // Bounds Safety Clamping
    if (startIdx < 0) {
        endIdx += Math.abs(startIdx);
        startIdx = 0;
    }
    if (endIdx > hourlyTimes.length) {
        startIdx -= (endIdx - hourlyTimes.length);
        endIdx = hourlyTimes.length;
        if (startIdx < 0) startIdx = 0;
    }

    const hourlyData = weatherData.hourly;

    // Arrays for mapping
    const times = hourlyData.time.slice(startIdx, endIdx);
    const tempsC = hourlyData.temperature_2m.slice(startIdx, endIdx);

    // Robust access for Precip & WeatherCodes (Open-Meteo keys can be tricky)
    const rawPrecip = hourlyData.precipitation_probability || hourlyData.precipitation_probability_2m || [];
    const rawCodes = hourlyData.weather_code || hourlyData.weathercode || [];

    const precipProbs = rawPrecip.length > 0 ? rawPrecip.slice(startIdx, endIdx) : new Array(times.length).fill(0);
    const weatherCodes = rawCodes.length > 0 ? rawCodes.slice(startIdx, endIdx) : new Array(times.length).fill(0);

    const hours = times.map(t => {
        const d = new Date(t);
        return d.getHours() + ':00';
    });

    // Build Chart Datasets
    const datasets = [];

    // Celsius (Cyan #5BC0DE)
    if (toggles.c) {
        datasets.push({
            label: '°C',
            data: tempsC,
            borderColor: '#5BC0DE',
            backgroundColor: 'rgba(91, 192, 222, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            yAxisID: 'y'
        });
    }

    // Fahrenheit (White #FFFFFF)
    if (toggles.f) {
        datasets.push({
            label: '°F',
            data: tempsC.map(c => (c * 9 / 5) + 32),
            borderColor: '#FFFFFF',
            backgroundColor: 'transparent',
            borderDash: [5, 5],
            fill: false,
            tension: 0.4,
            pointRadius: 3,
            yAxisID: 'y' // Share left axis with Celsius
        });
    }

    // Kelvin (Yellow #FCD34D)
    if (toggles.k) {
        datasets.push({
            label: 'K',
            data: tempsC.map(c => c + 273.15),
            borderColor: '#FCD34D',
            backgroundColor: 'transparent',
            fill: false,
            tension: 0.4,
            pointRadius: 0,
            yAxisID: 'y1' // Use dedicated right axis
        });
    }

    const chartData = {
        labels: hours,
        datasets: datasets
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        interaction: { mode: 'index', intersect: false },
        layout: { padding: { left: 10, right: 10, bottom: 0 } },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.02)', drawTicks: false },
                ticks: { color: 'rgba(255,255,255,0.5)', font: { family: 'monospace' } },
            },
            y: {
                display: toggles.c || toggles.f, // Show left axis if C or F is active
                position: 'left',
                grid: { color: 'rgba(255,255,255,0.02)' },
                ticks: { color: '#5BC0DE', callback: (val) => val + '°' } // Show degree symbol
            },
            y1: {
                display: toggles.k,
                position: 'right',
                grid: { drawOnChartArea: false }, // Keep grid clean (independent)
                ticks: { color: '#FCD34D', callback: (val) => val + 'K' } // Show K symbol
            }
        }
    };

    // Helper to toggle units
    const toggleUnit = (unit) => {
        setToggles(prev => ({ ...prev, [unit]: !prev[unit] }));
    };

    return (
        <div className="glass-card">
            {/* HEADER: Title & Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2 px-2">
                <h3 className="text-cyan text-xs font-bold uppercase tracking-widest">{t?.hourly_forecast || "Hourly Forecast"}</h3>

                {/* CONTROLS CONTAINER: Wrap on mobile to prevent overflow */}
                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                    {/* Unit Toggles */}
                    <div className="unit-toggle-group flex-shrink-0">
                        <button
                            onClick={() => toggleUnit('c')}
                            className={`chart-btn ${toggles.c ? 'c-active' : ''}`}
                        >
                            {t?.celsius?.toUpperCase() || "CELSIUS"}
                        </button>
                        <button
                            onClick={() => toggleUnit('f')}
                            className={`chart-btn ${toggles.f ? 'f-active' : ''}`}
                        >
                            {t?.fahrenheit?.toUpperCase() || "FAHRENHEIT"}
                        </button>
                        <button
                            onClick={() => toggleUnit('k')}
                            className={`chart-btn ${toggles.k ? 'k-active' : ''}`}
                        >
                            {t?.kelvin?.toUpperCase() || "KELVIN"}
                        </button>
                    </div>

                    {/* Time Range */}
                    <div className="range-btn-group flex-shrink-0">
                        {[6, 12, 24].map(r => (
                            <button
                                key={r}
                                onClick={() => setRange(r)}
                                className={`range-btn ${range === r ? 'active' : ''}`}
                            >
                                {r}H
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* SCROLLABLE WRAPPER FOR MOBILE, NORMAL FOR DESKTOP */}
            <div className="w-full overflow-x-auto md:overflow-visible pb-4 md:pb-0 no-scrollbar">
                {/* Contenedor Interior: Fuerza ancho en móvil, resetea en PC */}
                <div className="min-w-[1000px] md:min-w-0 md:w-full relative flex flex-col justify-between" style={{ height: '220px' }}>

                    {/* CHART AREA - Flex Grow to fill space but not overflow */}
                    <div className="flex-1 min-h-0 w-full relative">
                        <Line data={chartData} options={chartOptions} />
                    </div>

                    {/* PRECIPITATION STRIP (X-AXIS EXTENSION) */}
                    <div className="flex w-full mt-4 border-t border-white/5 pt-2 overflow-hidden px-[10px]">
                        {weatherCodes.map((code, i) => {
                            const status = getWeatherStatus(code);
                            const prob = precipProbs[i];
                            return (
                                <div key={i} className="flex-1 flex flex-col items-center justify-start text-[10px] text-white/50 gap-1">
                                    <span className="text-xs" title={status.label}>{status.icon}</span>
                                    {prob > 0 ? (
                                        <span className="text-cyan-300 text-[9px] font-mono font-bold leading-none">{prob}%</span>
                                    ) : (
                                        <span className="opacity-0">-</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
