// ============================================================
//  ui.js — Rendering functions; no business logic here
// ============================================================

const UI = {
  // ── Element refs ───────────────────────────────────────────

  els: {
    current    : document.getElementById('currentWeather'),
    forecast   : document.getElementById('forecast'),
    error      : document.getElementById('errorMsg'),
    unitToggle : document.getElementById('unitToggle'),
    autocomplete: document.getElementById('autocomplete'),
    favorites  : document.getElementById('favoritesList'),
  },

  currentUnit: 'C',   // kept in sync by app.js

  // ── Temperature conversion ─────────────────────────────────

  toDisplay(celsius) {
    if (this.currentUnit === 'C') return Math.round(celsius);
    return Math.round((celsius * 9) / 5 + 32);
  },

  unitLabel() {
    return `°${this.currentUnit}`;
  },

  // ── Weather icon (emoji fallback) ──────────────────────────

  getIcon(weatherId) {
    if (weatherId >= 200 && weatherId < 300) return '⛈️';
    if (weatherId >= 300 && weatherId < 400) return '🌦️';
    if (weatherId >= 500 && weatherId < 600) return '🌧️';
    if (weatherId >= 600 && weatherId < 700) return '❄️';
    if (weatherId >= 700 && weatherId < 800) return '🌫️';
    if (weatherId === 800)                   return '☀️';
    if (weatherId === 801)                   return '🌤️';
    if (weatherId <= 804)                    return '☁️';
    return '🌡️';
  },

  // ── Sky gradient based on condition ───────────────────────

  getSkyStyle(weatherId) {
    if (weatherId >= 200 && weatherId < 300) return 'linear-gradient(135deg,#2C3E6B,#1A1A2E)';
    if (weatherId >= 500 && weatherId < 600) return 'linear-gradient(135deg,#4A6FA5,#2C3E6B)';
    if (weatherId >= 600 && weatherId < 700) return 'linear-gradient(135deg,#BDD5EA,#8AAEBF)';
    if (weatherId >= 700 && weatherId < 800) return 'linear-gradient(135deg,#9B9B9B,#6B6B6B)';
    if (weatherId === 800)                   return 'linear-gradient(135deg,#FF9A3C,#FF6B35)';
    if (weatherId <= 804)                    return 'linear-gradient(135deg,#F7B731,#7B8FA1)';
    return 'linear-gradient(135deg,#56CCF2,#2F80ED)';
  },

  // ── Loading state ─────────────────────────────────────────

  showLoading() {
    this.els.current.innerHTML = `
      <div class="loading-state">
        <div class="spinner"></div>
        <p>Fetching weather data…</p>
      </div>`;
    this.els.forecast.innerHTML = '';
    this.hideError();
  },

  // ── Error state ───────────────────────────────────────────

  showError(msg) {
    this.els.error.textContent = msg;
    this.els.error.classList.remove('hidden');
    this.els.current.innerHTML = `
      <div class="empty-state">
        <p class="empty-icon">🌐</p>
        <p>${msg}</p>
        <button onclick="location.reload()" class="btn btn-primary">Retry</button>
      </div>`;
    this.els.forecast.innerHTML = '';
  },

  hideError() {
    this.els.error.classList.add('hidden');
    this.els.error.textContent = '';
  },

  // ── Current weather card ──────────────────────────────────

  renderCurrentWeather(data) {
    const id      = data.weather[0].id;
    const icon    = this.getIcon(id);
    const sky     = this.getSkyStyle(id);
    const temp    = this.toDisplay(data.main.temp);
    const feels   = this.toDisplay(data.main.feels_like);
    const unit    = this.unitLabel();
    const desc    = data.weather[0].description;
    const sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const sunset  = new Date(data.sys.sunset  * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    this.els.current.innerHTML = `
      <div class="weather-card">
        <div class="sky-header" style="background:${sky}">
          <div class="sky-blob"></div>
          <span class="city-tag">${data.name}, ${data.sys.country}</span>
          <div class="weather-icon-big">${icon}</div>
        </div>
        <div class="card-body">
          <div class="temp-row">
            <span class="temp-big">${temp}</span>
            <span class="temp-unit">${unit}</span>
          </div>
          <p class="condition-desc">${desc} · Feels like ${feels}${unit}</p>
          <div class="details-grid">
            <div class="detail-box">
              <span class="detail-label">Humidity</span>
              <span class="detail-val">${data.main.humidity}%</span>
            </div>
            <div class="detail-box">
              <span class="detail-label">Wind</span>
              <span class="detail-val">${Math.round(data.wind.speed * 3.6)} km/h</span>
            </div>
            <div class="detail-box">
              <span class="detail-label">Pressure</span>
              <span class="detail-val">${data.main.pressure} hPa</span>
            </div>
            <div class="detail-box">
              <span class="detail-label">Visibility</span>
              <span class="detail-val">${((data.visibility || 0) / 1000).toFixed(1)} km</span>
            </div>
            <div class="detail-box">
              <span class="detail-label">Sunrise</span>
              <span class="detail-val">${sunrise}</span>
            </div>
            <div class="detail-box">
              <span class="detail-label">Sunset</span>
              <span class="detail-val">${sunset}</span>
            </div>
          </div>
        </div>
      </div>`;
  },

  // ── 5-day forecast ────────────────────────────────────────

  renderForecast(data) {
    // Group 3-hour slots → one entry per day (noon slot preferred)
    const days = {};
    data.list.forEach(item => {
      const date = new Date(item.dt * 1000);
      const key  = date.toDateString();
      if (!days[key] || date.getHours() === 12) days[key] = item;
    });

    const entries = Object.values(days).slice(0, 5);

    const html = entries.map(item => {
      const date    = new Date(item.dt * 1000);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const icon    = this.getIcon(item.weather[0].id);
      const high    = this.toDisplay(item.main.temp_max);
      const low     = this.toDisplay(item.main.temp_min);
      const desc    = item.weather[0].description;

      return `
        <div class="forecast-day">
          <span class="fc-day">${dayName}</span>
          <span class="fc-date">${dateStr}</span>
          <span class="fc-icon">${icon}</span>
          <span class="fc-high">${high}°</span>
          <span class="fc-low">${low}°</span>
          <span class="fc-desc">${desc}</span>
        </div>`;
    }).join('');

    this.els.forecast.innerHTML = `
      <p class="section-label">5-Day Forecast</p>
      <div class="forecast-row">${html}</div>`;
  },

  // ── Unit toggle button label ──────────────────────────────

  updateUnitToggle() {
    this.els.unitToggle.textContent = `°${this.currentUnit === 'C' ? 'F' : 'C'}`;
  },

  // ── Autocomplete dropdown ─────────────────────────────────

  renderAutocomplete(cities, onSelect) {
    if (!cities.length) {
      this.hideAutocomplete();
      return;
    }
    this.els.autocomplete.innerHTML = cities.map(c => {
      const label = [c.name, c.state, c.country].filter(Boolean).join(', ');
      return `<div class="autocomplete-item" data-name="${c.name}">${label}</div>`;
    }).join('');

    this.els.autocomplete.querySelectorAll('.autocomplete-item').forEach(el => {
      el.addEventListener('click', () => {
        onSelect(el.dataset.name);
        this.hideAutocomplete();
      });
    });

    this.els.autocomplete.classList.remove('hidden');
  },

  hideAutocomplete() {
    this.els.autocomplete.classList.add('hidden');
    this.els.autocomplete.innerHTML = '';
  },

  // ── Favorites list ────────────────────────────────────────

  renderFavorites(favorites, onSelect, onRemove) {
    if (!favorites.length) {
      this.els.favorites.innerHTML = '<p class="empty-favs">No saved cities yet.</p>';
      return;
    }
    this.els.favorites.innerHTML = favorites.map(city => `
      <div class="fav-item">
        <button class="fav-name" data-city="${city}">${city}</button>
        <button class="fav-remove" data-city="${city}" title="Remove">✕</button>
      </div>`).join('');

    this.els.favorites.querySelectorAll('.fav-name').forEach(btn => {
      btn.addEventListener('click', () => onSelect(btn.dataset.city));
    });
    this.els.favorites.querySelectorAll('.fav-remove').forEach(btn => {
      btn.addEventListener('click', () => onRemove(btn.dataset.city));
    });
  },
};
