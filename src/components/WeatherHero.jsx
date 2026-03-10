/**
 * WeatherHero.jsx
 * ============================================================
 * EN: Primary weather display component for the Triple-Check™ system.
 *     Shows the current weather at the selected city in a visually prominent
 *     "hero" card. Displays temperature simultaneously in Celsius, Fahrenheit,
 *     and Kelvin — the signature "Triple-Check™" feature.
 *
 *     Data source note: The API is called with `past_days: 1`, so array index [0]
 *     is yesterday and index [1] is today. Daily High/Low always reads from index [1].
 *
 * ES: Componente principal de visualización del clima para el sistema Triple-Check™.
 *     Muestra el clima actual de la ciudad seleccionada en una tarjeta "hero" visualmente prominente.
 *     Despliega la temperatura simultáneamente en Celsius, Fahrenheit y Kelvin —
 *     la característica distintiva "Triple-Check™".
 *
 *     Nota sobre la fuente de datos: La API se llama con `past_days: 1`, por lo que el índice [0]
 *     del arreglo es ayer y el índice [1] es hoy. El Max/Min diario siempre se lee desde el índice [1].
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 *
 * @param {Object} current - EN: Current weather object from Open-Meteo API.
 *                           ES: Objeto de clima actual de la API de Open-Meteo.
 * @param {Object} daily   - EN: Daily forecast arrays (max/min temps, weather codes, etc.).
 *                           ES: Arreglos de pronóstico diario (temps máx/mín, códigos climáticos, etc.).
 * @param {Object} city    - EN: City object (name, country, admin1, etc.) from geocoding API.
 *                           ES: Objeto de ciudad (nombre, país, admin1, etc.) de la API de geocodificación.
 * @param {Object} t       - EN: Active translation dictionary from i18n.js.
 *                           ES: Diccionario de traducciones activo de i18n.js.
 */

import { Wind, Droplets } from 'lucide-react';

