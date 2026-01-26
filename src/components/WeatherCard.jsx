import { formatTemp, toMph } from '../services/weatherApi';
import { useLanguage } from '../context/LanguageContext';
import { ThermometerSun, Wind, Droplets } from 'lucide-react';

export function WeatherCard({ data }) {
    const { t } = useLanguage();

    if (!data || !data.current_weather) return null;

    const { temperature, windspeed, weathercode } = data.current_weather;
    // Note: Open-Meteo current_weather uses simple metrics. Hourly gives more.
    // We can use hourly[0] for humidity if needed, but sticking to provided current for speed.
    // Actually, we requested daily/hourly, so we can pick humidity from hourly at index 0 (closest to now).

    const currentHourIndex = 0; // Approximate for now
    const humidity = data.hourly?.relativehumidity_2m?.[currentHourIndex];

    const temps = formatTemp(temperature);

    return (
        <div className="w-full">
            <div className="flex flex-col gap-6">

                {/* City & Stats Row */}
                <div className="flex justify-between items-end border-b border-white/10 pb-6">
                    <div className="text-left">
                        <h2 className="text-4xl font-bold mb-2 text-white drop-shadow-lg">{data.cityName || 'Unknown Location'}</h2>
                        <div className="flex items-center gap-6 text-sm text-accent uppercase tracking-widest font-bold">
                            <span className="flex items-center gap-2" title="Wind Speed">
                                <Wind size={18} />
                                <span>{windspeed} km/h</span>
                                <span className="text-white/30">|</span>
                                <span>{Math.round(toMph(windspeed))} mph</span>
                            </span>
                            {humidity !== undefined && (
                                <span className="flex items-center gap-2" title="Humidity">
                                    <Droplets size={18} /> {humidity}%
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Triple-Check Display: Professional Grid */}
                <div className="flex flex-col">
                    <h3 className="text-xs uppercase tracking-widest text-muted mb-4 font-bold opacity-80 text-center">{t('tripleCheck')}</h3>

                    <div className="grid grid-cols-3 gap-4 items-center justify-center p-4 rounded-2xl bg-black/20 border border-white/5">

                        {/* Celsius */}
                        <div className="flex flex-col items-center justify-center border-r border-white/10 pr-4">
                            <span className="text-5xl font-bold text-accent drop-shadow-[0_0_15px_rgba(91,192,222,0.4)]">
                                {Math.round(temperature)}°
                            </span>
                            <span className="text-xs font-bold text-white/50 mt-1 tracking-widest">CELSIUS</span>
                        </div>

                        {/* Fahrenheit */}
                        <div className="flex flex-col items-center justify-center border-r border-white/10 pr-4">
                            <span className="text-5xl font-bold text-white drop-shadow-md">
                                {Math.round((temperature * 9 / 5) + 32)}°
                            </span>
                            <span className="text-xs font-bold text-white/50 mt-1 tracking-widest">FAHRENHEIT</span>
                        </div>

                        {/* Kelvin */}
                        <div className="flex flex-col items-center justify-center">
                            <span className="text-5xl font-bold text-amber-500 drop-shadow-[0_0_15px_rgba(245,158,11,0.4)]">
                                {Math.round(temperature + 273.15)}
                            </span>
                            <span className="text-xs font-bold text-white/50 mt-1 tracking-widest">KELVIN</span>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}
