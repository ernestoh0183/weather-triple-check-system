import logo from '../assets/logo.jpg';
import { LanguageSelector } from './LanguageSelector';

export function Header({ lang, setLang, t }) {
    return (
        <header className="flex justify-between items-center w-full py-6">
            {/* LEFT: BRANDING */}
            <a href="https://rodrigo.us" className="flex items-center gap-4 hover:opacity-80 transition-opacity">
                <img src={logo} alt="Rodrigo.us Logo" className="header-logo shadow-lg" />
                <h1 className="text-white font-bold text-2xl uppercase font-sans tracking-wide">
                    RODRIGO.US
                </h1>
            </a>

            {/* RIGHT: TITLE & CONTROLS */}
            <div className="flex items-center gap-6">
                {/* SYSTEM TITLE (Hidden on Mobile) */}
                <h2 className="hidden md:block text-cyan text-base font-mono tracking-widest font-bold opacity-80">
                    WEATHER TRIPLE-CHECK SYSTEM
                </h2>

                {/* I18N CUSTOM DROPDOWN */}
                <LanguageSelector lang={lang} setLang={setLang} />
            </div>
        </header>
    );
}
