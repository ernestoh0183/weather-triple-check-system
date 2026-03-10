/**
 * WeeklyForecast.jsx
 * ============================================================
 * EN: Renders a 7-day Triple-Check™ forecast as a scrollable card grid.
 *     Each card displays the day, a weather icon, precipitation probability,
 *     and temperature in all three units (°C, °F, K).
 *
 *     Data source note: The API is called with `past_days: 1`, so the `daily.time`
 *     array starts with yesterday at index [0]. We slice from index [1] onwards
 *     to display Today through the next 7 days.
 *
 * ES: Renderiza un pronóstico de 7 días Triple-Check™ como cuadrícula de tarjetas con scroll.
 *     Cada tarjeta muestra el día, un ícono del clima, probabilidad de precipitación
 *     y temperatura en las tres unidades (°C, °F, K).
 *
 *     Nota sobre la fuente de datos: La API se llama con `past_days: 1`, por lo que el arreglo
 *     `daily.time` comienza con ayer en el índice [0]. Se hace un slice desde el índice [1]
 *     en adelante para mostrar de Hoy hasta los próximos 7 días.
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 *
 * @param {Object} daily - EN: Daily forecast data object from Open-Meteo.
 *                         ES: Objeto de datos de pronóstico diario de Open-Meteo.
 * @param {Object} t     - EN: Active translation dictionary from i18n.js.
 *                         ES: Diccionario de traducciones activo de i18n.js.
 */

import { getWeatherStatus } from '../utils/weatherCodes';

