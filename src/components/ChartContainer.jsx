import { useState, useMemo } from 'react';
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
import { Line } from 'react-chartjs-2';
import { toFahrenheit, toKelvin } from '../services/weatherApi';
import { useLanguage } from '../context/LanguageContext';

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

export function ChartContainer({ data }) {
    const [hours, setHours] = useState(24);
    const { t } = useLanguage();

    if (!data || !data.hourly) return null;

    const chartData = useMemo(() => {
        // Slice data based on hours
        const times = data.hourly.time.slice(0, hours);
        const tempsC = data.hourly.temperature_2m.slice(0, hours);
        const tempsF = tempsC.map(toFahrenheit);
        const tempsK = tempsC.map(toKelvin);

        return {
            labels: times.map(time => {
                const d = new Date(time);
                return d.getHours().toString().padStart(2, '0') + ':00';
            }),
            datasets: [
                {
                    label: 'Celsius (°C)',
                    data: tempsC,
                    borderColor: '#5BC0DE',
                    backgroundColor: 'rgba(91, 192, 222, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    pointHoverRadius: 4,
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Fahrenheit (°F)',
                    data: tempsF,
                    borderColor: '#FFFFFF',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    pointRadius: 0,
                    pointHoverRadius: 4,
                    tension: 0.4,
                    borderDash: [5, 5]
                },
                {
                    label: 'Kelvin (K)',
                    data: tempsK,
                    borderColor: '#F59E0B',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    pointRadius: 0,
                    pointHoverRadius: 4,
                    tension: 0.4
                }
            ]
        };
    }, [data, hours]);

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: 'rgba(255,255,255,0.7)',
                    usePointStyle: true,
                    font: { family: 'Inter', size: 10 }
                }
            },
            tooltip: {
                mode: 'index',
                intersect: false,
                backgroundColor: 'rgba(0,0,0,0.8)',
                titleColor: '#5BC0DE',
                bodyColor: '#fff',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 10 } }
            },
            y: {
                display: false // Hide y-axis for cleaner look, tooltip is enough
            }
        },
        interaction: {
            mode: 'nearest',
            axis: 'x',
            intersect: false
        }
    };

    return (
        <div className="glass-panel" style={{ marginTop: '0' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1rem' }}>
                <h3 className="section-title" style={{ margin: 0 }}>
                    {t('forecast')}
                </h3>

                {/* Button Controls */}
                <div className="range-controls">
                    {[6, 12, 24, 48].map((h) => (
                        <button
                            key={h}
                            onClick={() => setHours(h)}
                            className={`range-btn ${hours === h ? 'active' : ''}`}
                        >
                            {h}h
                        </button>
                    ))}
                </div>
            </div>

            <div style={{ height: '300px', width: '100%', position: 'relative' }}>
                <Line options={options} data={chartData} />
            </div>
        </div>
    );
}
