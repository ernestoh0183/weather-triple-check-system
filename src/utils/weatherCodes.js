export const getWeatherStatus = (code) => {
    // WMO Weather interpretation codes (WW)
    // https://open-meteo.com/en/docs

    switch (true) {
        // ⚠️ ICE / FREEZING RAIN
        case [56, 57, 66, 67].includes(code):
            return {
                label: "Freezing Rain",
                icon: "🧊", // Ice Cube
                color: "#E0F7FA", // Cyan Pale / White
                alert: true
            };

        // ⚠️ HAIL (Granizo)
        case [96, 99].includes(code):
            return {
                label: "Hail Storm",
                icon: "☄️", // Comet/Rock or generic Storm
                color: "#E0F7FA",
                alert: true
            };

        // SNOW
        case [71, 73, 75, 77, 85, 86].includes(code):
            return {
                label: "Snow",
                icon: "❄️",
                color: "#FFFFFF",
                alert: false
            };

        // THUNDERSTORM
        case [95].includes(code):
            return {
                label: "T-Storm",
                icon: "⚡",
                color: "#FFEB3B", // Yellow
                alert: true
            };

        // RAIN
        case [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code):
            return {
                label: "Rain",
                icon: "💧",
                color: "#5BC0DE", // Cyan
                alert: false
            };

        // CLEAR / MAINLY CLEAR
        case [0, 1].includes(code):
            return {
                label: "Clear",
                icon: "☀️",
                color: "#FDB813",
                alert: false
            };

        // CLOUDY / FOG
        case [2, 3, 45, 48].includes(code):
            return {
                label: "Cloudy",
                icon: "☁️",
                color: "#A0A0A0",
                alert: false
            };

        default:
            return {
                label: "Unknown",
                icon: "❓",
                color: "#FFFFFF",
                alert: false
            };
    }
};
