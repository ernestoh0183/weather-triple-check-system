/**
 * SearchBar.jsx — Mobile-First Accessible Geocoding & GPS Search Bar
 * ============================================================
 * - 16px input font-size prevents automatic zoom on iOS Safari
 * - 44x44px touch targets for Clear and GPS buttons
 * - Outside pointerdown & Escape close dropdown reliably
 * - Full keyboard navigation (ArrowUp/ArrowDown/Enter/Escape)
 */

import { useState, useRef, useEffect } from 'react';
import { Search, MapPin, History, X, Loader2 } from 'lucide-react';
import { formatCountryName } from '../utils/i18n';

export function SearchBar({ onSearch, onSelect, onLocate, locating, recentLocations, lang, t }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const wrapperRef = useRef(null);
    const inputRef = useRef(null);

    const activeList = query.trim().length >= 2 ? results : recentLocations;

    useEffect(() => {
        const clean = query.trim();
        if (clean.length < 2) {
            return undefined;
        }

        let cancelled = false;
        const timer = setTimeout(async () => {
            setSearching(true);
            const data = await onSearch(clean, lang);
            if (!cancelled) {
                setResults(data);
                setHasSearched(true);
                setSearching(false);
                setHighlightedIndex(-1);
                setIsOpen(true);
            }
        }, 350);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [query, lang, onSearch]);

    const handleQueryChange = (nextVal) => {
        setQuery(nextVal);
        if (nextVal.trim().length < 2) {
            setResults([]);
            setHasSearched(false);
            setSearching(false);
            setHighlightedIndex(-1);
        }
    };

    // Close dropdown on outside tap/click
    useEffect(() => {
        const handleOutsidePointer = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('pointerdown', handleOutsidePointer);
        return () => document.removeEventListener('pointerdown', handleOutsidePointer);
    }, []);

    const handleSelectCity = (city) => {
        onSelect(city);
        setIsOpen(false);
        setQuery('');
        setResults([]);
        setHasSearched(false);
        setHighlightedIndex(-1);
        inputRef.current?.blur();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            setIsOpen(false);
            return;
        }
        if (!isOpen || activeList.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightedIndex((prev) => (prev + 1) % activeList.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightedIndex((prev) => (prev - 1 + activeList.length) % activeList.length);
        } else if (e.key === 'Enter' && highlightedIndex >= 0 && activeList[highlightedIndex]) {
            e.preventDefault();
            handleSelectCity(activeList[highlightedIndex]);
        }
    };

    const showDropdown =
        isOpen &&
        (searching ||
            results.length > 0 ||
            (query.trim().length >= 2 && hasSearched) ||
            (query.trim().length < 2 && recentLocations.length > 0));

    return (
        <div className="relative w-full max-w-2xl mx-auto z-40" ref={wrapperRef}>
            <div className="relative flex items-center bg-[#071533]/85 backdrop-blur-xl border border-sky-400/35 focus-within:border-sky-400 focus-within:shadow-[0_0_20px_rgba(56,189,248,0.22)] rounded-2xl transition-all">
                <Search
                    size={18}
                    aria-hidden="true"
                    className="ml-4 text-sky-400 shrink-0 pointer-events-none"
                />

                <input
                    ref={inputRef}
                    type="search"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={showDropdown}
                    aria-controls="city-search-listbox"
                    aria-label={t.search_label}
                    value={query}
                    onChange={(e) => handleQueryChange(e.target.value)}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                    placeholder={t.search_placeholder}
                    className="w-full min-h-[48px] bg-transparent border-0 text-base text-white placeholder:text-slate-400 px-3 py-2.5 outline-none [&::-webkit-search-cancel-button]:hidden"
                />

                {query.length > 0 && (
                    <button
                        type="button"
                        onClick={() => {
                            setQuery('');
                            setResults([]);
                            setHasSearched(false);
                            inputRef.current?.focus();
                        }}
                        aria-label={t.clear_search}
                        title={t.clear_search}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-slate-300 hover:text-white rounded-xl transition-colors cursor-pointer shrink-0"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                )}

                <button
                    type="button"
                    onClick={() => {
                        setIsOpen(false);
                        onLocate();
                    }}
                    disabled={locating}
                    aria-label={t.use_my_location}
                    title={t.use_my_location}
                    className="min-h-[44px] min-w-[44px] mr-1 inline-flex items-center justify-center rounded-xl text-sky-300 hover:text-white hover:bg-sky-400/15 disabled:opacity-60 transition-colors cursor-pointer shrink-0"
                >
                    {locating ? (
                        <Loader2 size={20} className="animate-spin" aria-hidden="true" />
                    ) : (
                        <MapPin size={20} aria-hidden="true" />
                    )}
                </button>
            </div>

            {showDropdown && (
                <div
                    id="city-search-listbox"
                    role="listbox"
                    className="absolute left-0 right-0 mt-2 rounded-2xl bg-[#07132b]/95 backdrop-blur-xl border border-sky-400/30 shadow-2xl overflow-hidden z-40"
                >
                    {searching && (
                        <div className="px-4 py-3.5 flex items-center gap-2.5 text-sm text-sky-300">
                            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                            <span>{t.searching}</span>
                        </div>
                    )}

                    {!searching && results.length > 0 && (
                        <div>
                            <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-sky-300 bg-white/5">
                                {t.search_results}
                            </div>
                            {results.map((city, idx) => {
                                const localizedCountry = formatCountryName(city.country_code, city.country, lang);
                                const subtitle = [city.admin1, localizedCountry, city.postcodes?.[0]]
                                    .filter(Boolean)
                                    .join(', ');
                                return (
                                    <button
                                        key={city.id}
                                        type="button"
                                        role="option"
                                        aria-selected={idx === highlightedIndex}
                                        onClick={() => handleSelectCity(city)}
                                        className={`w-full min-h-[48px] px-4 py-2.5 flex items-center gap-3 text-left border-t border-white/5 transition-colors cursor-pointer ${
                                            idx === highlightedIndex ? 'bg-sky-400/15' : 'hover:bg-white/10'
                                        }`}
                                    >
                                        <MapPin size={16} className="text-sky-400 shrink-0" aria-hidden="true" />
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-sm font-bold text-white truncate">{city.name}</span>
                                            {subtitle && (
                                                <span className="text-xs text-slate-300 truncate">{subtitle}</span>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {!searching && query.trim().length >= 2 && hasSearched && results.length === 0 && (
                        <div className="px-4 py-4 text-sm text-slate-300 text-center">
                            {t.no_results}
                        </div>
                    )}

                    {!searching && query.trim().length < 2 && results.length === 0 && recentLocations.length > 0 && (
                        <div>
                            <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-sky-300 bg-white/5 flex items-center gap-2">
                                <History size={13} aria-hidden="true" />
                                <span>{t.recent_locations}</span>
                            </div>
                            {recentLocations.map((city, idx) => {
                                const sub = [city.admin1, city.country_code || city.country]
                                    .filter(Boolean)
                                    .join(', ');
                                return (
                                    <button
                                        key={`hist-${city.id}`}
                                        type="button"
                                        role="option"
                                        aria-selected={idx === highlightedIndex}
                                        onClick={() => handleSelectCity(city)}
                                        className={`w-full min-h-[46px] px-4 py-2.5 flex items-center justify-between gap-3 text-left border-t border-white/5 transition-colors cursor-pointer ${
                                            idx === highlightedIndex ? 'bg-sky-400/15' : 'hover:bg-white/10'
                                        }`}
                                    >
                                        <span className="text-sm font-semibold text-white truncate">{city.name}</span>
                                        {sub && <span className="text-xs text-slate-300 shrink-0">{sub}</span>}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
