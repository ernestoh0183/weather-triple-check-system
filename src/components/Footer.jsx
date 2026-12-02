/**
 * Footer.jsx — Localized Attribution & Engineering Credits
 */

export function Footer({ t }) {
    return (
        <footer className="w-full mt-auto border-t border-white/10 pt-6 pb-8 text-center">
            <p className="text-slate-300 text-xs sm:text-sm tracking-wide">
                &copy; {new Date().getFullYear()}{' '}
                <a
                    href="https://rodrigo.us"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-sky-300 transition-colors font-bold no-underline"
                >
                    RODRIGO.US
                </a>
                <span className="mx-2 text-slate-500" aria-hidden="true">|</span>
                <span>{t.footer_role}</span>
            </p>
            <p className="text-slate-400 text-xs mt-1.5 font-mono-tech">
                {t.footer_tech}
            </p>
        </footer>
    );
}
