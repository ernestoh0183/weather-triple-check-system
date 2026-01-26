import { CloudSun, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Layout({ children }) {
    const { language, toggleLanguage } = useLanguage();

    return (
        <div className="container" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', paddingBottom: '2rem' }}>
            <header className="header-wrapper animate-slide-up">
                <div className="flex items-center gap-4 header-brand">
                    {/* Logo Icon */}
                    <div className="brand-icon-wrapper">
                        <CloudSun size={32} className="text-accent" />
                    </div>

                    {/* Branding Text */}
                    <div>
                        <h1 className="text-3xl font-bold uppercase" style={{ letterSpacing: '0.2em', margin: 0 }}>
                            Rodrigo<span className="text-accent">.us</span>
                        </h1>
                    </div>
                </div>

                {/* Language Toggle */}
                <button
                    onClick={toggleLanguage}
                    className="btn-icon"
                >
                    <Globe size={18} className="text-accent" />
                    <span className="uppercase text-sm font-bold">{language}</span>
                </button>
            </header>

            <main className="w-full flex-col flex gap-6" style={{ flex: 1, position: 'relative', maxWidth: '100%', margin: '0 auto' }}>
                {children}
            </main>

            <footer className="w-full text-center text-muted text-sm animate-fade-in" style={{ marginTop: '3rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem' }}>
                <div className="flex justify-between items-center" style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <p>© {new Date().getFullYear()} RODRIGO.US | Weather Triple-Check</p>
                    <div className="flex gap-4">
                        <a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>Portfolio</a>
                        <a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>Contact</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
