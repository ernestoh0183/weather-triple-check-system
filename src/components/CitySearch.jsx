import { useState, useEffect, useRef } from 'react';
import { Search, Star, MapPin } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { useLanguage } from '../context/LanguageContext';

export function CitySearch() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const { searchCity, loadCity, addFavorite, favorites } = useWeather();
    const { t } = useLanguage();
    const searchRef = useRef(null);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(async () => {
            // Support ZIP codes (5 digits) or city names >= 2 chars
            const isZip = /^\d{5}$/.test(query);
            if (query.length >= 2 || isZip) {
                try {
                    const data = await searchCity(query);
                    setResults(data || []);
                    if ((data && data.length > 0) || query.length > 0) setShowDropdown(true);
                } catch (e) {
                    console.error(e);
                }
            } else {
                setResults([]);
                setShowDropdown(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [query]);

    // Click outside to close
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (city) => {
        loadCity(city);
        setQuery('');
        setResults([]);
        setShowDropdown(false);
    };

    return (
        <div className="relative w-full" ref={searchRef} style={{ zIndex: 50, marginBottom: '2rem' }}>
            <div className="relative flex items-center">
                <Search className="text-accent" size={20} style={{ position: 'absolute', left: '1rem', zIndex: 10 }} />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('searchPlaceholder')} // Supports ZIP "20850" or Name "Silver Spring"
                    className="input-glass"
                    onFocus={() => {
                        if (results.length > 0) setShowDropdown(true);
                    }}
                />
            </div>

            {showDropdown && (
                <div className="glass-panel" style={{ position: 'absolute', top: '120%', padding: '0', overflow: 'hidden', borderRadius: '12px', zIndex: 100, background: '#00102b', border: '1px solid rgba(91,192,222,0.3)' }}>
                    <div className="flex flex-col">
                        {/* Use Current Location Option */}
                        <button
                            onClick={() => {
                                if (navigator.geolocation) {
                                    navigator.geolocation.getCurrentPosition((pos) => {
                                        // Fetch weather directly for these coords
                                        loadCity({
                                            id: 'current-loc',
                                            name: 'Your Location',
                                            latitude: pos.coords.latitude,
                                            longitude: pos.coords.longitude,
                                            country: ''
                                        });
                                        setShowDropdown(false);
                                        setQuery('');
                                    });
                                }
                            }}
                            className="w-full text-left hover:bg-white/5 transition-colors"
                            style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                        >
                            <MapPin size={16} className="text-accent" fill="currentColor" />
                            <span className="font-bold text-sm">Use Current Location</span>
                        </button>

                        {/* Results List */}
                        {results.length > 0 && (
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                {results.map((city) => (
                                    <li key={city.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <button
                                            onClick={() => handleSelect(city)}
                                            className="w-full text-left group"
                                            style={{
                                                padding: '1rem 1.5rem',
                                                background: 'transparent',
                                                border: 'none',
                                                color: 'white',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                cursor: 'pointer',
                                            }}
                                            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(91,192,222,0.1)'}
                                            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <div className="flex flex-col gap-1">
                                                <span className="font-bold text-lg">{city.name}</span>
                                                <span className="text-xs text-muted">
                                                    {city.admin1 ? `${city.admin1}, ` : ''}{city.country}
                                                    {city.postcodes ? ` (${city.postcodes[0]})` : ''}
                                                </span>
                                            </div>

                                            <div
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    addFavorite(city);
                                                }}
                                                className="p-2 rounded-full hover:bg-white/10"
                                            >
                                                <Star size={18}
                                                    fill={favorites.some(f => f.id === city.id) ? "#F59E0B" : "none"}
                                                    color={favorites.some(f => f.id === city.id) ? "#F59E0B" : "rgba(255,255,255,0.3)"}
                                                />
                                            </div>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
