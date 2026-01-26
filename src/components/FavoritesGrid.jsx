import { useState, useEffect } from 'react';
import { getWeather } from '../services/weatherApi';
import { FavoriteCityCard } from './FavoriteCityCard';

export function FavoritesGrid({ locations = [], onSelect, onRemove }) {
    const [favWeather, setFavWeather] = useState({});

    useEffect(() => {
        const fetchFavWeather = async () => {
            const newData = {};
            for (const city of locations) {
                try {
                    const data = await getWeather(city.latitude, city.longitude);
                    if (data && data.current_weather) {
                        newData[city.id] = data.current_weather;
                    }
                } catch (e) {
                    console.error("Error fetching fav weather", e);
                }
            }
            setFavWeather(newData);
        };

        if (locations.length > 0) {
            fetchFavWeather();
        }
    }, [locations]);

    if (locations.length === 0) return null; // Hide if empty in standard view

    return (
        <div className="w-full flex justify-center animate-fade-in">
            <div className="flex gap-4 overflow-x-auto pb-4 px-2 snap-x lg:flex-wrap lg:justify-center hide-scrollbar max-w-full">
                {locations.map((city) => (
                    <FavoriteCityCard
                        key={city.id}
                        city={city}
                        weather={favWeather[city.id]}
                        onSelect={onSelect}
                        onRemove={onRemove}
                    />
                ))}
            </div>
        </div>
    );
}