export function WeeklyForecast({ daily, t }) {
    // EN: Guard clause — skip rendering if essential data is absent.
    // ES: Cláusula de guarda — omite el renderizado si faltan datos esenciales.
    if (!daily || !daily.time) return null;

    // --------------------------------------------------------
    // EN: Build the display data for 7 days, starting from today (index 1).
    //     We skip index 0 (yesterday) which was included in the API response
    //     only to provide timezone-correct time-window continuity.
    //
    // ES: Construye los datos de visualización para 7 días, comenzando desde hoy (índice 1).
    //     Se omite el índice 0 (ayer) que fue incluido en la respuesta de la API
    //     solo para proporcionar continuidad de ventana de tiempo correcta según zona horaria.
    // --------------------------------------------------------
    const days = daily.time.slice(1).map((dateStr, idx) => {
        const i = idx + 1; // EN: Offset to align with original (un-sliced) arrays / ES: Desplazamiento para alinear con los arreglos originales (no recortados)

        // EN: Parse the date string with a local noon time to avoid timezone day-shift bugs.
        // ES: Parsea la cadena de fecha con hora local al mediodía para evitar bugs de cambio de día por zona horaria.
        const date = new Date(dateStr + 'T00:00');

        const dayName    = date.toLocaleDateString('en-US', { weekday: 'short' });
        const numericDate = date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit' });

        // EN: Label the first card as "Today" for immediate recognition.
        // ES: Etiqueta la primera tarjeta como "Today" para reconocimiento inmediato.
        let label = `${dayName} ${numericDate}`;
        if (idx === 0) label = `Today (${dayName}) ${numericDate}`;

        // EN: Temperatures — rounded Celsius as base; convert for other units.
        // ES: Temperaturas — Celsius redondeado como base; convertir para otras unidades.
        const maxC = Math.round(daily.temperature_2m_max[i]);
        const minC = Math.round(daily.temperature_2m_min[i]);
        const maxF = Math.round((maxC * 9 / 5) + 32);
        const minF = Math.round((minC * 9 / 5) + 32);
        const maxK = Math.round(maxC + 273.15);
        const minK = Math.round(minC + 273.15);

        // EN: Get the weather status (icon + label) from the WMO code mapper.
        // ES: Obtiene el estado del clima (ícono + etiqueta) desde el mapeador de códigos WMO.
        const code   = daily.weathercode[i];
        const status = getWeatherStatus(code);

        // EN: Precipitation probability; defaults to 0 if the field is absent in the API response.
        // ES: Probabilidad de precipitación; por defecto 0 si el campo está ausente en la respuesta de la API.
        const precipProb = daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : 0;

        // EN: Smart precipitation icon — adapts based on the weather code (Snow / Rain / Thunder).
        // ES: Ícono de precipitación inteligente — se adapta según el código climático (Nieve / Lluvia / Trueno).
        let precipIcon = '💧'; // EN: Default — Rain / ES: Por defecto — Lluvia
        if ([71, 73, 75, 77, 85, 86].includes(code)) precipIcon = '❄️'; // Snow / Nieve
        if ([95, 96, 99].includes(code)) precipIcon = '⚡';              // Thunderstorm / Tormenta

        return { label, maxC, minC, maxF, minF, maxK, minK, status, precipProb, precipIcon };
    });

    return (
        <div className="w-full mt-12">
            {/* EN: Section title using translation / ES: Título de sección usando traducción */}
            <h3 className="text-cyan text-xs font-bold uppercase tracking-widest mb-4">
                {t?.seven_day || '7-Day Triple-Check'}
            </h3>

            {/* EN: CARD GRID CONTAINER
                - Mobile: horizontal scroll with flex and snap
                - Desktop: 7-column CSS grid with visible overflow
                ES: CONTENEDOR DE CUADRÍCULA DE TARJETAS
                - Móvil: scroll horizontal con flex y snap
                - Escritorio: cuadrícula CSS de 7 columnas con overflow visible */}
            <div className="weekly-forecast-list flex gap-4 pb-2 no-scrollbar md:grid md:grid-cols-7 md:gap-4 md:overflow-visible">
                {days.map((day, idx) => (
                    <div
                        key={idx}
                        className="glass-card py-3 px-1 flex flex-col items-center gap-1 rounded-xl border border-white/5 bg-white/5 md:min-w-0 flex-shrink-0 snap-center hover:bg-white/10 hover-scale"
                        style={{ minWidth: '130px' }}
                    >
                        {/* EN: TOP — Day label (name + date)
                            ES: ARRIBA — Etiqueta del día (nombre + fecha) */}
                        <div className="text-center">
                            <p className="text-white font-bold uppercase text-[8px]">{day.label.split(' ')[0]}</p>
                            <p className="text-white/40 text-[7.5px] font-mono whitespace-nowrap">{day.label.split(' ').slice(1).join(' ')}</p>
                        </div>

                        {/* EN: MIDDLE — Weather icon and precipitation badge
                            ES: CENTRO — Ícono del clima y badge de precipitación */}
                        <div className="flex flex-col items-center gap-1 my-1">
                            <span className="text-2xl md:text-4xl drop-shadow-glow">{day.status.icon}</span>
                            {day.precipProb > 0 && (
                                <span className="text-cyan text-[7px] font-bold bg-cyan-900/30 px-1 py-0.5 rounded-full border border-cyan-500/20">
                                    {day.precipIcon} {day.precipProb}%
                                </span>
                            )}
                        </div>

                        {/* EN: BOTTOM — Triple-Check temperature stack (C / F / K)
                            ES: ABAJO — Pila Triple-Check de temperaturas (C / F / K) */}
                        <div className="w-full flex flex-col gap-1 mt-auto border-t border-white/5 pt-2 text-center">

                            {/* Celsius (Cyan / Cian) */}
                            <div className="text-[8px] font-mono font-bold text-cyan tracking-tight" style={{ whiteSpace: 'nowrap' }}>
                                {day.maxC}° <span className="opacity-40 text-[8px]">/</span> <span className="opacity-70">{day.minC}°</span>
                            </div>

                            {/* Fahrenheit (White / Blanco) */}
                            <div className="text-[8px] font-mono font-bold tracking-tight" style={{ whiteSpace: 'nowrap', color: '#FFFFFF' }}>
                                {day.maxF}° <span className="opacity-40 text-white text-[8px]">/</span> <span className="opacity-70">{day.minF}°</span>
                            </div>

                            {/* Kelvin (Amber / Ámbar) */}
                            <div className="text-[8px] font-mono font-bold tracking-tight" style={{ whiteSpace: 'nowrap', color: '#FBBF24' }}>
                                {day.maxK} <span className="opacity-40 text-white text-[8px]">/</span> <span className="opacity-70">{day.minK}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
