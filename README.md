# Rodrigo Weather System | Triple-Check™ v7.0

## Sistema de Clima | Triple-Check™ v7.0

![Vite](https://img.shields.io/badge/Vite-B73BFE?style=flat-square&logo=vite&logoColor=FFD62E)
![React](https://img.shields.io/badge/React-19.0-blue?style=flat-square&logo=react)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)
![Open-Meteo](https://img.shields.io/badge/API-Open--Meteo-cyan?style=flat-square)

---

**EN:** A professional-grade, high-performance weather dashboard with a "Glass Dark" aesthetic. Features the signature **Triple-Check™** system — displaying temperatures in Celsius, Fahrenheit, and Kelvin simultaneously for immediate scientific and civil reference.

**ES:** Un panel de clima de grado profesional y alto rendimiento con una estética "Glass Dark". Cuenta con el sistema exclusivo **Triple-Check™** — mostrando temperaturas en Celsius, Fahrenheit y Kelvin de manera simultánea para referencia científica y civil inmediata.

---

## 🚀 Features / Funcionalidades

| Feature (EN) | Funcionalidad (ES) |
|---|---|
| **Triple-Check™ Display**: Live temps in °C, °F & K with daily H/L | **Display Triple-Check™**: Temps en vivo en °C, °F y K con Máx/Mín diario |
| **Interactive Canvas Background**: High-performance swarming particles | **Fondo Canvas Interactivo**: Partículas de alto rendimiento tipo enjambre |
| **Global Smart Search**: Debounced city lookup via Open-Meteo Geocoding | **Búsqueda Global Inteligente**: Búsqueda de ciudades con debounce |
| **Geolocation**: One-tap My Location via browser API | **Geolocalización**: Mi Ubicación con un toque via API del navegador |
| **7-Day Forecast Grid**: Icons, precipitation %, and Triple-Check temps | **Cuadrícula de 7 Días**: Iconos, precipitación % y temps Triple-Check |
| **Interactive Hourly Chart**: 6/12/24h window with C/F/K toggles | **Gráfica Horaria Interactiva**: Ventana 6/12/24h con toggles C/F/K |
| **Recent Locations**: Up to 5 cities persisted in localStorage | **Ubicaciones Recientes**: Hasta 5 ciudades persistidas en localStorage |
| **15-Minute API Cache**: Prevents redundant API calls | **Caché de API 15 min**: Previene llamadas redundantes a la API |
| **Severe Weather Alerts**: Auto-triggered banner for dangerous codes | **Alertas de Clima Severo**: Banner automático para códigos peligrosos |

---

## 🎨 Design / Diseño — "Glass Dark"

**EN:** A custom-engineered design language using deep blue `#00205B`, neon cyan `#5BC0DE`, and translucent glassmorphism effects — built entirely with **Pure CSS** (zero CSS framework dependencies).

**ES:** Un lenguaje de diseño personalizado usando azul profundo `#00205B`, cian neón `#5BC0DE` y efectos de glassmorphism translúcido — construido enteramente con **CSS Puro** (sin dependencias de framework CSS).

### Triple-Check™ Color System

| Unit | Color | Hex | Meaning (EN) | Significado (ES) |
|---|---|---|---|---|
| Celsius | Cyan | `#5BC0DE` | Cold / Reference | Frío / Referencia |
| Fahrenheit | White | `#FFFFFF` | Neutral / Standard | Neutro / Estándar |
| Kelvin | Amber | `#FBBF24` | Scientific / Extreme | Científico / Extremo |
| High (H:) | Red | `#FF6B6B` | Maximum / Danger | Máxima / Peligro |

---

## 🌍 Internationalization / Internacionalización

| Language | Idioma |
|---|---|
| 🇺🇸 EN — English (US) | Inglés |
| 🇪🇸 ES — Español (Latinoamérica) | Spanish |
| 🇫🇷 FR — Français | French |
| 🇩🇪 DE — Deutsch | German |

> **EN:** To add a new language, add a key to `src/utils/i18n.js`.
> **ES:** Para agregar un idioma, agrega una clave en `src/utils/i18n.js`.

---

## 🏗️ Architecture / Arquitectura

```
src/
├── App.jsx                    # Root orchestrator / Orquestador raíz
├── App.css                    # Global Pure CSS styles / Estilos CSS globales
├── index.css                  # Base resets / Resets base
├── main.jsx                   # React root mount / Montaje raíz de React
├── assets/
│   └── logo.jpg               # Rodrigo.us brand logo / Logo de marca
├── components/
│   ├── InteractiveBackground.jsx # Canvas particle swarm / Enjambre de partículas Canvas
│   ├── Header.jsx             # Branding + Language Selector / Marca + Selector de idioma
│   ├── Footer.jsx             # Copyright + Credits / Derechos + Créditos
│   ├── SearchBar.jsx          # Debounced city search / Búsqueda de ciudades con debounce
│   ├── WeatherHero.jsx        # Main Triple-Check™ display / Display principal Triple-Check™
│   ├── ForecastChart.jsx      # Interactive hourly chart / Gráfica horaria interactiva
│   ├── WeeklyForecast.jsx     # 7-day card grid / Cuadrícula de 7 días
│   ├── FavoritesGrid.jsx      # Recent city cards / Tarjetas de ciudades recientes
│   └── LanguageSelector.jsx   # Custom i18n dropdown / Dropdown de i18n personalizado
├── hooks/
│   └── useWeather.js          # Weather state + actions / Estado del clima + acciones
├── services/
│   └── weatherApi.js          # Open-Meteo API + localStorage cache / API + caché
└── utils/
    ├── i18n.js                # Translation dictionaries / Diccionarios de traducción
    └── weatherCodes.js        # WMO code → icon/label mapper / Mapeador de código WMO
```

### Key Technical Decisions / Decisiones Técnicas Clave

**EN:**
- **No Context API**: State is managed cleanly via `useWeather` hook and passed as props. Simple, debuggable, and avoids unnecessary re-renders.
- **`past_days: 1`**: The Open-Meteo API is called with one past day for timezone-safe timeline continuity. This means `daily` arrays are offset by 1 — **Today = index [1]**.
- **Local Time for Charts**: Chart centering uses `new Date()` local methods (not `.toISOString()`) to correctly align with the API's `timezone: auto` response.

**ES:**
- **Sin Context API**: El estado se gestiona limpiamente mediante el hook `useWeather` y se pasa como props. Simple, depurable y evita re-renders innecesarios.
- **`past_days: 1`**: La API de Open-Meteo se llama con un día pasado para continuidad de línea de tiempo segura según zona horaria. Esto significa que los arreglos `daily` están desplazados en 1 — **Hoy = índice [1]**.
- **Hora Local para Gráficas**: El centrado de la gráfica usa métodos locales de `new Date()` (no `.toISOString()`) para alinearse correctamente con la respuesta `timezone: auto` de la API.

---

## 🔧 Development / Desarrollo

```bash
# Install dependencies / Instalar dependencias
npm install

# Start dev server / Iniciar servidor de desarrollo
npm run dev

# Lint code / Verificar código
npm run lint

# Build for production / Construir para producción
npm run build
```

---

## 📄 License / Licencia

**MIT** © 2026 [Rodrigo.us](https://rodrigo.us) — Engineering Portfolio

---

*Architected by **Rodrigo.us** — Engineering Portfolio 2026*
