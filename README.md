# Weather Triple-Check™ System v8.0

## Sistema de Clima | Triple-Check™ v8.0

![Vite](https://img.shields.io/badge/Vite-7.x-B73BFE?style=flat-square&logo=vite&logoColor=FFD62E)
![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwindcss)
![Vitest](https://img.shields.io/badge/Vitest-Tested-6E9F18?style=flat-square&logo=vitest)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)
![Open-Meteo](https://img.shields.io/badge/API-Open--Meteo-cyan?style=flat-square)

---

**EN:** A mobile-first, engineering-grade weather telemetry dashboard featuring an **Atmospheric Engineering Glass** design language. Its signature **Triple-Check™** display renders temperatures simultaneously in **Celsius (`°C`)**, **Fahrenheit (`°F`)**, and **Kelvin (`K`, SI-compliant without `°`)**, synchronized strictly to each queried city's local timezone and backed by automated reliability tests.

**ES:** Panel de telemetría meteorológica *mobile-first* de grado de ingeniería con lenguaje visual **Atmospheric Engineering Glass**. Su sistema distintivo **Triple-Check™** muestra temperaturas simultáneamente en **Celsius (`°C`)**, **Fahrenheit (`°F`)** y **Kelvin (`K`, conforme al SI sin `°`)**, sincronizadas exactamente con la zona horaria local de cada ciudad y respaldadas por pruebas automatizadas de confiabilidad.

---

## 🚀 Features / Funcionalidades

| Feature (EN) | Funcionalidad (ES) |
|---|---|
| **Triple-Check™ Matrix**: Raw-float conversions in `°C`, `°F` & `K` with synchronized daily High/Low | **Matriz Triple-Check™**: Conversiones desde flotante crudo en `°C`, `°F` y `K` con Máx/Mín diario |
| **Atmospheric Telemetry Grid**: Feels Like, Wind (km/h, mph, direction, gusts), Humidity, UV Index + risk level, Pressure (`hPa`) & Sunrise/Sunset | **Grilla de Telemetría Atmosférica**: Sensación térmica, Viento (km/h, mph, rumbo, ráfagas), Humedad, Índice UV + riesgo, Presión (`hPa`) y Luz solar |
| **Timezone-Immune Sync**: `Date.UTC` wall-clock parsing + `Intl.DateTimeFormat(..., { timeZone: 'UTC' })` for any global city | **Sincronización Horaria Inmune**: Reloj, amanecer/atardecer y gráfica alineados al huso horario remoto sin interferencia del dispositivo |
| **Scale-Synchronized Chart**: Independent `yC`, `yF`, `yK` linear axes centered on `"Now"` (`6H / 12H / 24H`) with Poka-Yoke toggle guard | **Gráfica Multi-Escala Sincronizada**: Ejes lineales `yC`, `yF`, `yK` centrados en `"Ahora"` (`6H / 12H / 24H`) con protección Poka-Yoke |
| **Mobile-First Ergonomics**: `≥ 44×44 px` touch targets, `16px` iOS-safe search input, 7-row thumb list on mobile & 7-column grid on desktop | **Ergonomía Mobile-First**: Objetivos táctiles `≥ 44×44 px`, input de `16px` sin auto-zoom en iOS, lista vertical de 7 días en móvil y 7 columnas en escritorio |
| **Smart Search & Mobile GPS**: Open-Meteo Geocoding + comma/postal fallback via Nominatim + BigDataCloud reverse geocoding | **Búsqueda Inteligente y GPS**: Geocodificación Open-Meteo + respaldo Nominatim (comas, códigos postales y direcciones) + geolocalización inversa BigDataCloud |
| **Offline-Resilient Cache**: 15-minute `localStorage` cache with stale offline fallback, manual refresh & production-only Service Worker | **Caché Resiliente Offline**: Caché `localStorage` de 15 min con respaldo offline, botón de refresco manual y Service Worker solo en producción |
| **Full i18n (`EN` / `ES` / `FR` / `DE`)**: All 28 WMO day/night weather codes, calibrated severe alerts, country names (`Intl.DisplayNames`), and UI | **i18n Completo (`EN` / `ES` / `FR` / `DE`)**: Los 28 códigos WMO día/noche, alertas calibradas, nombres de países (`Intl.DisplayNames`) y toda la UI |

---

## 🎨 Semantic Color System / Sistema de Color Semántico

| Scale / Variable | Role (EN) | Rol (ES) | Hex |
|---|---|---|---|
| **Celsius (`°C`)** | Civil / Metric reference | Referencia métrica | `#38BDF8` |
| **Fahrenheit (`°F`)** | Imperial / US reference | Referencia imperial | `#F8FAFC` |
| **Kelvin (`K`)** | Scientific absolute scale (SI, no `°`) | Escala científica absoluta (SI, sin `°`) | `#FBBF24` |
| **Daily High (`H / Máx`)** | Daily maximum indicator | Indicador de máxima diaria | `#FDA4AF` |
| **Daily Low (`L / Mín`)** | Daily minimum indicator | Indicador de mínima diaria | `#7DD3FC` |

---

## 🧠 Key Engineering Decisions / Decisiones de Ingeniería Clave

**EN:**
1. **Single-Rounding Precision (`src/utils/weatherMath.js`)**: `°F` and `K` are always computed from the raw Open-Meteo Celsius floating-point value *before* `Math.round()`. This prevents `±1°F` / `±1 K` drift between `WeatherHero`, `WeeklyForecast`, `ForecastChart`, and `FavoriteCityCard`.
2. **Timezone-Immune Wall-Clock Parsing (`src/utils/timeUtils.js`)**: Calling `new Date("2026-12-02T08:30")` or using local `new Date().getHours()` shifts remote cities (`timezone: 'auto'`) by the user's browser offset and DST rules. Instead, ISO strings are parsed into UTC wall-clock components (`Date.UTC`) and formatted with `timeZone: 'UTC'`, while `"Now"` is indexed strictly against `weatherData.current.time`.
3. **Resilient Multi-Provider Data Layer (`src/services/weatherApi.js`)**:
   - **Forecast**: Open-Meteo `/v1/forecast` with `past_days=1`, `forecast_days=7`, and `timezone=auto` (`getTodayDailyIndex` matches `current.time.slice(0, 10)` against `daily.time`).
   - **Search**: Localized Open-Meteo Geocoding with comma-splitting retry and OpenStreetMap Nominatim fallback for postal codes and street addresses.
   - **GPS Reverse Geocoding**: BigDataCloud `/data/reverse-geocode-client` with deterministic coordinate fallback so the header never renders blank labels.
   - **Offline Fallback**: Serves expired `localStorage` entries flagged with `_meta.isStaleOffline = true` when the network is unreachable.
4. **Mobile-First & Battery-Safe UI**: `6H` charts fit `100%` mobile width without horizontal scrolling; `12H`/`24H` auto-center `"Now"`; `InteractiveBackground.jsx` lowers particle count on mobile, uses `{ passive: true }` touch listeners, pauses on `visibilitychange`, and honors `prefers-reduced-motion`.

**ES:**
1. **Precisión de Redondeo Único (`src/utils/weatherMath.js`)**: `°F` y `K` se calculan siempre desde el valor flotante crudo en Celsius antes de `Math.round()`. Esto evita desfases de `±1°F` / `±1 K` entre `WeatherHero`, `WeeklyForecast`, `ForecastChart` y `FavoriteCityCard`.
2. **Parseo Horario Inmune a Zona Horaria (`src/utils/timeUtils.js`)**: Usar `new Date("2026-12-02T08:30")` o `new Date().getHours()` desplaza las ciudades remotas (`timezone: 'auto'`) según el reloj y horario de verano del dispositivo del usuario. Por ello, las cadenas ISO se interpretan mediante `Date.UTC` y se formatean con `timeZone: 'UTC'`, y `"Ahora"` se indexa estrictamente con `weatherData.current.time`.
3. **Capa de Datos Resiliente Multiproveedor (`src/services/weatherApi.js`)**:
   - **Pronóstico**: Open-Meteo `/v1/forecast` con `past_days=1`, `forecast_days=7` y `timezone=auto` (`getTodayDailyIndex` busca `current.time.slice(0, 10)` en `daily.time`).
   - **Búsqueda**: Open-Meteo Geocoding localizado con reintento inteligente por coma y respaldo en OpenStreetMap Nominatim para códigos postales y direcciones.
   - **Geolocalización Inversa (GPS)**: BigDataCloud `/data/reverse-geocode-client` con fallback determinista por coordenadas para garantizar nombres válidos.
   - **Respaldo Offline**: Si la red falla, sirve la última caché guardada marcando `_meta.isStaleOffline = true`.
4. **Diseño Mobile-First y Eficiencia de Batería**: En móvil, la gráfica `6H` ocupa el `100%` sin scroll horizontal; `12H`/`24H` auto-centran `"Ahora"`; `InteractiveBackground.jsx` reduce partículas en teléfono, usa listeners `passive: true`, pausa en `visibilitychange` y respeta `prefers-reduced-motion`.

---

## 🏗️ Architecture / Arquitectura

```
public/
├── favicon.svg                    # Vector app icon / Icono SVG de la app
├── logo192.png / logo512.png      # PWA launcher icons / Iconos PWA
├── manifest.json                  # Valid PWA manifest / Manifiesto PWA
└── sw.js                          # Production-only offline shell SW / Service Worker seguro
src/
├── App.jsx                        # Root orchestrator, skeleton, welcome quick-cities & error retry
├── App.css                        # Supplementary animations & reduced-motion rules
├── index.css                      # Tailwind CSS v4 + Atmospheric Glass tokens
├── main.jsx                       # React 19 mount + production-only Service Worker registration
├── assets/
│   └── logo.jpg                   # Rodrigo.us brand mark
├── components/
│   ├── InteractiveBackground.jsx  # Motion-safe, visibility-paused Canvas particles
│   ├── Header.jsx                 # Branding + manual refresh + LanguageSelector
│   ├── Footer.jsx                 # Localized attribution & credits
│   ├── SearchBar.jsx              # 16px mobile-safe combobox + GPS + clear button
│   ├── WeatherHero.jsx            # Triple-Check™ 3-column matrix + 6-metric telemetry
│   ├── ForecastChart.jsx          # Synchronized multi-axis hourly chart + precip strip
│   ├── WeeklyForecast.jsx         # Mobile vertical 7-row list + desktop 7-column grid
│   ├── FavoritesGrid.jsx          # Parallel-loaded recent cities ribbon
│   ├── FavoriteCityCard.jsx       # Touch-first city pill (≥ 44×44 px targets)
│   └── LanguageSelector.jsx       # Accessible keyboard & touch dropdown
├── hooks/
│   └── useWeather.js              # Weather state, auto-load last city, GPS & history
├── services/
│   └── weatherApi.js              # Open-Meteo + Nominatim + BigDataCloud + resilient cache
└── utils/
    ├── weatherMath.js             # Raw-float Triple-Check™ math, wind compass & UV classification
    ├── timeUtils.js               # Timezone-immune UTC wall-clock parsers & indexers
    ├── weatherCodes.js            # All 28 WMO day/night codes + calibrated severe alerts
    ├── i18n.js                    # Complete EN/ES/FR/DE dictionary + Intl.DisplayNames
    └── __tests__/
        └── weatherReliability.test.js # Vitest automated reliability suite (9 tests)
docs/
└── AUDIT_REPORT.md                # Comprehensive 100/100 engineering & mobile UX audit report
```

---

## 🔧 Development, Testing & Deployment / Desarrollo, Pruebas y Despliegue

```bash
# Install dependencies / Instalar dependencias
npm install

# Start Vite dev server / Iniciar servidor de desarrollo
npm run dev

# Run automated reliability tests (Vitest) / Ejecutar pruebas automatizadas
npm test

# Lint codebase (ESLint) / Verificar calidad de código
npm run lint

# Build production bundle / Construir paquete de producción
npm run build

# Preview production bundle locally / Previsualizar build de producción
npm run preview
```

### Netlify Deployment / Despliegue en Netlify
Configured via [`netlify.toml`](./netlify.toml) (`npm run build` → `dist/` with SPA fallback redirect `/* -> /index.html`).

---

## 📊 Audit & Quality / Auditoría y Calidad
Detailed audit methodology, 100-point rubric, and iteration results (`26/100 → 100/100`) are documented in [`docs/AUDIT_REPORT.md`](./docs/AUDIT_REPORT.md) and [`CHANGELOG.md`](./CHANGELOG.md).

---

## 📄 License / Licencia

**MIT** © 2026 [Rodrigo.us](https://rodrigo.us) — Engineering Portfolio
