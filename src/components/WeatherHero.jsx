import { Wind, Droplets } from 'lucide-react';

/**
 * WeatherHero Component
 * Displays the primary current weather information.
 * Features:
 * - Large temperature display in 3 units (C, F, K)
 * - Daily High/Low for each unit
 * - Wind and Humidity stats
 * - "Feels Like" temperature
 * - Alerts for severe weather codes
 */
export function WeatherHero({ current, daily, city, t }) {
    if (!current || !city) return null;

    const tempC = current.temperature_2m;
    const tempF = (tempC * 9 / 5) + 32;
    const tempK = tempC + 273.15;

    // Daily Stats (Assuming index 0 is today)
    const maxC = daily?.temperature_2m_max?.[0];
    const minC = daily?.temperature_2m_min?.[0];

    // Helper to format daily stats
    const getDailyString = (degC) => {
        if (degC === undefined) return ''; // Fallback
        return Math.round(degC) + '°';
    };

    // Calculate High/Low for other units
    const maxF = maxC !== undefined ? (maxC * 9 / 5) + 32 : null;
    const minF = minC !== undefined ? (minC * 9 / 5) + 32 : null;

    const maxK = maxC !== undefined ? maxC + 273.15 : null;
    const minK = minC !== undefined ? minC + 273.15 : null;

    // Wind Dual Units
    const windKmh = current.wind_speed_10m;
    const windMph = windKmh * 0.621371;

    // Feels Like Calculations
    const feelsLikeC = current.apparent_temperature;
    const feelsLikeF = (feelsLikeC * 9 / 5) + 32;

    // Danger Codes (Snow, Ice, Thunderstorm)
    const dangerCodes = [71, 73, 75, 77, 85, 86, 95, 96, 99];
    const isDanger = dangerCodes.includes(current.weather_code);

    // Determine Alert Title
    let alertTitle = "Winter Storm Warning"; // Default for snow
    if ([95, 96, 99].includes(current.weather_code)) alertTitle = "Severe Thunderstorm Warning";

    return (
        <div className={`glass-card relative overflow-hidden ${isDanger ? 'border-red-500/50' : ''}`}>

            {/* DANGER BANNER: Shows only for severe weather codes */}
            {isDanger && (
                <div className="absolute top-0 left-0 w-full bg-red-900/40 border-b border-red-500/30 p-2 flex items-center justify-center gap-2 animate-pulse">
                    <span className="text-red-200 font-bold uppercase tracking-widest text-xs">⚠️ {alertTitle}</span>
                </div>
            )}

            {/* Header Info: Location & Time */}
            <div className={`flex justify-between items-center mb-6 ${isDanger ? 'mt-8' : ''}`}>
                <div>
                    <h2 className="text-white font-bold" style={{ fontSize: '2rem' }}>{city.name}</h2>
                    <div className="flex items-center gap-2">
                        <p className="text-cyan uppercase tracking-widest" style={{ fontSize: '0.8rem' }}>{city.admin1}, {city.country}</p>
                        <span className="text-white/20">|</span>
                        <p className="text-white/80 text-xs font-mono">
                            {new Date(current.time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', weekday: 'short' })}
                        </p>
                    </div>

                    {/* FEELS LIKE */}
                    <p className="text-white/60 text-sm mt-1 font-mono">
                        {t?.feels_like || "Feels Like"}: <span className="text-cyan">{Math.round(feelsLikeC)}°C</span> <span className="text-white/20">|</span> <span className="text-[#FF6B6B]">{Math.round(feelsLikeF)}°F</span>
                    </p>
                </div>

                {/* Secondary Stats (Wind/Hum) */}
                <div className="flex flex-col items-end text-sm text-white" style={{ opacity: 0.7 }}>
                    <div className="flex items-center gap-2">
                        <Wind size={14} />
                        <span>{Math.round(windKmh)} km/h <span className="text-white/30">|</span> {Math.round(windMph * 10) / 10} mph</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                        <Droplets size={14} /> {current.relative_humidity_2m}%
                    </div>
                </div>
            </div>

            {/* TRIPLE-CHECK DISPLAY: The core visual feature */}
            <div className="triple-check-container">

                {/* Celsius */}
                <div className="temp-unit-block">
                    <span className="temp-giant cyan">
                        {Math.round(tempC)}°
                    </span>
                    <span className="unit-label text-cyan">{t?.celsius?.toUpperCase() || "CELSIUS"}</span>
                    {maxC !== undefined && (
                        <div className="daily-stat">
                            <span style={{ color: '#ff6b6b' }}>H:{getDailyString(maxC)}</span>
                            <span style={{ color: '#5BC0DE' }}>L:{getDailyString(minC)}</span>
                        </div>
                    )}
                </div>

                <div className="vertical-divider"></div>

                {/* Fahrenheit */}
                <div className="temp-unit-block">
                    <span className="temp-giant">
                        {Math.round(tempF)}°
                    </span>
                    <span className="unit-label text-white">{t?.fahrenheit?.toUpperCase() || "FAHRENHEIT"}</span>
                    {maxF !== undefined && (
                        <div className="daily-stat">
                            <span style={{ color: '#ff6b6b' }}>H:{getDailyString(maxF)}</span>
                            <span style={{ color: '#5BC0DE' }}>L:{getDailyString(minF)}</span>
                        </div>
                    )}
                </div>

                <div className="vertical-divider"></div>

                {/* Kelvin */}
                <div className="temp-unit-block">
                    <span className="temp-giant amber">
                        {Math.round(tempK)}
                    </span>
                    <span className="unit-label text-amber">{t?.kelvin?.toUpperCase() || "KELVIN"}</span>
                    {maxK !== undefined && (
                        <div className="daily-stat">
                            <span style={{ color: '#ff6b6b' }}>H:{getDailyString(maxK)}</span>
                            <span style={{ color: '#5BC0DE' }}>L:{getDailyString(minK)}</span>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
