import React, { useState, useEffect } from 'react';
import { Cloud, CloudRain, Sun, Wind, Droplets, Eye, Gauge, Navigation, Search, MapPin, TrendingUp, CloudSnow, CloudDrizzle, Zap, Cloudy } from 'lucide-react';
import './App.css';

  const WeatherApp = () => {
  const [location, setLocation] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
  const timer = setInterval(() => {
    const now = new Date();
    const cityTime = new Date(
      now.toLocaleString('en-US', { timeZone: timezone })
    );
    setCurrentTime(cityTime);
  }, 1000);

  return () => clearInterval(timer);
 }, [timezone]);


  useEffect(() => {
    fetchWeatherByLocation('Jaipur');
  }, []);

  const fetchWeatherByLocation = async (city) => {
    setLoading(true);
    setError('');
    
    try {
      // First, get coordinates for the city using geocoding
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
      );
      const geoData = await geoRes.json();
      
      if (!geoData.results || geoData.results.length === 0) {
        setError(`City "${city}" not found. Please try another city.`);
        setLoading(false);
        return;
      }
      
      const { latitude, longitude, name, country } = geoData.results[0];
      
      // Now fetch weather data with the correct coordinates
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`
      );
      
      const data = await weatherRes.json();
      setTimezone(data.timezone);
      
      
      setWeather({
        temp: Math.round(data.current.temperature_2m),
        feelsLike: Math.round(data.current.apparent_temperature),
        humidity: data.current.relative_humidity_2m,
        windSpeed: Math.round(data.current.wind_speed_10m),
        windDirection: data.current.wind_direction_10m,
        precipitation: data.current.precipitation,
        weatherCode: data.current.weather_code,
        location: `${name}, ${country}`
      });

      const dailyForecast = data.daily.time.slice(0, 7).map((date, i) => ({
        date: new Date(date),
        maxTemp: Math.round(data.daily.temperature_2m_max[i]),
        minTemp: Math.round(data.daily.temperature_2m_min[i]),
        precipitation: data.daily.precipitation_probability_max[i],
        weatherCode: data.daily.weather_code[i]
      }));

      setForecast(dailyForecast);
      setLocation(`${name}, ${country}`);
    } catch (err) {
      setError('Unable to fetch weather data. Please try again.');
      console.error('Weather fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      fetchWeatherByLocation(searchQuery);
      setSearchQuery('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getWeatherIcon = (code) => {
  if (code === 0 || code === 1) return <Sun className="sun-icon" />;
  if (code === 2 || code === 3) return <Cloud className="cloudy-icon" />;
  if (code >= 51 && code <= 67) return <CloudDrizzle className="drizzle-icon" />;
  if (code >= 71 && code <= 77) return <CloudSnow className="snow-icon" />;
  if (code >= 80 && code <= 82) return <CloudRain className="rain-icon" />;
  if (code >= 95) return <Zap className="thunder-icon" />;
  return <Cloud className="cloud-icon" />;
};


  const getWeatherDescription = (code) => {
    if (code === 0) return 'Clear Sky';
    if (code === 1) return 'Mainly Clear';
    if (code === 2) return 'Partly Cloudy';
    if (code === 3) return 'Overcast';
    if (code >= 51 && code <= 67) return 'Drizzle';
    if (code >= 71 && code <= 77) return 'Snow';
    if (code >= 80 && code <= 82) return 'Rain Showers';
    if (code >= 95) return 'Thunderstorm';
    return 'Unknown';
  };
 const getBackgroundGradient = () => {
  if (!weather) return 'bg-default';

 const code = weather.weatherCode;

  if (code === 0 || code === 1) return 'bg-sunny';
  if (code === 2 || code === 3) return 'bg-cloudy';
  if (code >= 51 && code <= 67) return 'bg-rainy';
  if (code >= 71 && code <= 77) return 'bg-snowy';
  if (code >= 80 && code <= 82) return 'bg-rainy';
  if (code >= 95) return 'bg-stormy';

  return 'bg-default';
};

  return (
    <div className={`weather-app ${getBackgroundGradient()}`}>
  <div className="background-animations">
    {/* Rotating Earth Globe */}
  <div className="earth-wrapper">
  <div className="earth"></div>
  </div>

    <div className="blob blob-1"></div>
    <div className="blob blob-2"></div>
    <div className="blob blob-3"></div>
  </div>

  <div className="container">
    {/* Header */}
    <div className="header-card fade-in">
      <div className="header-top">
        <div className="app-title-section">
          <div className="app-icon bounce">
            <Cloud />
          </div>
          <div className="app-title-text">
            <h1>WeatherCast Pro</h1>
            <p>Advanced Weather Prediction System</p>
          </div>
        </div>

        <div className="time-section">
          <div className="current-time">
            {currentTime.toLocaleTimeString()}
          </div>
          <div className="current-date">
            {currentTime.toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="search-box">
        <input
          className="search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={handleKeyPress }
          placeholder="Search any city worldwide..."
        />
        <button className="search-button" onClick={handleSearch}>
          <Search />
        </button>
      </div>
    </div>

    {/* Loading */}
    {loading && (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading weather data...</p>
      </div>
    )}

    {/* Error */}
    {error && (
      <div className="error-card">
        {error}
      </div>
    )}

    {/* Main Weather */}
    {!loading && weather && (
      <>
        <div className="main-weather-card hover-scale">
          <div className="weather-header">
            <div className="location-section">
              <MapPin />
              <h2>{location}</h2>
            </div>
            <div className="weather-description">
              {getWeatherDescription(weather.weatherCode)}
            </div>
          </div>

          <div className="weather-main-content">
            <div className="temperature-section">
              <div className="temperature-display">
                <span className="temp-value">{weather.temp}°</span>
                <span className="temp-unit">C</span>
              </div>
              <p className="feels-like">
                Feels like {weather.feelsLike}°C
              </p>
            </div>

            <div className="weather-icon-large float">
              {getWeatherIcon(weather.weatherCode)}
            </div>
          </div>

          <div className="weather-details-grid">
            <div className="detail-card">
              <div className="detail-header">
                <Wind />
                <span>Wind</span>
              </div>
              <p className="detail-value">{weather.windSpeed} km/h</p>
            </div>

            <div className="detail-card">
              <div className="detail-header">
                <Droplets />
                <span>Humidity</span>
              </div>
              <p className="detail-value">{weather.humidity}%</p>
            </div>

            <div className="detail-card">
              <div className="detail-header">
                <Navigation />
                <span>Direction</span>
              </div>
              <p className="detail-value">{weather.windDirection}°</p>
            </div>

            <div className="detail-card">
              <div className="detail-header">
                <CloudRain />
                <span>Rain</span>
              </div>
              <p className="detail-value">{weather.precipitation} mm</p>
            </div>
          </div>
        </div>

        {/* Forecast */}
        <div className="forecast-card">
          <div className="forecast-header">
            <TrendingUp />
            <h3>7-Day Forecast</h3>
          </div>

          <div className="forecast-grid">
            {forecast.map((day, i) => (
              <div key={i} className="forecast-item fade-in">
                <p className="forecast-day">
                  {day.date.toLocaleDateString('en-US', { weekday: 'short' })}
                </p>
                <p className="forecast-date">
                  {day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </p>
                <div className="forecast-icon">
                  {getWeatherIcon(day.weatherCode)}
                </div>
                <p className="forecast-temp">{day.maxTemp}°</p>
                <div className="forecast-minmax">
                  <span className="temp-max">{day.maxTemp}°</span>
                  <span className="temp-min">{day.minTemp}°</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </>
    )}
  </div>
</div>

  );
};

export default WeatherApp;