import logo from '../assets/logo.jpg';
import { Globe } from 'lucide-react';

export function Header({ lang, setLang, t }) {
    return (
        <header className="flex justify-between items-center w-full py-6">
            {/* LEFT: BRANDING */}
            <div className="flex items-center gap-4">
                <img src={logo} alt="Rodrigo.us Logo" className="header-logo shadow-lg" />
                <h1 className="text-white font-bold text-xl uppercase font-sans tracking-wide">
                    RODRIGO.US
                </h1>
            </div>

            {/* RIGHT: TITLE & CONTROLS */}
            <div className="flex items-center gap-6">
                {/* SYSTEM TITLE (Hidden on Mobile) */}
                <h2 className="hidden md:block text-cyan text-sm font-mono tracking-widest font-bold opacity-80">
                    WEATHER TRIPLE-CHECK SYSTEM
                </h2>

                {/* I18N SELECTOR */}
                <div className="relative group">
                    <div
                        className="flex items-center gap-3 px-5 py-2 rounded-full cursor-pointer transition-all shadow-lg"
                        style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.15)',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255, 255, 255, 0.2)'
                        }}
                    >
                        <Globe size={16} className="text-cyan group-hover:text-white transition-colors" />
                        <select
                            className="bg-transparent text-white text-xs font-bold outline-none cursor-pointer uppercase appearance-none pl-1 pr-4"
                            value={lang}
                            onChange={(e) => setLang(e.target.value)}
                            style={{ textAlignLast: 'center' }}
                        >
                            <option value="EN" className="text-black">EN</option>
                            <option value="ES" className="text-black">ES</option>
                            <option value="FR" className="text-black">FR</option>
                            <option value="DE" className="text-black">DE</option>
                        </select>
                        {/* Custom Chevron */}
                        <div className="absolute right-4 pointer-events-none opacity-50 text-white text-[10px]">
                            ▼
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
