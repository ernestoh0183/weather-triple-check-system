/**
 * ForecastChart.jsx
 * ============================================================
 * EN: Interactive hourly temperature forecast chart for the Triple-Check™ system.
 *     Uses Chart.js (via react-chartjs-2) to render a multi-dataset line graph.
 *     Supports three simultaneous temperature datasets (°C, °F, K) with independent
 *     Y-axes and a customizable time range (6h / 12h / 24h) centered on the current hour.
 *     Displays a precipitation probability strip below the chart as an X-axis extension.
 *
 *     Key timezone fix: Uses local Date methods (not UTC .toISOString()) to build the
 *     current-hour string, ensuring the chart correctly centers on the user's local time
 *     regardless of timezone offset.
 *
 * ES: Gráfica interactiva de pronóstico de temperatura por hora para el sistema Triple-Check™.
 *     Usa Chart.js (a través de react-chartjs-2) para renderizar un gráfico de líneas con múltiples datasets.
 *     Soporta tres datasets de temperatura simultáneos (°C, °F, K) con ejes Y independientes
 *     y un rango de tiempo personalizable (6h / 12h / 24h) centrado en la hora actual.
 *     Muestra una franja de probabilidad de precipitación bajo la gráfica como extensión del eje X.
 *
 *     Corrección clave de zona horaria: Usa métodos locales de Date (no UTC .toISOString()) para
 *     construir la cadena de la hora actual, asegurando que la gráfica se centre correctamente
 *     en la hora local del usuario independientemente del desplazamiento de zona horaria.
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 *
 * @param {Object} weatherData - EN: Full weather payload from Open-Meteo (hourly arrays required).
 *                               ES: Carga completa de datos del clima de Open-Meteo (arreglos por hora requeridos).
 * @param {Object} t           - EN: Active translation dictionary from i18n.js.
 *                               ES: Diccionario de traducciones activo de i18n.js.
 */

import { useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { getWeatherStatus } from '../utils/weatherCodes';

// EN: Register Chart.js modules once at module load time (required by the library).
// ES: Registra los módulos de Chart.js una vez al cargar el módulo (requerido por la librería).
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export function ForecastChart({ weatherData, t }) {
    // EN: State Controls — which unit lines are visible and the time window size.
    // ES: Controles de estado — qué líneas de unidad son visibles y el tamaño de la ventana de tiempo.
    const [toggles, setToggles] = useState({ c: true, f: true, k: false }); // EN: default C + F visible / ES: por defecto C + F visibles
    const [range, setRange]     = useState(12); // EN: 6, 12, or 24 hours / ES: 6, 12 o 24 horas

    // EN: Guard clause — nothing to render without data.
    // ES: Cláusula de guarda — no hay nada que renderizar sin datos.
    if (!weatherData) return null;

    // --------------------------------------------------------
    // EN: CURRENT HOUR INDEX RESOLUTION
    //     Build a local-time string in the format 'YYYY-MM-DDTHH:00' to match
    //     the Open-Meteo hourly time array (which uses the location's local timezone
    //     because the API was called with timezone: 'auto').
    //     Using new Date().toISOString() would return UTC and cause an incorrect
    //     offset on any timezone that is not UTC+0.
    //
    // ES: RESOLUCIÓN DEL ÍNDICE DE LA HORA ACTUAL
    //     Construye una cadena de hora local en el formato 'YYYY-MM-DDTHH:00' para coincidir
    //     con el arreglo de tiempo por hora de Open-Meteo (que usa la zona horaria local
    //     de la ubicación porque la API se llamó con timezone: 'auto').
    //     Usar new Date().toISOString() retornaría UTC y causaría un desfase incorrecto
    //     en cualquier zona horaria que no sea UTC+0.
    // --------------------------------------------------------
    const now = new Date();
    const localNowStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}T${String(now.getHours()).padStart(2, '0')}:00`;

    const hourlyTimes = weatherData.hourly.time;

    // EN: Try exact match first, then prefix match as fallback.
    // ES: Intenta coincidencia exacta primero, luego coincidencia de prefijo como fallback.
    let currIdx = hourlyTimes.indexOf(localNowStr);
    if (currIdx === -1) {
        currIdx = hourlyTimes.findIndex(t => t.startsWith(localNowStr.slice(0, 13)));
    }
    // EN: Ultimate fallback — place the "current" marker at hour 24 (center of dataset).
    // ES: Fallback último — coloca el marcador "actual" en la hora 24 (centro del dataset).
    if (currIdx === -1) currIdx = 24;

    // --------------------------------------------------------
    // EN: SLICE WINDOW — Calculate the visible hour slice centered on the current time.
    //     Safety clamping prevents negative startIdx or endIdx beyond array bounds.
    // ES: VENTANA DE SLICE — Calcula el slice de horas visible centrado en la hora actual.
    //     La restricción de seguridad evita startIdx negativo o endIdx más allá de los límites del arreglo.
    // --------------------------------------------------------
    const halfRange = Math.round(range / 2);
    let startIdx = currIdx - halfRange;
    let endIdx   = currIdx + halfRange;

    if (startIdx < 0) {
        endIdx  += Math.abs(startIdx);
        startIdx = 0;
    }
    if (endIdx > hourlyTimes.length) {
        startIdx -= (endIdx - hourlyTimes.length);
        endIdx    = hourlyTimes.length;
        if (startIdx < 0) startIdx = 0;
    }

    const hourlyData = weatherData.hourly;
    const times  = hourlyData.time.slice(startIdx, endIdx);
    const tempsC = hourlyData.temperature_2m.slice(startIdx, endIdx);

    // EN: Robust key access — Open-Meteo sometimes uses slightly different key names across versions.
    // ES: Acceso de clave robusto — Open-Meteo a veces usa nombres de clave ligeramente distintos entre versiones.
    const rawPrecip = hourlyData.precipitation_probability || hourlyData.precipitation_probability_2m || [];
    const rawCodes  = hourlyData.weather_code || hourlyData.weathercode || [];

    const precipProbs  = rawPrecip.length > 0 ? rawPrecip.slice(startIdx, endIdx) : new Array(times.length).fill(0);
    const weatherCodes = rawCodes.length  > 0 ? rawCodes.slice(startIdx, endIdx)  : new Array(times.length).fill(0);

    // EN: Format X-axis labels as "H:00" local time strings.
    // ES: Formatea las etiquetas del eje X como cadenas de hora local "H:00".
    const hours = times.map(t => {
        const d = new Date(t);
        return d.getHours() + ':00';
    });

    // --------------------------------------------------------
    // EN: BUILD CHART DATASETS — Only include active (toggled-on) units.
    //     Each unit has a dedicated color from the Triple-Check™ color system:
    //     Cyan (#5BC0DE) for °C | White (#FFFFFF) for °F | Amber (#FCD34D) for K
    //
    // ES: CONSTRUIR DATASETS DE LA GRÁFICA — Solo incluye las unidades activas (encendidas).
    //     Cada unidad tiene un color dedicado del sistema de colores Triple-Check™:
    //     Cian (#5BC0DE) para °C | Blanco (#FFFFFF) para °F | Ámbar (#FCD34D) para K
    // --------------------------------------------------------
    const datasets = [];

    if (toggles.c) {
        datasets.push({
            label: '°C',
            data: tempsC,
            borderColor: '#5BC0DE',
            backgroundColor: 'rgba(91, 192, 222, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            yAxisID: 'y' // EN: Left axis / ES: Eje izquierdo
        });
    }

    if (toggles.f) {
        datasets.push({
            label: '°F',
            data: tempsC.map(c => (c * 9 / 5) + 32),
            borderColor: '#FFFFFF',
            backgroundColor: 'transparent',
            borderDash: [5, 5], // EN: Dashed line to distinguish from °C / ES: Línea punteada para distinguir de °C
            fill: false,
            tension: 0.4,
            pointRadius: 3,
            yAxisID: 'y' // EN: Shares left axis with Celsius / ES: Comparte el eje izquierdo con Celsius
        });
    }

    if (toggles.k) {
        datasets.push({
            label: 'K',
            data: tempsC.map(c => c + 273.15),
            borderColor: '#FCD34D',
            backgroundColor: 'transparent',
            fill: false,
            tension: 0.4,
            pointRadius: 0, // EN: No points for Kelvin — reduces visual noise / ES: Sin puntos para Kelvin — reduce ruido visual
            yAxisID: 'y1'   // EN: Dedicated right axis for Kelvin scale / ES: Eje derecho dedicado para la escala Kelvin
        });
    }

    const chartData    = { labels: hours, datasets };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false } // EN: Custom toggle buttons replace the default legend / ES: Los botones de toggle personalizados reemplazan la leyenda predeterminada
        },
        interaction: { mode: 'index', intersect: false }, // EN: Tooltip shows all datasets on hover / ES: El tooltip muestra todos los datasets al pasar el cursor
        layout: { padding: { left: 10, right: 10, bottom: 0 } },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.02)', drawTicks: false },
                ticks: { color: 'rgba(255,255,255,0.5)', font: { family: 'monospace' } },
            },
            y: {
                display: toggles.c || toggles.f, // EN: Show left axis only when C or F is active / ES: Muestra eje izquierdo solo cuando C o F están activos
                position: 'left',
                grid: { color: 'rgba(255,255,255,0.02)' },
                ticks: { color: '#5BC0DE', callback: (val) => val + '°' }
            },
            y1: {
                display: toggles.k,
                position: 'right',
                grid: { drawOnChartArea: false }, // EN: Prevents double grid lines / ES: Previene líneas de cuadrícula dobles
                ticks: { color: '#FCD34D', callback: (val) => val + 'K' }
            }
        }
    };

    /**
     * EN: Toggles a specific temperature unit on or off in the chart view.
     * ES: Activa o desactiva una unidad de temperatura específica en la vista de la gráfica.
     * @param {'c'|'f'|'k'} unit - EN: Unit key to toggle. / ES: Clave de unidad a alternar.
     */
    const toggleUnit = (unit) => {
        setToggles(prev => ({ ...prev, [unit]: !prev[unit] }));
    };

    return (
        <div className="glass-card">

            {/* EN: CHART HEADER — Section title and all toggle/range controls.
                ES: ENCABEZADO DE GRÁFICA — Título de sección y todos los controles de toggle/rango. */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2 px-2">
                <h3 className="text-cyan text-xs font-bold uppercase tracking-widest">
                    {t?.hourly_forecast || 'Hourly Forecast'}
                </h3>

                {/* EN: Controls row — unit toggles + time range selector. Wraps on mobile.
                    ES: Fila de controles — toggles de unidad + selector de rango de tiempo. Se envuelve en móvil. */}
                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">

                    {/* EN: UNIT TOGGLES (Celsius / Fahrenheit / Kelvin)
                        ES: TOGGLES DE UNIDAD (Celsius / Fahrenheit / Kelvin) */}
                    <div className="unit-toggle-group flex-shrink-0">
                        <button onClick={() => toggleUnit('c')} className={`chart-btn ${toggles.c ? 'c-active' : ''}`}>
                            {t?.celsius?.toUpperCase() || 'CELSIUS'}
                        </button>
                        <button onClick={() => toggleUnit('f')} className={`chart-btn ${toggles.f ? 'f-active' : ''}`}>
                            {t?.fahrenheit?.toUpperCase() || 'FAHRENHEIT'}
                        </button>
                        <button onClick={() => toggleUnit('k')} className={`chart-btn ${toggles.k ? 'k-active' : ''}`}>
                            {t?.kelvin?.toUpperCase() || 'KELVIN'}
                        </button>
                    </div>

                    {/* EN: TIME RANGE SELECTOR (6H / 12H / 24H)
                        ES: SELECTOR DE RANGO DE TIEMPO (6H / 12H / 24H) */}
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

            {/* EN: SCROLLABLE CHART WRAPPER — Forces a minimum width on mobile for readability;
                    resets to full-width fluid layout on desktop (md+).
                ES: WRAPPER DE GRÁFICA CON SCROLL — Fuerza un ancho mínimo en móvil para legibilidad;
                    se reinicia al diseño fluido de ancho completo en escritorio (md+). */}
            <div className="w-full overflow-x-auto md:overflow-visible pb-4 md:pb-0 no-scrollbar">
                <div className="min-w-[1000px] md:min-w-0 md:w-full relative flex flex-col justify-between" style={{ height: '220px' }}>

                    {/* EN: Chart canvas area — grows to fill available height.
                        ES: Área del canvas de la gráfica — crece para llenar la altura disponible. */}
                    <div className="flex-1 min-h-0 w-full relative">
                        <Line data={chartData} options={chartOptions} />
                    </div>

                    {/* EN: PRECIPITATION STRIP — An X-axis extension row showing weather icons and
                            precipitation probability percentages for each displayed hour.
                        ES: FRANJA DE PRECIPITACIÓN — Una fila de extensión del eje X que muestra íconos
                            del clima y porcentajes de probabilidad de precipitación para cada hora mostrada. */}
                    <div className="flex w-full mt-4 border-t border-white/5 pt-2 overflow-hidden px-[10px]">
                        {weatherCodes.map((code, i) => {
                            const status = getWeatherStatus(code);
                            const prob   = precipProbs[i];
                            return (
                                <div key={i} className="flex-1 flex flex-col items-center justify-start text-[10px] text-white/50 gap-1">
                                    <span className="text-xs" title={status.label}>{status.icon}</span>
                                    {prob > 0 ? (
                                        <span className="text-cyan-300 text-[9px] font-mono font-bold leading-none">{prob}%</span>
                                    ) : (
                                        <span className="opacity-0">-</span> // EN: Invisible placeholder to maintain row height / ES: Marcador invisible para mantener la altura de la fila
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
