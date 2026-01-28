export function Footer() {
    return (
        <footer className="w-full mt-12 border-t border-white/10 pt-6 pb-8 text-center">
            <p className="text-white/60 text-sm font-sans tracking-wide">
                &copy; 2026 <a href="https://rodrigo.us" className="text-white hover:text-cyan transition-colors font-bold">RODRIGO.US</a> <span className="mx-2 text-white/20">|</span> Engineering Portfolio
            </p>
            <p className="text-white/30 text-xs mt-2 font-mono">
                Architected with React & Tailwind CSS. Powered by Open-Meteo API.
            </p>
        </footer>
    );
}
