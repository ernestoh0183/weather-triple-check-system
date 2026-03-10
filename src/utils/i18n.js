/**
 * i18n.js — Internationalization Dictionary
 * ============================================================
 * EN: Contains all UI string translations for the Triple-Check™ system.
 *     Supports English (EN), Spanish (ES), French (FR), and German (DE).
 *     Used by App.jsx to derive the translation object `t`, which is then
 *     passed as a prop to every component that renders user-facing text.
 *
 *     To add a new language: add a new key (e.g. 'PT') and mirror all
 *     existing keys with translated values.
 *
 * ES: Contiene todas las traducciones de cadenas de la interfaz de usuario para el sistema Triple-Check™.
 *     Soporta Inglés (EN), Español (ES), Francés (FR) y Alemán (DE).
 *     Es utilizado por App.jsx para derivar el objeto de traducción `t`, que luego se
 *     pasa como prop a cada componente que renderiza texto visible para el usuario.
 *
 *     Para agregar un nuevo idioma: añadir una nueva clave (ej. 'PT') y copiar todas
 *     las claves existentes con los valores traducidos.
 * ============================================================
 * @author Rodrigo.us
 * @version 7.0
 */

export const DICTIONARY = {

    // 🇺🇸 English (United States)
    EN: {
        current:           "Current Weather",
        forecast:          "Advanced Forecast",
        wind:              "Wind",
        humidity:          "Humidity",
        feels_like:        "Feels Like",
        loading:           "Scanning Atmosphere...",
        select_city:       "Select a city to begin analysis",
        seven_day:         "7-Day Triple-Check",
        day:               "Day",
        precip:            "Precip",
        celsius:           "Celsius",
        fahrenheit:        "Fahrenheit",
        kelvin:            "Kelvin",
        hourly_forecast:   "Hourly Forecast",
        search_placeholder:"Address, City, or Zip Code"
    },

    // 🇪🇸 Español (Latinoamérica)
    ES: {
        current:           "Clima Actual",
        forecast:          "Pronóstico Avanzado",
        wind:              "Viento",
        humidity:          "Humedad",
        feels_like:        "Sensación",
        loading:           "Escaneando Atmósfera...",
        select_city:       "Selecciona una ciudad para analizar",
        seven_day:         "Triple Chequeo 7 Días",
        day:               "Día",
        precip:            "Precip",
        celsius:           "Celsius",
        fahrenheit:        "Fahrenheit",
        kelvin:            "Kelvin",
        hourly_forecast:   "Pronóstico por Hora",
        search_placeholder:"Dirección, Ciudad o Código Postal"
    },

    // 🇫🇷 Français (France)
    FR: {
        current:           "Météo Actuelle",
        forecast:          "Prévisions Avancées",
        wind:              "Vent",
        humidity:          "Humidité",
        feels_like:        "Ressenti",
        loading:           "Scan de l'Atmosphère...",
        select_city:       "Sélectionnez une ville",
        seven_day:         "Contrôle Triple 7 Jours",
        day:               "Jour",
        precip:            "Précip",
        celsius:           "Celsius",
        fahrenheit:        "Fahrenheit",
        kelvin:            "Kelvin",
        hourly_forecast:   "Prévisions Horaires",
        search_placeholder:"Adresse, Ville ou Code Postal"
    },

    // 🇩🇪 Deutsch (Deutschland)
    DE: {
        current:           "Aktuelles Wetter",
        forecast:          "Erweiterte Vorhersage",
        wind:              "Wind",
        humidity:          "Feuchtigkeit",
        feels_like:        "Gefühlt",
        loading:           "Atmosphäre scannen...",
        select_city:       "Stadt auswählen",
        seven_day:         "7-Tage-Triple-Check",
        day:               "Tag",
        precip:            "Niederschlag",
        celsius:           "Celsius",
        fahrenheit:        "Fahrenheit",
        kelvin:            "Kelvin",
        hourly_forecast:   "Stündliche Vorhersage",
        search_placeholder:"Adresse, Stadt oder Postleitzahl"
    }
};
