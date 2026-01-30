# Rodrigo Weather System | Triple-Check™ v7.0

![PWA Ready](https://img.shields.io/badge/PWA-Installable-purple?style=flat-square&logo=pwa)
![React](https://img.shields.io/badge/React-18.0-blue?style=flat-square&logo=react)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

A professional-grade, high-performance weather dashboard designed with a "Glass Dark" aesthetic. It features the signature **Triple-Check™** system, displaying temperatures in Celsius, Fahrenheit, and Kelvin simultaneously for instant scientific and civil reference.

## 🚀 Features

### Core Functionality
*   **Triple-Check Technology™**: Live temperature display in °C, °F, and K alongside daily high/lows.
*   **Global Smart Search**: Instant city lookup with "As-You-Type" results (Debounced API integration).
*   **Geolocation Support**: One-click "My Location" weather using native browser geolocation.
*   **7-Day Forecast**: Horizontal scrolling grid with smart weather icons and precipitation probability.
*   **Interactive Analytics**: 24-hour temperature trend chart with dynamic unit toggling (C/F/K).
*   **Favorite Cities**: Pin unlimited locations effectively. Real-time status updates for all favorites.

### UX & Design
*   **"Glass Dark" UI**: A custom-engineered design language using deep blues `#00205B`, neon cyan `#5BC0DE`, and translucent glassmorphism effects.
*   **Mobile-First PWA**: Fully optimized for mobile installation (A2HS). Works offline via Service Worker.
*   **Responsive Layout**: Centered Flexbox architecture with **Scroll-Snap Data Visualization**:
    *   *Charts*: 1000px virtual canvas for readability on small screens.
    *   *Grid*: Horizontal scrolling for 7-day forecast cards.

## 🛠️ Technology Stack

This project is built with a modern, performance-focused stack:

*   **Frontend**: React 18 + Vite (Blazing fast HMR and build)
*   **Styling**: Vanilla CSS + Custom "Utility-Class" System (Zero-dependency, high performance)
*   **Data Source**: [Open-Meteo API](https://open-meteo.com/) (Free, Non-Commercial, No Key Required)
    *   *Endpoints used*: Forecast, Geocoding
*   **Visualization**: Chart.js with `react-chartjs-2` wrapper.
*   **Icons**: Lucide React (Feather icons).
*   **State**: React Hooks (`useState`, `useEffect`, `useRef`) + LocalStorage API.

## 📂 Project Structure

```bash
src/
├── components/           # UI Presentation Layer
│   ├── FavoriteCityCard.jsx  # Glass card for saved cities
│   ├── FavoritesGrid.jsx     # Horizontal scroll container
│   ├── ForecastChart.jsx     # 24h Trend Analysis Chart
│   ├── Header.jsx            # App Branding & Navigation
│   ├── SearchBar.jsx         # Smart Search Input
│   ├── WeatherHero.jsx       # Main Triple-Check Display
│   └── WeeklyForecast.jsx    # 7-Day Prediction Grid
├── hooks/
│   └── useWeather.js     # Custom Hook: State management & Logic
├── services/
│   └── weatherApi.js     # API Service Layer (Caching, Fetching, Formatting)
├── App.css               # Global Design System (Variables, Reset, Utils)
└── main.jsx              # Application Entry Point
```

## � Installation & Setup

1.  **Clone the repository**
    ```bash
    git clone https://github.com/rodrigo-us/weather-triple-check.git
    cd weather-triple-check
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Start Development Server**
    ```bash
    npm run dev
    ```
    Access the app at `http://localhost:5173`

4.  **Build for Production**
    ```bash
    npm run build
    ```

## 📱 PWA Implementation

This application is configured as a Progressive Web App (PWA).
*   **Manifest**: `public/manifest.json` configured with "Standalone" display.
*   **Theme**: Optimized for Dark Mode/OLED screens (`#0B1120`).
*   **Icons**: High-res maskable icons included for iOS and Android home screens.

## 🌍 Internationalization

The interface supports dynamic text replacement. Currently configured for:
*   **EN** (English - US)
*   *Architecture ready for ES, FR, DE expansion.*

---
**Architected by Rodrigo.us**
*Engineering Portfolio 2026*
