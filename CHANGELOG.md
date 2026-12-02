# Changelog

All notable changes to **Weather Triple-Check™ System** are documented in this file.

## [8.0.0] - 2026-12-01

### Added
- **Scientific & Timezone Utilities**:
  - `src/utils/weatherMath.js`: raw-float `formatTripleTemp`, `toFahrenheit`, `toKelvin`, `toMph`, localized 8-point `getWindDirectionLabel`, and WHO/WMO `getUvRiskInfo`.
  - `src/utils/timeUtils.js`: timezone-immune `parseCityIso`, `formatCityDateTime`, `formatCityTime`, `formatCityDay`, `getCurrentHourIndex`, `getTodayDailyIndex`, and `formatUtcOffset`.
- **Extended Meteorological Telemetry**: UV Index + risk level, surface pressure (`hPa`), wind gusts (`km/h`), cardinal wind direction, and city-local sunrise/sunset times in `WeatherHero.jsx`.
- **Automated Testing**: Added Vitest (`npm test`) and `src/utils/__tests__/weatherReliability.test.js` covering Triple-Check™ rounding consistency, SI Kelvin notation, remote timezone indexing (`UTC+9`), all 28 WMO codes (day/night across `EN/ES/FR/DE`), and alert calibration.
- **Mobile & First-Run UX**: Added `WeatherSkeleton`, actionable error banner with retry button, manual refresh button with last-updated timestamp, welcome quick-access global cities, and offline stale-cache banner.
- **Documentation**: Updated `README.md`, added `CHANGELOG.md`, and added `docs/AUDIT_REPORT.md`.

### Changed
- **CSS Architecture**: Migrated to real Tailwind CSS v4 (`tailwindcss` + `@tailwindcss/vite`) in `src/index.css` and `src/App.css`, removing broken `!important` overrides.
- **Mobile-First Components**:
  - `WeatherHero.jsx`: 3-column Triple-Check™ matrix visible from `360px` width, non-wrapping telemetry pills in Feels Like, and SI-compliant Kelvin without `°`.
  - `ForecastChart.jsx`: synchronized `yC`, `yF`, `yK` linear axes, city-time `"Now"` marker, auto-centered mobile `12H`/`24H` scroll, `100%` width `6H` mobile view, Poka-Yoke scale toggles, and `44×44 px` touch targets.
  - `WeeklyForecast.jsx`: 7-row vertical list on mobile/tablet (`< 1024px`) and 7-column grid on desktop (`lg+`), reading daily index dynamically via `getTodayDailyIndex`.
  - `SearchBar.jsx`: `16px` iOS-safe input, clear button, loading GPS spinner, outside-tap dismissal, keyboard combobox navigation, comma retry, and Nominatim fallback for postal codes/addresses.
  - `useWeather.js` & `weatherApi.js`: reverse geocoding via BigDataCloud for GPS coordinates, auto-load of last visited city, parallel favorite fetching, and resilient stale offline cache fallback.
- **Internationalization (`EN`, `ES`, `FR`, `DE`)**: Full UI translation including all 28 WMO codes (day & night), calibrated severe alerts, `<html lang>`, `document.title`, and localized country names via `Intl.DisplayNames`.
- **PWA & Battery Optimization**: Production-only Service Worker registration in `src/main.jsx`, origin-safe `public/sw.js`, fixed `public/manifest.json` icon purposes, added `public/favicon.svg`, and updated `InteractiveBackground.jsx` for `prefers-reduced-motion`, reduced mobile particles, passive listeners, and `visibilitychange` pause.

### Removed
- Removed 6 orphaned/broken legacy files (`Layout.jsx`, `CitySearch.jsx`, `WeatherCard.jsx`, `ChartContainer.jsx`, `WeatherDashboard.jsx`, `useGeoLocation.js`) and 5 unused assets (`image_0.jpg`, `src/assets/image_0.jpg`, `src/assets/image_1.jpg`, `src/assets/react.svg`, `public/vite.svg`).
