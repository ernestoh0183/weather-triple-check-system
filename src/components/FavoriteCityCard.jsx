import { X, Sun, Cloud, CloudRain, Snowflake, Loader2 } from 'lucide-react';
import { formatTemp } from '../services/weatherApi';

export function FavoriteCityCard({ city, weather, onSelect, onRemove }) {

    const getIcon = (code) => {
        if (code === undefined || code === null) return <Sun size={14} className="text-amber-400" />;
        if (code <= 3) return <Sun size={14} className="text-amber-400" />;
        if (code <= 48) return <Cloud size={14} className="text-gray-400" />;
        if (code <= 82) return <CloudRain size={14} className="text-blue-400" />;
        return <Snowflake size={14} className="text-white" />;
    };

    // Use correct keys from new API response (temperature_2m)
    // Fallback to legacy keys if somehow old data persists
    const tempVal = weather?.temperature_2m ?? weather?.temperature;
    const codeVal = weather?.weather_code ?? weather?.weathercode;

    const temps = weather ? formatTemp(tempVal) : null;

    return (
        <div
            onClick={() => onSelect(city)}
            className="group relative flex items-center gap-2 px-3 py-1.5 rounded-full cursor-pointer transition-all snap-center shadow-lg hover:scale-105"
            style={{
                minWidth: '100px',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)'
            }}
        >
            {/* DELETE BUTTON (Visible on Hover) */}
            <button
                className="absolute -top-1.5 -right-1.5 bg-red-500/80 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-lg"
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove(city.id);
                }}
            >
                <X size={12} />
            </button>

            {/* ICON */}
            <div className="p-1.5 bg-white/5 rounded-full">
                {weather ? getIcon(codeVal) : <Loader2 size={14} className="animate-spin text-cyan" />}
            </div>

            {/* INFO */}
            <div className="flex flex-col">
                <span className="text-white font-bold text-xs leading-tight truncate max-w-[100px]">{city.name}</span>
                {weather ? (
                    <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold mt-0.5">
                        <span className="text-cyan">{temps?.c}</span>
                        <span className="text-white/20">|</span>
                        <span className="text-white">{temps?.f}</span>
                        <span className="text-white/20">|</span>
                        <span className="text-amber">{temps?.k}</span>
                    </div>
                ) : (
                    <span className="text-white/30 text-[10px]">Loading...</span>
                )}
            </div>
        </div>
    );
}
