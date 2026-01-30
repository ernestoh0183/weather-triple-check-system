import { getWeatherStatus } from '../utils/weatherCodes';

/**
 * WeeklyForecast Component
 * Renders a horizontal scrolling or grid list of the nex 7 days.
 * Includes:
 * - Day Name & Date
 * - Weather Icon
 * - Precipitation Probability
 * - High/Low temps in all 3 units
 */
export function WeeklyForecast({ daily, t }) {
    if (!daily || !daily.time) return null;

    // Process data for 7 days (Skip index 0 which is Yesterday due to past_days: 1)
    // The API request includes yesterday to ensure time-zone continuity, but we display from Today onwards.
    const days = daily.time.slice(1).map((dateStr, idx) => {
        const i = idx + 1; // Offset index to match original arrays

        const date = new Date(dateStr + 'T00:00');
        // Format: "Mon 1/26/26" or "Today (Sat) 1/24/26"

        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const numericDate = date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit' });

        let label = `${dayName} ${numericDate}`;
        if (idx === 0) label = `Today (${dayName}) ${numericDate}`; // idx 0 of the SLICED array is Today

        // Celsius (rounded)
        const maxC = Math.round(daily.temperature_2m_max[i]);
        const minC = Math.round(daily.temperature_2m_min[i]);

        // Fahrenheit
        const maxF = Math.round((maxC * 9 / 5) + 32);
        const minF = Math.round((minC * 9 / 5) + 32);

        // Kelvin
        const maxK = Math.round(maxC + 273.15);
        const minK = Math.round(minC + 273.15);

        const code = daily.weathercode[i];
        const status = getWeatherStatus(code);
        const precipProb = daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : 0;

        // Smart Precip Icon Logic
        // Changes icon based on weather code (Snow vs Rain vs Thunder)
        let precipIcon = '💧';
        if ([71, 73, 75, 77, 85, 86].includes(code)) precipIcon = '❄️';
        if ([95, 96, 99].includes(code)) precipIcon = '⚡';

        return { label, maxC, minC, maxF, minF, maxK, minK, status, precipProb, precipIcon };
    });

    return (
        <div className="w-full mt-12">
            <h3 className="text-cyan text-xs font-bold uppercase tracking-widest mb-4">{t?.seven_day || "7-Day Triple-Check"}</h3>

            {/* CARD GRID CONTAINER: Horizontal scroll on mobile, grid on desktop */}
            <div
                className="flex gap-4 pb-2 no-scrollbar md:grid md:grid-cols-7 md:gap-4 md:overflow-visible"
                style={{ overflowX: 'auto', minWidth: '100%' }}
            >
                {days.map((day, idx) => (
                    <div
                        key={idx}
                        className="glass-card py-3 px-1 flex flex-col items-center gap-1 rounded-xl border border-white/5 bg-white/5 md:min-w-0 flex-shrink-0 snap-center hover:bg-white/10 transition-colors"
                        style={{ minWidth: '130px' }}
                    >
                        {/* TOP: DAY */}
                        <div className="text-center">
                            <p className="text-white font-bold uppercase text-[8px]">{day.label.split(' ')[0]}</p>
                            <p className="text-white/40 text-[7.5px] font-mono whitespace-nowrap">{day.label.split(' ').slice(1).join(' ')}</p>
                        </div>

                        {/* MIDDLE: ICON & PRECIP */}
                        <div className="flex flex-col items-center gap-1 my-1">
                            <span className="text-2xl md:text-4xl drop-shadow-glow">{day.status.icon}</span>
                            {day.precipProb > 0 && (
                                <span className="text-cyan text-[7px] font-bold bg-cyan-900/30 px-1 py-0.5 rounded-full border border-cyan-500/20">
                                    {day.precipIcon} {day.precipProb}%
                                </span>
                            )}
                        </div>

                        {/* BOTTOM: TRIPLE STACK (Clean) */}
                        <div className="w-full flex flex-col gap-1 mt-auto border-t border-white/5 pt-2 text-center">

                            {/* Celsius (Cyan) */}
                            <div className="text-[8px] font-mono font-bold text-cyan tracking-tight" style={{ whiteSpace: 'nowrap' }}>
                                {day.maxC}° <span className="opacity-40 text-[8px]">/</span> <span className="opacity-70">{day.minC}°</span>
                            </div>

                            {/* Fahrenheit (White/Red) */}
                            <div className="text-[8px] font-mono font-bold tracking-tight" style={{ whiteSpace: 'nowrap', color: '#FFFFFF' }}>
                                {day.maxF}° <span className="opacity-40 text-white text-[8px]">/</span> <span className="opacity-70">{day.minF}°</span>
                            </div>

                            {/* Kelvin (Amber) */}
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
