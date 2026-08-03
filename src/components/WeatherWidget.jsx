import React, { useState, useEffect } from 'react';
import { Cloud, Sun, CloudRain, Wind, Droplets, MapPin, Search, RefreshCw } from 'lucide-react';

export default function WeatherWidget() {
  const [city, setCity] = useState('New York');
  const [searchInput, setSearchInput] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchWeatherForCoords = async (lat, lon, cityName) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relativehumidity_2m&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`
      );
      if (!res.ok) throw new Error('Failed to fetch weather data');
      const data = await res.json();
      setWeatherData({
        city: cityName,
        temp: Math.round(data.current_weather.temperature),
        wind: data.current_weather.windspeed,
        weathercode: data.current_weather.weathercode,
        daily: data.daily,
        humidity: data.hourly?.relativehumidity_2m ? data.hourly.relativehumidity_2m[0] : 60,
      });
    } catch (err) {
      setError('Weather update failed.');
    } finally {
      setLoading(false);
    }
  };

  const searchCityWeather = async (cityName) => {
    if (!cityName.trim()) return;
    setLoading(true);
    setError('');
    try {
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`);
      const geoData = await geoRes.json();
      if (!geoData.results || geoData.results.length === 0) {
        setError('Location not found.');
        setLoading(false);
        return;
      }
      const loc = geoData.results[0];
      setCity(loc.name);
      await fetchWeatherForCoords(loc.latitude, loc.longitude, loc.name);
    } catch (e) {
      setError('Search failed.');
      setLoading(false);
    }
  };

  useEffect(() => {
    searchCityWeather('New York');
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    searchCityWeather(searchInput);
  };

  const getWeatherIcon = (code) => {
    if (code === 0) return <Sun className="w-9 h-9 text-amber-500 animate-pulse" />;
    if (code >= 1 && code <= 3) return <Cloud className="w-9 h-9 text-violet-500" />;
    return <CloudRain className="w-9 h-9 text-blue-500" />;
  };

  return (
    <div className="hud-panel rounded-xl p-5 border border-slate-200 text-slate-800">
      <div className="hud-corner-tl"></div><div className="hud-corner-tr"></div>
      <div className="hud-corner-bl"></div><div className="hud-corner-br"></div>

      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Cloud className="w-5 h-5 text-violet-600" />
          <h2 className="font-bold text-lg text-slate-900 tracking-wide">
            LIVE WEATHER
          </h2>
        </div>

        <button
          onClick={() => searchCityWeather(city)}
          className="p-1.5 text-slate-400 hover:text-violet-600 transition"
          title="Refresh Weather"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-violet-600' : ''}`} />
        </button>
      </div>

      {/* Search Input */}
      <form onSubmit={handleSearchSubmit} className="relative mb-4">
        <MapPin className="w-4 h-4 text-violet-600 absolute left-3 top-2.5" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search city (e.g. London, Tokyo)..."
          className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-8 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-violet-500"
        />
        <button type="submit" className="absolute right-2 top-2 text-slate-400 hover:text-violet-600">
          <Search className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Weather Content */}
      {loading ? (
        <div className="py-8 text-center text-xs font-semibold text-violet-600 animate-pulse">
          FETCHING CLIMATIC DATA...
        </div>
      ) : error ? (
        <div className="py-6 text-center text-xs font-semibold text-red-500">
          {error}
        </div>
      ) : weatherData ? (
        <div>
          <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200/80 mb-3">
            <div>
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="w-3 h-3 text-violet-600" />
                <span className="font-bold text-slate-800 uppercase">{weatherData.city}</span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 mt-1">
                {weatherData.temp}°C
              </div>
            </div>
            <div className="flex flex-col items-end">
              {getWeatherIcon(weatherData.weathercode)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2.5 bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
              <Wind className="w-4 h-4 text-violet-600" />
              <div>
                <span className="text-[10px] text-slate-500 block">Wind Speed</span>
                <span className="font-bold text-slate-800">{weatherData.wind} km/h</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
              <Droplets className="w-4 h-4 text-pink-600" />
              <div>
                <span className="text-[10px] text-slate-500 block">Humidity</span>
                <span className="font-bold text-slate-800">{weatherData.humidity}%</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
