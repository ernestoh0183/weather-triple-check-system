import { Line } from 'react-chartjs-2'; // Requires: npm install chart.js react-chartjs-2
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Wind, Droplets, MapPin } from 'lucide-react';

// Register ChartJS
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export function WeatherDashboard({ data, city }) {
    if (!data || !city) return null;

    const current = data.current;
    const tempC = current.temperature_2m;
    const tempF = (tempC * 9 / 5) + 32;
    const tempK = tempC + 273.15;

    // Chart Data Preparation (Next 24h)
    const hours = data.hourly.time.slice(0, 24).map(t => new Date(t).getHours() + ':00');
    const temps = data.hourly.temperature_2m.slice(0, 24);

    const chartData = {
        labels: hours,
        datasets: [
            {
                fill: true,
                label: 'Temperature (°C)',
                data: temps,
                borderColor: '#5BC0DE',
                backgroundColor: 'rgba(91, 192, 222, 0.1)',
                tension: 0.4,
                pointRadius: 2,
                pointHoverRadius: 6
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                mode: 'index',
                intersect: false,
                backgroundColor: 'rgba(0, 32, 91, 0.9)',
                titleColor: '#5BC0DE',
                bodyColor: '#fff',
                borderColor: 'rgba(91, 192, 222, 0.3)',
                borderWidth: 1
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: 'rgba(255,255,255,0.5)' }
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: 'rgba(255,255,255,0.5)' }
            }
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto animate-fade-in flex flex-col gap-6">

            {/* Top Card: Main Weather */}
            <div className="glass-panel p-6 md:p-10 relative overflow-hidden">
                {/* Glow Effects */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                <div className="flex flex-col md:flex-row justify-between items-center z-10 relative gap-8">

                    {/* Location Info */}
                    <div className="text-center md:text-left">
                        <div className="flex items-center gap-2 justify-center md:justify-start text-accent mb-2">
                            <MapPin size={20} />
                            <span className="font-semibold tracking-wider uppercase">Current Location</span>
                        </div>
                        <h2 className="text-4xl md:text-6xl font-bold text-white mb-2">{city.name}</h2>
                        <p className="text-white/60 text-lg">{city.admin1}, {city.country}</p>

                        <div className="flex gap-6 mt-6 justify-center md:justify-start text-sm font-mono text-accent">
                            <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5">
                                <Wind size={16} /> <span>{current.wind_speed_10m} km/h</span>
                            </div>
                            <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5">
                                <Droplets size={16} /> <span>{current.relative_humidity_2m}%</span>
                            </div>
                        </div>
                    </div>

                    {/* Triple Check Display */}
                    <div className="flex flex-col items-center gap-4 bg-black/20 p-6 rounded-2xl border border-white/5 backdrop-blur-sm">
                        <h3 className="text-accent text-xs font-bold uppercase tracking-[0.2em] mb-2">Triple-Check</h3>
                        <div className="grid grid-cols-1 gap-2 text-center w-48">
                            {/* Celsius */}
                            <div className="flex justify-between items-baseline border-b border-white/10 pb-2">
                                <span className="text-4xl font-bold text-[#5BC0DE]">{Math.round(tempC)}°</span>
                                <span className="text-xs text-white/40 font-bold">CELSIUS</span>
                            </div>

                            {/* Fahrenheit */}
                            <div className="flex justify-between items-baseline border-b border-white/10 pb-2">
                                <span className="text-4xl font-bold text-white">{Math.round(tempF)}°</span>
                                <span className="text-xs text-white/40 font-bold">FAHRENHEIT</span>
                            </div>

                            {/* Kelvin */}
                            <div className="flex justify-between items-baseline">
                                <span className="text-4xl font-bold text-[#F59E0B]">{Math.round(tempK)}</span>
                                <span className="text-xs text-white/40 font-bold">KELVIN</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Chart Section */}
            <div className="glass-panel p-6">
                <h3 className="text-lg font-bold text-white mb-6 pl-2 border-l-4 border-accent">24h Forecast Range</h3>
                <div className="h-[250px] w-full">
                    <Line data={chartData} options={chartOptions} />
                </div>
            </div>

        </div>
    );
}
