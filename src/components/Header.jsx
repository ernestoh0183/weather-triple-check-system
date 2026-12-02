/**
 * Header.jsx — Responsive Mobile-First Header
 */

import { RefreshCw } from 'lucide-react';
import logo from '../assets/logo.jpg';
import { LanguageSelector } from './LanguageSelector';

export function Header({ lang, setLang, t, onRefresh, canRefresh, loading }) {
    return (
        <header className="relative z-50 flex items-center justify-between gap-3 w-full py-1">
            <a
                href="https://rodrigo.us"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 sm:gap-3 no-underline text-white hover:opacity-90 transition-opacity min-h-[44px]"
            >
                <img
                    src={logo}
                    alt="Rodrigo.us Logo"
                    className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover border border-sky-400/40 shadow-md shrink-0"
                />
                <div className="flex flex-col leading-tight">
                    <span className="text-white font-extrabold text-sm sm:text-lg tracking-wide uppercase">
                        RODRIGO<span className="text-sky-400">.US</span>
                    </span>
                    <span className="text-[11px] font-mono-tech text-sky-300/90 tracking-wider uppercase sm:hidden">
                        Triple-Check™
                    </span>
                </div>
            </a>

            <div className="hidden md:flex flex-col items-center text-center pointer-events-none select-none">
                <span className="text-sky-300 font-mono-tech text-sm lg:text-base font-bold tracking-[0.22em] uppercase">
                    {t.system_title}
                </span>
                <span className="text-[11px] text-slate-300/80 tracking-widest uppercase">
                    {t.system_subtitle}
                </span>
            </div>

            <div className="flex items-center gap-2">
                {canRefresh && (
                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={loading}
                        aria-label={t.refresh}
                        title={t.refresh}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-slate-900/75 border border-sky-400/30 text-sky-300 hover:bg-slate-900 hover:border-sky-400/70 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
                    </button>
                )}
                <LanguageSelector lang={lang} setLang={setLang} t={t} />
            </div>
        </header>
    );
}
