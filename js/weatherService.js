// ============================================================
//  weatherService.js — All API calls with caching
// ============================================================

class WeatherService {
  constructor() {
    this.apiKey    = CONFIG.API_KEY;
    this.baseUrl   = CONFIG.BASE_URL;
    this.geoUrl    = CONFIG.GEO_URL;
    this.units     = CONFIG.UNITS;
    this.cache     = new Map();
    this.cacheTTL  = CONFIG.CACHE_DURATION_MS;
  }

  // ── Cache helpers ──────────────────────────────────────────

  _getCache(key) {
    const entry = this.cache.get(key);
    if (entry && Date.now() - entry.ts < this.cacheTTL) return entry.data;
    this.cache.delete(key);
    return null;
  }

  _setCache(key, data) {
    this.cache.set(key, { data, ts: Date.now() });
  }

  clearCache() {
    this.cache.clear();
  }

  // ── Core fetch wrapper ─────────────────────────────────────

  async _fetch(url) {
    const res = await fetch(url);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `API error ${res.status}`);
    }
    return res.json();
  }

  // ── Current weather ────────────────────────────────────────

  async getCurrentWeather(city) {
    const key    = `current_${city.toLowerCase()}`;
    const cached = this._getCache(key);
    if (cached) return cached;

    const url  = `${this.baseUrl}/weather?q=${encodeURIComponent(city)}&units=${this.units}&appid=${this.apiKey}`;
    const data = await this._fetch(url);
    this._setCache(key, data);
    return data;
  }

  async getCurrentWeatherByCoords(lat, lon) {
    const key    = `current_${lat}_${lon}`;
    const cached = this._getCache(key);
    if (cached) return cached;

    const url  = `${this.baseUrl}/weather?lat=${lat}&lon=${lon}&units=${this.units}&appid=${this.apiKey}`;
    const data = await this._fetch(url);
    this._setCache(key, data);
    return data;
  }

  // ── 5-day forecast ─────────────────────────────────────────

  async getForecast(city) {
    const key    = `forecast_${city.toLowerCase()}`;
    const cached = this._getCache(key);
    if (cached) return cached;

    const url  = `${this.baseUrl}/forecast?q=${encodeURIComponent(city)}&units=${this.units}&appid=${this.apiKey}`;
    const data = await this._fetch(url);
    this._setCache(key, data);
    return data;
  }

  async getForecastByCoords(lat, lon) {
    const key    = `forecast_${lat}_${lon}`;
    const cached = this._getCache(key);
    if (cached) return cached;

    const url  = `${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&units=${this.units}&appid=${this.apiKey}`;
    const data = await this._fetch(url);
    this._setCache(key, data);
    return data;
  }

  // ── City autocomplete (Geocoding API) ──────────────────────

  async searchCities(query) {
    if (!query || query.length < 2) return [];
    const key    = `geo_${query.toLowerCase()}`;
    const cached = this._getCache(key);
    if (cached) return cached;

    const url  = `${this.geoUrl}/direct?q=${encodeURIComponent(query)}&limit=5&appid=${this.apiKey}`;
    const data = await this._fetch(url);
    this._setCache(key, data);
    return data;
  }
}
