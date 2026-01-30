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
        <div className={`glass-card relative overflow-hidden p-4 md:p-8 ${isDanger ? 'border-red-500/50' : ''}`}>

            {/* DANGER BANNER: Shows only for severe weather codes */}
            {isDanger && (
                <div className="absolute top-0 left-0 w-full bg-red-900/40 border-b border-red-500/30 p-2 flex items-center justify-center gap-2 animate-pulse">
                    <span className="text-red-200 font-bold uppercase tracking-widest text-xs">⚠️ {alertTitle}</span>
                </div>
            )}

            {/* Header Info: Location & Time */}
            <div className={`flex justify-between items-start mb-6 ${isDanger ? 'mt-8' : ''}`}>
                <div>
                    <h2 className="text-white font-bold text-2xl md:text-5xl tracking-tight leading-none">{city.name}</h2>
                    <p className="text-cyan uppercase tracking-widest text-[10px] md:text-sm font-bold mt-1 max-w-[200px] md:max-w-none leading-tight">
                        {city.admin1}, {city.country}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2 text-white/60 text-[11px] md:text-sm font-mono leading-none">
                        <p className="text-white/80">
                            {new Date(current.time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', weekday: 'short' })}
                        </p>
                        <span className="opacity-20 hidden md:inline">|</span>
                        <p className="w-full md:w-auto mt-1 md:mt-0">
                            {t?.feels_like || "Feels Like"}: <span className="text-cyan font-bold">{Math.round(feelsLikeC)}°C</span> <span className="opacity-20">|</span> <span className="text-[#FF6B6B] font-bold">{Math.round(feelsLikeF)}°F</span>
                        </p>
                    </div>
                </div>

                {/* Secondary Stats (Wind/Hum) - Aligned Right */}
                <div className="flex flex-col items-end text-[11px] md:text-sm text-white/80 gap-1.5 mt-1">
                    <div className="flex items-center gap-2 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                        <Wind size={12} className="md:w-[14px] md:h-[14px] text-cyan" />
                        <div className="flex flex-col items-start leading-none gap-1 text-[9px] md:text-[11px]">
                            <span><span className="font-bold text-white">{Math.round(windKmh)}</span> <span className="opacity-70 text-[8px] md:text-[10px]">km/h</span></span>
                            <span><span className="font-bold text-white">{Math.round(windMph)}</span> <span className="opacity-70 text-[8px] md:text-[10px]">mph</span></span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                        <Droplets size={12} className="md:w-[14px] md:h-[14px] text-cyan" />
                        <span>{current.relative_humidity_2m}%</span>
                    </div>
                </div>
            </div>

            {/* TRIPLE-CHECK DISPLAY: The core visual feature */}
            {/* TRIPLE-CHECK DISPLAY: The core visual feature - REDUCED SIZE FOR MOBILE */}
            <div className="triple-check-container flex flex-col md:flex-row justify-between items-center gap-6 mt-4 md:mt-0">

                {/* Celsius - Main Unit */}
                <div className="temp-unit-block flex flex-col items-center">
                    <span className="text-3xl md:text-8xl font-bold text-cyan tracking-tighter">
                        {Math.round(tempC)}°
                    </span>
                    <span className="text-cyan text-[10px] md:text-sm font-bold tracking-widest mt-1">{t?.celsius?.toUpperCase() || "CELSIUS"}</span>
                    {maxC !== undefined && (
                        <div className="daily-stat flex gap-2 text-sm md:text-lg font-mono font-bold mt-1">
                            <span style={{ color: '#ff6b6b' }}>H:{getDailyString(maxC)}</span>
                            <span style={{ color: '#5BC0DE' }}>L:{getDailyString(minC)}</span>
                        </div>
                    )}
                </div>

                <div className="hidden md:block w-px h-24 bg-white/10"></div>

                {/* 
                    Fahrenheit Display 
                    NOTE: Using inline styles (color: #FFFFFF) to enforce white text 
                    and prevent conflict with High (Red) indicators, per user request.
                */}
                <div className="temp-unit-block flex flex-col items-center">
                    <span className="text-3xl md:text-8xl font-bold tracking-tighter" style={{ color: '#FFFFFF' }}>
                        {Math.round(tempF)}°
                    </span>
                    <span className="text-[10px] md:text-sm font-bold tracking-widest mt-1" style={{ color: '#FFFFFF' }}>{t?.fahrenheit?.toUpperCase() || "FAHRENHEIT"}</span>
                    {maxF !== undefined && (
                        <div className="daily-stat flex gap-2 text-sm md:text-lg font-mono font-bold mt-1">
                            <span style={{ color: '#ff6b6b' }}>H:{getDailyString(maxF)}</span>
                            <span style={{ color: '#5BC0DE' }}>L:{getDailyString(minF)}</span>
                        </div>
                    )}
                </div>

                <div className="hidden md:block w-px h-24 bg-white/10"></div>

                {/* 
                    Kelvin Display 
                    NOTE: Forced Amber color (#FBBF24) via inline style to ensure 
                    visibility against dark background and distinct scientific look.
                */}
                <div className="temp-unit-block flex flex-col items-center">
                    <span className="text-3xl md:text-8xl font-bold tracking-tighter" style={{ color: '#FBBF24' }}>
                        {Math.round(tempK)}
                    </span>
                    <span className="text-[10px] md:text-sm font-bold tracking-widest mt-1" style={{ color: '#FBBF24' }}>{t?.kelvin?.toUpperCase() || "KELVIN"}</span>
                    {maxK !== undefined && (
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
