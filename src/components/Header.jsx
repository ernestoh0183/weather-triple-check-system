import logo from '../assets/logo.jpg';
import { LanguageSelector } from './LanguageSelector';

export function Header({ lang, setLang, t }) {
    return (
        <header className="flex justify-between items-center w-full py-2">
            {/* LEFT: BRANDING */}
            <a href="https://rodrigo.us" className="flex items-center gap-3 md:gap-5 hover:opacity-80 transition-opacity">
                <img src={logo} alt="Rodrigo.us Logo" className="header-logo shadow-lg h-6 w-6 md:h-8 md:w-8 rounded-full" />
                <h1 className="text-white font-bold text-base md:text-3xl uppercase font-sans tracking-wide">
                    RODRIGO.US
                </h1>
            </a>

            {/* RIGHT: TITLE & CONTROLS */}
            <div className="flex items-center gap-6">
                {/* SYSTEM TITLE (Hidden on Mobile) */}
                <h2 className="hidden md:block text-cyan text-lg md:text-3xl font-mono tracking-widest font-bold opacity-80">
                    WEATHER TRIPLE-CHECK SYSTEM
                </h2>

                {/* I18N CUSTOM DROPDOWN */}
                <LanguageSelector lang={lang} setLang={setLang} />
            </div>
        </header>
    );
}
