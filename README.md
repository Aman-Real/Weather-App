# 🌤️ Weather App

A clean, responsive weather application using the OpenWeatherMap API.

## Features

- 🔍 City search with autocomplete
- 📍 Geolocation ("Use my location")
- 🌡️ °C / °F toggle (preference saved)
- 📅 5-day forecast
- ⭐ Save favourite cities (localStorage)
- ⚡ 10-minute response caching
- 📱 Fully responsive (mobile → desktop)

## Setup

1. **Get a free API key** from [openweathermap.org](https://openweathermap.org/api)

2. **Add your key** — open `js/config.js` and replace the placeholder:
   ```js
   API_KEY: 'YOUR_API_KEY_HERE',
   ```

3. **Run a local server** (required for API calls):
   ```bash
   # Option A — Node
   npx serve .

   # Option B — Python
   python -m http.server 8000

   # Option C — VS Code Live Server extension
   ```

4. Open `http://localhost:8000` (or the port shown) in your browser.

## Project Structure

```
week4-weather-app/
├── index.html
├── css/
│   ├── style.css        # Main styles
│   └── responsive.css   # Mobile / tablet overrides
├── js/
│   ├── config.js        # API key & settings  ← add to .gitignore
│   ├── weatherService.js # API calls + caching
│   ├── storage.js       # localStorage helpers
│   ├── ui.js            # Rendering functions
│   └── app.js           # Main controller
├── assets/icons/
├── .env.example
├── .gitignore
└── README.md
```

## API Used

- **Current weather**: `/data/2.5/weather`
- **5-day forecast**: `/data/2.5/forecast`
- **City autocomplete**: `/geo/1.0/direct`

Free tier: 60 calls/minute, no credit card required.

## Notes

- `js/config.js` is listed in `.gitignore` — never commit your API key.
- The app caches responses for 10 minutes to stay within rate limits.
- API keys can take up to 2 hours to activate after signup.
