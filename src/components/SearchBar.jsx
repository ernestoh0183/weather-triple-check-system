import { useState, useRef, useEffect } from 'react';
import { Search, MapPin, History } from 'lucide-react';

/**
 * SearchBar Component
 * Handles city search and geolocation input.
 * Features:
 * - Debounced API search
 * - Dropdown with API results and Search History
 * - Geolocation button
 */
export function SearchBar({ onSearch, onSelect, recentLocations, t }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);

    // Debounce search input to avoid spamming the API
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.length >= 2) {
                const data = await onSearch(query);
                setResults(data);
                setIsOpen(true);
            } else {
                setResults([]);
            }
        }, 400);
        return () => clearTimeout(timer);
    }, [query, onSearch]);

    return (
        <div className="glass-input-wrapper" ref={wrapperRef}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search className="search-icon" size={18} />
                <input
                    type="text"
                    className="glass-input h-10 py-1.5 text-sm placeholder:text-sm"
                    placeholder={t?.search_placeholder || "Address, City or Zip Code"}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsOpen(true)}
                    style={{ paddingRight: '3.5rem' }} // Make space for location button
                />

                {/* GEOLOCATION BUTTON */}
                <button
                    onClick={() => {
                        if (navigator.geolocation) {
                            navigator.geolocation.getCurrentPosition(
                                (pos) => onSelect({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
                                (err) => console.error(err)
                            );
                        }
                    }}
                    className="absolute right-2 p-2 text-cyan hover:text-white transition-colors hover:bg-white/10 rounded-full"
                    title="Use my location"
                >
                    <MapPin size={20} />
                </button>
            </div>

            {/* RESULTS DROPDOWN */}
            {isOpen && (
                <div className="search-dropdown">

                    {/* API Search Results */}
                    {results.length > 0 && (
                        <div>
                            <div className="search-section-title">Search Results</div>
                            {results.map(city => (
                                <button
                                    key={city.id}
                                    onClick={() => {
                                        onSelect(city);
                                        setIsOpen(false);
                                        setQuery(''); // Clear after select
                                    }}
                                    className="search-result-item"
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <MapPin size={16} className="text-cyan" />
                                        <div className="search-result-info">
                                            <span className="search-result-name">{city.name}</span>
                                            <span className="search-result-sub">{city.admin1}, {city.country}</span>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Recent History (Fallback if no results) */}
                    {results.length === 0 && recentLocations.length > 0 && (
                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                            <div className="search-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <History size={12} /> Recent Locations
                            </div>
                            {recentLocations.map(city => (
                                <button
                                    key={`hist-${city.id}`}
                                    onClick={() => {
                                        onSelect(city);
                                        setIsOpen(false);
                                    }}
                                    className="search-result-item"
                                >
                                    <span style={{ fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>{city.name}</span>
                                    <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>{city.country_code}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
