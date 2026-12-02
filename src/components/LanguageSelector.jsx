/**
 * LanguageSelector.jsx — Accessible Touch-Friendly Language Menu
 */

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../utils/i18n';

export function LanguageSelector({ lang, setLang, t }) {
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(() =>
        Math.max(0, SUPPORTED_LANGUAGES.findIndex((l) => l.code === lang))
    );
    const containerRef = useRef(null);

    const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];

    useEffect(() => {
        if (!isOpen) return undefined;

        const handlePointerDown = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((prev) => (prev + 1) % SUPPORTED_LANGUAGES.length);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((prev) => (prev - 1 + SUPPORTED_LANGUAGES.length) % SUPPORTED_LANGUAGES.length);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const chosen = SUPPORTED_LANGUAGES[activeIndex];
                if (chosen) {
                    setLang(chosen.code);
                    setIsOpen(false);
                }
            }
        };

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, activeIndex, setLang]);

    return (
        <div ref={containerRef} className="relative z-50">
            <button
                type="button"
                onClick={() => {
                    setActiveIndex(Math.max(0, SUPPORTED_LANGUAGES.findIndex((l) => l.code === lang)));
                    setIsOpen((prev) => !prev);
                }}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={t?.language_label || 'Select language'}
                className="min-h-[44px] min-w-[44px] inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/75 border border-sky-400/30 text-slate-100 text-xs font-bold tracking-wider hover:border-sky-400/70 hover:bg-slate-900 transition-colors cursor-pointer"
            >
                <span className="text-base leading-none" aria-hidden="true">{currentLang.flag}</span>
                <span>{currentLang.code}</span>
                {isOpen ? (
                    <ChevronUp size={15} className="text-sky-300" aria-hidden="true" />
                ) : (
                    <ChevronDown size={15} className="text-sky-300" aria-hidden="true" />
                )}
            </button>

            {isOpen && (
                <ul
                    role="listbox"
                    aria-label={t?.language_label || 'Select language'}
                    className="absolute right-0 mt-2 w-44 rounded-xl bg-[#07132b]/95 backdrop-blur-xl border border-sky-400/30 shadow-2xl overflow-hidden py-1 z-50"
                >
                    {SUPPORTED_LANGUAGES.map((item, idx) => {
                        const isSelected = item.code === lang;
                        const isHighlighted = idx === activeIndex;
                        return (
                            <li key={item.code} role="option" aria-selected={isSelected}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setLang(item.code);
                                        setIsOpen(false);
                                    }}
                                    className={`w-full min-h-[44px] px-4 py-2.5 flex items-center gap-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                                        isSelected
                                            ? 'bg-sky-400/15 text-sky-300'
                                            : isHighlighted
                                                ? 'bg-white/10 text-white'
                                                : 'text-slate-200 hover:bg-white/10'
                                    }`}
                                >
                                    <span className="text-base leading-none" aria-hidden="true">{item.flag}</span>
                                    <span className="flex-1">{item.label}</span>
                                    {isSelected && <Check size={15} className="text-sky-300" aria-hidden="true" />}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
