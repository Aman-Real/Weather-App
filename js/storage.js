// ============================================================
//  storage.js — localStorage helpers for favorites & last city
// ============================================================

const Storage = {
  KEYS: {
    FAVORITES : 'weather_favorites',
    LAST_CITY : 'weather_last_city',
    UNIT      : 'weather_unit',
  },

  // ── Favorites ──────────────────────────────────────────────

  getFavorites() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.FAVORITES)) || [];
    } catch {
      return [];
    }
  },

  addFavorite(cityName) {
    const favs = this.getFavorites();
    if (!favs.includes(cityName)) {
      favs.push(cityName);
      localStorage.setItem(this.KEYS.FAVORITES, JSON.stringify(favs));
    }
  },

  removeFavorite(cityName) {
    const favs = this.getFavorites().filter(c => c !== cityName);
    localStorage.setItem(this.KEYS.FAVORITES, JSON.stringify(favs));
  },

  isFavorite(cityName) {
    return this.getFavorites().includes(cityName);
  },

  // ── Last city ──────────────────────────────────────────────

  getLastCity() {
    return localStorage.getItem(this.KEYS.LAST_CITY) || 'London';
  },

  setLastCity(cityName) {
    localStorage.setItem(this.KEYS.LAST_CITY, cityName);
  },

  // ── Unit preference ────────────────────────────────────────

  getUnit() {
    return localStorage.getItem(this.KEYS.UNIT) || 'C';
  },

  setUnit(unit) {
    localStorage.setItem(this.KEYS.UNIT, unit);
  },
};
