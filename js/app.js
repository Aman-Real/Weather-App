// ============================================================
//  app.js — Main controller; wires everything together
// ============================================================

const App = (() => {
  const service = new WeatherService();
  let currentCity = '';
  let autocompleteTimer = null;

  // ── Load weather for a city ────────────────────────────────

  async function loadWeather(city) {
    if (!city.trim()) return;
    currentCity = city.trim();
    document.getElementById('searchInput').value = currentCity;
    UI.showLoading();

    try {
      const [current, forecast] = await Promise.all([
        service.getCurrentWeather(currentCity),
        service.getForecast(currentCity),
      ]);

      UI.renderCurrentWeather(current);
      UI.renderForecast(forecast);
      Storage.setLastCity(currentCity);
      UI.hideError();
    } catch (err) {
      UI.showError(err.message || 'City not found. Please try another name.');
    }
  }

  // ── Load weather by coordinates (geolocation) ─────────────

  async function loadWeatherByCoords(lat, lon) {
    UI.showLoading();
    try {
      const [current, forecast] = await Promise.all([
        service.getCurrentWeatherByCoords(lat, lon),
        service.getForecastByCoords(lat, lon),
      ]);

      currentCity = current.name;
      document.getElementById('searchInput').value = currentCity;
      UI.renderCurrentWeather(current);
      UI.renderForecast(forecast);
      Storage.setLastCity(currentCity);
      UI.hideError();
    } catch (err) {
      UI.showError('Could not fetch weather for your location.');
    }
  }

  // ── Unit toggle ────────────────────────────────────────────

  function toggleUnit() {
    UI.currentUnit = UI.currentUnit === 'C' ? 'F' : 'C';
    Storage.setUnit(UI.currentUnit);
    UI.updateUnitToggle();
    if (currentCity) loadWeather(currentCity);
  }

  // ── Autocomplete ───────────────────────────────────────────

  function handleSearchInput(e) {
    const val = e.target.value.trim();
    clearTimeout(autocompleteTimer);
    if (val.length < 2) { UI.hideAutocomplete(); return; }

    autocompleteTimer = setTimeout(async () => {
      try {
        const cities = await service.searchCities(val);
        UI.renderAutocomplete(cities, (name) => {
          document.getElementById('searchInput').value = name;
          loadWeather(name);
        });
      } catch { UI.hideAutocomplete(); }
    }, 300);
  }

  // ── Favorites ──────────────────────────────────────────────

  function refreshFavorites() {
    UI.renderFavorites(
      Storage.getFavorites(),
      (city) => loadWeather(city),
      (city) => { Storage.removeFavorite(city); refreshFavorites(); }
    );
  }

  function saveCurrentCity() {
    if (!currentCity) return;
    Storage.addFavorite(currentCity);
    refreshFavorites();
  }

  // ── Event listeners ───────────────────────────────────────

  function bindEvents() {
    const searchInput  = document.getElementById('searchInput');
    const searchBtn    = document.getElementById('searchBtn');
    const unitToggle   = document.getElementById('unitToggle');
    const locationBtn  = document.getElementById('locationBtn');
    const saveCityBtn  = document.getElementById('saveCityBtn');

    searchBtn.addEventListener('click', () => {
      loadWeather(searchInput.value);
      UI.hideAutocomplete();
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { loadWeather(searchInput.value); UI.hideAutocomplete(); }
    });

    searchInput.addEventListener('input', handleSearchInput);

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-section')) UI.hideAutocomplete();
    });

    unitToggle.addEventListener('click', toggleUnit);

    locationBtn.addEventListener('click', () => {
      if (!navigator.geolocation) {
        UI.showError('Geolocation is not supported by your browser.');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => loadWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
        ()    => UI.showError('Location access denied. Please search manually.')
      );
    });

    saveCityBtn.addEventListener('click', saveCurrentCity);
  }

  // ── Init ──────────────────────────────────────────────────

  function init() {
    // Restore unit preference
    UI.currentUnit = Storage.getUnit();
    UI.updateUnitToggle();

    bindEvents();
    refreshFavorites();

    // Load last city or default
    loadWeather(Storage.getLastCity());
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', App.init);