export function WeatherHero({ current, daily, city, t }) {
    // EN: Guard clause — return nothing if critical data is missing.
    // ES: Cláusula de guarda — retorna nada si faltan datos críticos.
    if (!current || !city) return null;

    // --------------------------------------------------------
    // EN: CURRENT TEMPERATURE — Convert from the API's native Celsius.
    // ES: TEMPERATURA ACTUAL — Convertir desde el Celsius nativo de la API.
    // --------------------------------------------------------
    const tempC = current.temperature_2m;
    const tempF = (tempC * 9 / 5) + 32;
    const tempK = tempC + 273.15;

    // --------------------------------------------------------
    // EN: DAILY HIGH/LOW — Index [1] is TODAY because `past_days: 1` makes index [0] = yesterday.
    // ES: MÁXIMA/MÍNIMA DIARIA — Índice [1] es HOY porque `past_days: 1` hace que índice [0] = ayer.
    // --------------------------------------------------------
    const maxC = daily?.temperature_2m_max?.[1];
    const minC = daily?.temperature_2m_min?.[1];

    /**
     * EN: Safely formats a Celsius value to a rounded degree string. Returns '' on undefined.
     * ES: Formatea de forma segura un valor Celsius a una cadena de grados redondeada. Retorna '' si es undefined.
     */
    const getDailyString = (degC) => {
        if (degC === undefined) return '';
        return Math.round(degC) + '°';
    };

    // EN: Derive High/Low in Fahrenheit and Kelvin from the Celsius values.
    // ES: Deriva el Máx/Mín en Fahrenheit y Kelvin a partir de los valores en Celsius.
    const maxF = maxC !== undefined ? (maxC * 9 / 5) + 32 : null;
    const minF = minC !== undefined ? (minC * 9 / 5) + 32 : null;
    const maxK = maxC !== undefined ? maxC + 273.15 : null;
    const minK = minC !== undefined ? minC + 273.15 : null;

    // --------------------------------------------------------
    // EN: WIND — Source is km/h; convert to mph for dual display.
    // ES: VIENTO — La fuente es km/h; convertir a mph para visualización dual.
    // --------------------------------------------------------
    const windKmh = current.wind_speed_10m;
    const windMph = windKmh * 0.621371;

    // --------------------------------------------------------
    // EN: FEELS LIKE — Apparent temperature; also shown in both C and F.
    // ES: SENSACIÓN TÉRMICA — Temperatura aparente; también mostrada en C y F.
    // --------------------------------------------------------
    const feelsLikeC = current.apparent_temperature;
    const feelsLikeF = (feelsLikeC * 9 / 5) + 32;

    // --------------------------------------------------------
    // EN: DANGER ALERT — Checks for severe weather codes that warrant a visible banner.
    //     Codes: 71/73/75/77/85/86 = Snow & Ice | 95/96/99 = Thunderstorm
    // ES: ALERTA DE PELIGRO — Verifica códigos climáticos severos que justifican un banner visible.
    //     Códigos: 71/73/75/77/85/86 = Nieve y Hielo | 95/96/99 = Tormenta Eléctrica
    // --------------------------------------------------------
    const dangerCodes = [71, 73, 75, 77, 85, 86, 95, 96, 99];
    const isDanger = dangerCodes.includes(current.weather_code);

    // EN: Choose the alert title based on the specific danger code group.
    // ES: Elige el título de la alerta según el grupo de código de peligro específico.
    let alertTitle = 'Winter Storm Warning / Alerta de Tormenta Invernal';
    if ([95, 96, 99].includes(current.weather_code)) {
        alertTitle = 'Severe Thunderstorm Warning / Alerta de Tormenta Eléctrica Severa';
    }

    return (
        <div className={`glass-card relative overflow-hidden p-4 md:p-8 ${isDanger ? 'border-red-500/50' : ''}`}>

            {/* EN: DANGER BANNER — Fixed top bar shown only for severe weather codes.
                ES: BANNER DE PELIGRO — Barra superior fija mostrada solo para códigos climáticos severos. */}
            {isDanger && (
                <div className="absolute top-0 left-0 w-full bg-red-900/40 border-b border-red-500/30 p-2 flex items-center justify-center gap-2 animate-pulse">
                    <span className="text-red-200 font-bold uppercase tracking-widest text-xs">⚠️ {alertTitle}</span>
                </div>
            )}

            {/* EN: HEADER ROW — Location name / region / time / feels like stats.
                ES: FILA DE ENCABEZADO — Nombre de ubicación / región / hora / sensación térmica. */}
            <div className={`flex justify-between items-start mb-6 ${isDanger ? 'mt-8' : ''}`}>
                <div>
                    <h2 className="text-white font-bold text-2xl md:text-5xl tracking-tight leading-none">{city.name}</h2>
                    <p className="text-cyan uppercase tracking-widest text-[10px] md:text-sm font-bold mt-1 max-w-[200px] md:max-w-none leading-tight">
                        {city.admin1}, {city.country}
                    </p>

                    {/* EN: Timestamp and "Feels Like" sub-row
                        ES: Fila secundaria con hora y sensación térmica */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-white/60 text-[11px] md:text-sm font-mono leading-none">
                        <p className="text-white/80">
                            {new Date(current.time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', weekday: 'short' })}
                        </p>
                        <span className="opacity-20 hidden md:inline">|</span>
                        <p className="w-full md:w-auto mt-1 md:mt-0">
                            {t?.feels_like || 'Feels Like'}:
                            {' '}<span className="text-cyan font-bold">{Math.round(feelsLikeC)}°C</span>
                            {' '}<span className="opacity-20">|</span>
                            {' '}<span className="text-[#FF6B6B] font-bold">{Math.round(feelsLikeF)}°F</span>
                        </p>
                    </div>
                </div>

                {/* EN: SECONDARY STATS (Wind & Humidity) — right-aligned mini-cards.
                    ES: ESTADÍSTICAS SECUNDARIAS (Viento y Humedad) — mini-tarjetas alineadas a la derecha. */}
                <div className="flex flex-col items-end text-[11px] md:text-sm text-white/80 gap-1.5 mt-1">
                    {/* Wind / Viento */}
                    <div className="flex items-center gap-2 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                        <Wind size={12} className="md:w-[14px] md:h-[14px] text-cyan" />
                        <div className="flex flex-col items-start leading-none gap-1 text-[9px] md:text-[11px]">
                            <span><span className="font-bold text-white">{Math.round(windKmh)}</span> <span className="opacity-70 text-[8px] md:text-[10px]">km/h</span></span>
                            <span><span className="font-bold text-white">{Math.round(windMph)}</span> <span className="opacity-70 text-[8px] md:text-[10px]">mph</span></span>
                        </div>
                    </div>
                    {/* Humidity / Humedad */}
                    <div className="flex items-center gap-2 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                        <Droplets size={12} className="md:w-[14px] md:h-[14px] text-cyan" />
                        <span>{current.relative_humidity_2m}%</span>
                    </div>
                </div>
            </div>

            {/* --------------------------------------------------------
                EN: TRIPLE-CHECK DISPLAY — The centerpiece of the app.
                    Shows current temperature in all 3 unit systems.
                    On mobile uses smaller text and a column layout.
                    On desktop uses giant typography in a row layout.
                ES: DISPLAY TRIPLE-CHECK — La pieza central de la app.
                    Muestra la temperatura actual en los 3 sistemas de unidades.
                    En móvil usa texto más pequeño y diseño en columna.
                    En escritorio usa tipografía gigante en diseño de fila.
                -------------------------------------------------------- */}
            <div className="triple-check-container flex flex-col md:flex-row justify-between items-center gap-6 mt-4 md:mt-0">

                {/* EN: Celsius Block (Cyan) / ES: Bloque de Celsius (Cian) */}
                <div className="temp-unit-block flex flex-col items-center">
                    <span className="text-3xl md:text-8xl font-bold text-cyan tracking-tighter">
                        {Math.round(tempC)}°
                    </span>
                    <span className="text-cyan text-[10px] md:text-sm font-bold tracking-widest mt-1">{t?.celsius?.toUpperCase() || 'CELSIUS'}</span>
                    {maxC !== undefined && (
                        <div className="daily-stat flex gap-2 text-sm md:text-lg font-mono font-bold mt-1">
                            <span style={{ color: '#ff6b6b' }}>H:{getDailyString(maxC)}</span>
                            <span style={{ color: '#5BC0DE' }}>L:{getDailyString(minC)}</span>
                        </div>
                    )}
                </div>

                {/* EN: Vertical divider — hidden on mobile / ES: Divisor vertical — oculto en móvil */}
                <div className="hidden md:block w-px h-24 bg-white/10"></div>

                {/* EN: Fahrenheit Block (White)
                    NOTE: Uses inline style for white color to avoid CSS conflicts with the
                    red High (H:) indicator, as both would otherwise match a `.text-white` rule.
                    ES: Bloque de Fahrenheit (Blanco)
                    NOTA: Usa estilo en línea para color blanco para evitar conflictos CSS con
                    el indicador rojo de Máxima (H:), ya que ambos coincidirían con la regla `.text-white`. */}
                <div className="temp-unit-block flex flex-col items-center">
                    <span className="text-3xl md:text-8xl font-bold tracking-tighter" style={{ color: '#FFFFFF' }}>
                        {Math.round(tempF)}°
                    </span>
                    <span className="text-[10px] md:text-sm font-bold tracking-widest mt-1" style={{ color: '#FFFFFF' }}>{t?.fahrenheit?.toUpperCase() || 'FAHRENHEIT'}</span>
                    {maxF !== null && (
                        <div className="daily-stat flex gap-2 text-sm md:text-lg font-mono font-bold mt-1">
                            <span style={{ color: '#ff6b6b' }}>H:{getDailyString(maxF)}</span>
                            <span style={{ color: '#5BC0DE' }}>L:{getDailyString(minF)}</span>
                        </div>
                    )}
                </div>

                {/* EN: Vertical divider — hidden on mobile / ES: Divisor vertical — oculto en móvil */}
                <div className="hidden md:block w-px h-24 bg-white/10"></div>

                {/* EN: Kelvin Block (Amber)
                    NOTE: Uses inline style (#FBBF24) to enforce Amber color, giving Kelvin
                    a distinct "scientific" visual identity consistent with the chart.
                    ES: Bloque de Kelvin (Ámbar)
                    NOTA: Usa estilo en línea (#FBBF24) para forzar el color ámbar, dándole a Kelvin
                    una identidad visual "científica" distintiva consistente con la gráfica. */}
                <div className="temp-unit-block flex flex-col items-center">
                    <span className="text-3xl md:text-8xl font-bold tracking-tighter" style={{ color: '#FBBF24' }}>
                        {Math.round(tempK)}
                    </span>
                    <span className="text-[10px] md:text-sm font-bold tracking-widest mt-1" style={{ color: '#FBBF24' }}>{t?.kelvin?.toUpperCase() || 'KELVIN'}</span>
                    {maxK !== null && (
                        <div className="daily-stat flex gap-2 text-sm md:text-lg font-mono font-bold mt-1">
                            <span style={{ color: '#ff6b6b' }}>H:{getDailyString(maxK)}</span>
                            <span style={{ color: '#5BC0DE' }}>L:{getDailyString(minK)}</span>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
