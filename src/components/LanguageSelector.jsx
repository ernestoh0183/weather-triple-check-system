import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const LANGUAGES = [
    { code: 'EN', flag: '🇺🇸', label: 'English' },
    { code: 'ES', flag: '🇪🇸', label: 'Español' },
    { code: 'FR', flag: '🇫🇷', label: 'Français' },
    { code: 'DE', flag: '🇩🇪', label: 'Deutsch' }
];

export function LanguageSelector({ lang, setLang }) {
    const [isOpen, setIsOpen] = useState(false);
    const [hoveredItem, setHoveredItem] = useState(null);

    // Hardcoded Styles (Tailwind Replacement)
    const styles = {
        container: {
            position: 'relative',
            zIndex: 50,
        },
        button: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(13, 25, 48, 0.6)', // Deep Blue Glass (formerly slate)
            border: '1px solid rgba(30, 64, 175, 0.5)', // Blue-800 border
            borderRadius: '0.5rem',
            padding: '8px 16px',
            color: 'white',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold',
            outline: 'none',
            transition: 'all 0.2s ease',
        },
        dropdown: {
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: '10px',
            backgroundColor: '#0B1120', // Azul muy oscuro sólido
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
            minWidth: '150px',
            display: isOpen ? 'block' : 'none',
        },
        item: (isHovered, isActive) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            width: '100%',
            padding: '12px 16px',
            backgroundColor: isHovered ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
            border: 'none',
            color: isActive ? '#5BC0DE' : '#E0E0E0', // Cyan if active
            textAlign: 'left',
            cursor: 'pointer',
            fontSize: '14px',
            transition: 'background-color 0.2s',
        })
    };

    // Find current language object
    const currentLang = LANGUAGES.find(l => l.code === lang) || LANGUAGES[0];

    return (
        <div style={styles.container}>
            {/* TRIGGER BUTTON */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={styles.button}
                onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(13, 25, 48, 0.8)';
                    e.currentTarget.style.borderColor = 'rgba(34, 211, 238, 0.5)'; // Cyan glow on hover
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(13, 25, 48, 0.6)';
                    e.currentTarget.style.borderColor = 'rgba(30, 64, 175, 0.5)';
                }}
            >
                <span style={{ fontSize: '18px', lineHeight: 1 }}>{currentLang.flag}</span>
                <span>{currentLang.code}</span>
                {isOpen ?
                    <ChevronUp size={14} style={{ opacity: 0.7 }} /> :
                    <ChevronDown size={14} style={{ opacity: 0.7 }} />
                }
            </button>

            {/* DROPDOWN MENU */}
            {isOpen && (
                <div style={styles.dropdown}>
                    {LANGUAGES.map((l) => (
                        <button
                            key={l.code}
                            onClick={() => {
                                setLang(l.code);
                                setIsOpen(false);
                            }}
                            style={styles.item(hoveredItem === l.code, lang === l.code)}
                            onMouseEnter={() => setHoveredItem(l.code)}
                            onMouseLeave={() => setHoveredItem(null)}
                        >
                            <span style={{ fontSize: '18px' }}>{l.flag}</span>
                            <span style={{ fontWeight: 500 }}>{l.label}</span>
                            {/* Active Dot */}
                            {lang === l.code && <span style={{ marginLeft: 'auto', color: '#5BC0DE' }}>•</span>}
                        </button>
                    ))}
                </div>
            )}

            {/* OVERLAY FOR CLICK OUTSIDE */}
            {isOpen && (
                <div
                    style={{ position: 'fixed', inset: 0, zIndex: -1, cursor: 'default' }}
                    onClick={() => setIsOpen(false)}
                />
            )}
        </div>
    );
}
