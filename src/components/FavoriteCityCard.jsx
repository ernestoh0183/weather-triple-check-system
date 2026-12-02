/**
 * FavoriteCityCard.jsx — Touch-First Recent Location Pill
 */

import { X, Loader2 } from 'lucide-react';
import { formatTripleTemp } from '../utils/weatherMath';
import { getWeatherStatus } from '../utils/weatherCodes';

export function FavoriteCityCard({ city, weather, isActive, lang, t, onSelect, onRemove }) {
    const tempVal = weather?.temperature_2m ?? weather?.temperature;
    const codeVal = weather?.weather_code ?? weather?.weathercode;
    const isDayVal = weather?.is_day ?? 1;

    const temps = weather ? formatTripleTemp(tempVal) : null;
    const status = weather ? getWeatherStatus(codeVal, isDayVal, lang) : null;

    return (
        <div
            className={`inline-flex items-center rounded-2xl border backdrop-blur-md transition-all shadow-md ${
                isActive
                    ? 'bg-sky-500/20 border-sky-400/75 shadow-[0_0_16px_rgba(56,189,248,0.22)]'
                    : 'bg-slate-900/70 border-white/15 hover:border-sky-400/50'
            }`}
        >
            <button
                type="button"
                onClick={() => onSelect(city)}
                className="min-h-[44px] flex items-center gap-2.5 pl-3 pr-1.5 py-1.5 text-left cursor-pointer rounded-l-2xl"
            >
                <span
                    className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-sm shrink-0"
                    aria-hidden="true"
                >
                    {weather ? status.icon : <Loader2 size={14} className="animate-spin text-sky-300" />}
                </span>

                <span className="flex flex-col leading-tight">
                    <span className="text-white font-bold text-xs sm:text-sm truncate max-w-[120px]">
                        {city.name}
                    </span>
                    {temps ? (
                        <span className="flex items-center gap-1 text-[11px] font-mono-tech font-bold mt-0.5 whitespace-nowrap">
                            <span className="text-sky-300">{temps.formatted.c}</span>
                            <span className="text-slate-500" aria-hidden="true">|</span>
                            <span className="text-slate-100">{temps.formatted.f}</span>
                            <span className="text-slate-500" aria-hidden="true">|</span>
                            <span className="text-amber-300">{temps.formatted.k}</span>
                        </span>
                    ) : (
                        <span className="text-slate-400 text-[11px] mt-0.5">...</span>
                    )}
                </span>
            </button>

            <button
                type="button"
                onClick={() => onRemove(city.id)}
                aria-label={`${t.remove_favorite}: ${city.name}`}
                title={t.remove_favorite}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-slate-300 hover:text-rose-300 hover:bg-rose-500/15 rounded-r-2xl transition-colors cursor-pointer"
            >
                <X size={15} aria-hidden="true" />
            </button>
        </div>
    );
}
