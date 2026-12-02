/**
 * FavoritesGrid.jsx — Parallel-Loaded Recent Cities Strip
 */

import { useState, useEffect } from 'react';
import { getWeather } from '../services/weatherApi';
import { FavoriteCityCard } from './FavoriteCityCard';

export function FavoritesGrid({ locations = [], activeCityId, lang, t, onSelect, onRemove }) {
    const [favWeather, setFavWeather] = useState({});

    useEffect(() => {
        if (locations.length === 0) return undefined;
        let cancelled = false;

        const fetchFavWeather = async () => {
            const settled = await Promise.allSettled(
                locations.map(async (city) => {
                    const data = await getWeather(city.latitude, city.longitude);
                    return { id: city.id, current: data?.current || null };
                })
            );
            if (cancelled) return;
            const nextMap = {};
            settled.forEach((res) => {
                if (res.status === 'fulfilled' && res.value.current) {
                    nextMap[res.value.id] = res.value.current;
                }
            });
            setFavWeather(nextMap);
        };

        fetchFavWeather();
        return () => {
            cancelled = true;
        };
    }, [locations]);

    if (locations.length === 0) return null;

    return (
        <section aria-label={t.recent_locations} className="w-full animate-fade-in">
            <div className="flex flex-nowrap overflow-x-auto gap-2.5 pb-1 justify-start md:justify-center no-scrollbar">
                {locations.map((city) => (
                    <div key={city.id} className="shrink-0">
                        <FavoriteCityCard
                            city={city}
                            weather={favWeather[city.id]}
                            isActive={city.id === activeCityId}
                            lang={lang}
                            t={t}
                            onSelect={onSelect}
                            onRemove={onRemove}
                        />
                    </div>
                ))}
            </div>
        </section>
    );
}
