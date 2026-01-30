import { useState, useEffect } from 'react';
import { getWeather } from '../services/weatherApi';
import { FavoriteCityCard } from './FavoriteCityCard';

/**
 * FavoritesGrid Component
 * Displays a list of saved favorite cities.
 * Fetches current weather for each favorite city on mount.
 */
export function FavoritesGrid({ locations = [], onSelect, onRemove }) {
    // Local state to hold the 'live' weather snap for each favorite city
    const [favWeather, setFavWeather] = useState({});

    // Fetch weather for all favorites whenever the list changes
    useEffect(() => {
        const fetchFavWeather = async () => {
            const newData = {};
            for (const city of locations) {
                try {
                    // We only need the current weather for the card preview
                    const data = await getWeather(city.latitude, city.longitude);
                    if (data && data.current) {
                        newData[city.id] = data.current;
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
            {/* Horizontal Scroll Container (Carousel) */}
            <div className="flex flex-nowrap overflow-x-auto gap-3 pb-2 max-w-full no-scrollbar">
                {locations.map((city) => (
                    <div key={city.id} className="flex-shrink-0 min-w-max">
                        <FavoriteCityCard
                            key={city.id}
                            city={city}
                            weather={favWeather[city.id]}
                            onSelect={onSelect}
                            onRemove={onRemove}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
