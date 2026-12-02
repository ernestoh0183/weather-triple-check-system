import { describe, it, expect } from 'vitest';
import { formatTripleTemp, getWindDirectionLabel, getUvRiskInfo } from '../weatherMath';
import {
    formatCityDateTime,
    formatCityTime,
    formatCityDay,
    getCurrentHourIndex,
    getTodayDailyIndex,
    formatUtcOffset
} from '../timeUtils';
import { WMO_CODES, getWeatherStatus, getWeatherAlert } from '../weatherCodes';

describe('Triple-Check Scientific Conversions & SI Standard', () => {
    it('converts raw float Celsius consistently before rounding and omits degree symbol in Kelvin', () => {
        // 20.4°C -> 68.72°F (rounds to 69°F) -> 293.55 K (rounds to 294 K)
        const res = formatTripleTemp(20.4);
        expect(res.c).toBe(20);
        expect(res.f).toBe(69);
        expect(res.k).toBe(294);
        expect(res.formatted.c).toBe('20°C');
        expect(res.formatted.f).toBe('69°F');
        expect(res.formatted.k).toBe('294 K');
        expect(res.short.k).toBe('294');
        expect(res.formatted.k).not.toContain('°');
        expect(res.short.k).not.toContain('°');
    });

    it('handles freezing and negative crossover points accurately', () => {
        const zero = formatTripleTemp(0);
        expect(zero.c).toBe(0);
        expect(zero.f).toBe(32);
        expect(zero.k).toBe(273);

        const minus40 = formatTripleTemp(-40);
        expect(minus40.c).toBe(-40);
        expect(minus40.f).toBe(-40);
        expect(minus40.k).toBe(233);
    });

    it('returns null safely on missing temperatures', () => {
        expect(formatTripleTemp(null)).toBeNull();
        expect(formatTripleTemp(undefined)).toBeNull();
    });

    it('maps wind direction and UV risk accurately', () => {
        expect(getWindDirectionLabel(0, 'ES')).toBe('N');
        expect(getWindDirectionLabel(225, 'ES')).toBe('SO');
        expect(getWindDirectionLabel(225, 'EN')).toBe('SW');
        expect(getUvRiskInfo(8.4).key).toBe('uv_very_high');
    });
});

describe('Timezone-Immune City Time & Daily Index Resolution', () => {
    it('locates Tokyo current hour index using city time regardless of local system TZ', () => {
        const hourlyTimes = [
            '2026-12-01T22:00',
            '2026-12-01T23:00',
            '2026-12-02T00:00',
            '2026-12-02T08:00',
            '2026-12-02T09:00'
        ];
        expect(getCurrentHourIndex(hourlyTimes, '2026-12-02T08:30')).toBe(3);
    });

    it('resolves today daily index cleanly with past_days=1', () => {
        const dailyTimes = ['2026-12-01', '2026-12-02', '2026-12-03'];
        expect(getTodayDailyIndex(dailyTimes, '2026-12-02T08:30')).toBe(1);
    });

    it('formats city wall-clock time without shifting by local browser timezone', () => {
        const timeEn = formatCityTime('2026-12-02T08:30', 'EN');
        expect(timeEn).toContain('8:30');
        const dateTimeEs = formatCityDateTime('2026-12-02T08:30', 'ES');
        expect(dateTimeEs).toContain('8:30');
        const dayEs = formatCityDay('2026-12-02', 'ES');
        expect(dayEs.shortDate).toContain('2/12');
        expect(formatUtcOffset(32400)).toBe('UTC+9');
        expect(formatUtcOffset(-18000)).toBe('UTC-5');
    });
});

describe('WMO Weather Codes (Day/Night) & Calibrated Alerts', () => {
    it('covers all 28 Open-Meteo WMO codes across 4 languages with day/night icons', () => {
        const codes = Object.keys(WMO_CODES).map(Number);
        expect(codes.length).toBe(28);
        for (const code of codes) {
            for (const lang of ['EN', 'ES', 'FR', 'DE']) {
                const dayStatus = getWeatherStatus(code, 1, lang);
                const nightStatus = getWeatherStatus(code, 0, lang);
                expect(dayStatus.label).toBeTruthy();
                expect(dayStatus.icon).toBeTruthy();
                expect(nightStatus.icon).toBeTruthy();
            }
        }
        expect(getWeatherStatus(0, 1, 'ES').icon).toBe('☀️');
        expect(getWeatherStatus(0, 0, 'ES').icon).toBe('🌙');
        expect(getWeatherStatus(3, 1, 'ES').icon).toBe('☁️');
    });

    it('does not trigger false storm warnings for slight snow (71) but triggers for severe events', () => {
        expect(getWeatherAlert({ weather_code: 71, wind_gusts_10m: 20, temperature_2m: 0 })).toBeNull();
        expect(getWeatherAlert({ weather_code: 95, wind_gusts_10m: 40, temperature_2m: 20 })?.key).toBe('alert_thunderstorm');
        expect(getWeatherAlert({ weather_code: 66, wind_gusts_10m: 20, temperature_2m: 0 })?.key).toBe('alert_freezing_rain');
        expect(getWeatherAlert({ weather_code: 0, wind_gusts_10m: 78, temperature_2m: 15 })?.key).toBe('alert_high_wind');
    });
});
