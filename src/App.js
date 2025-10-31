// App.js
import React, { useState, useEffect, useRef } from "react";

const API_KEY = "152b084e379faacca1119b584442041d";

const WeatherApp = () => {
  const [city, setCity] = useState("Chennai");
  const [query, setQuery] = useState("");
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const queryRef = useRef(null);

  useEffect(() => {
    fetchWeather(city);
  }, [city]);

  const fetchWeather = async (cityName) => {
    setLoading(true);
    setError("");
    try {
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=metric&appid=${API_KEY}`
      );
      if (!weatherRes.ok) throw new Error("City not found");

      const weatherData = await weatherRes.json();

      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&units=metric&appid=${API_KEY}`
      );
      if (!forecastRes.ok) throw new Error("Forecast not found");

      const forecastData = await forecastRes.json();

      // Pick one forecast per day (every 8th record, 3h * 8 = 24h)
      const dailyForecast = forecastData.list.filter((_, i) => i % 8 === 0);

      setCurrentWeather(weatherData);
      setForecast(dailyForecast);
    } catch (err) {
      setError(err.message);
      setCurrentWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setError("Please enter a city name");
      return;
    }
    setCity(query.trim());
    setQuery("");
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Live Weather App</h1>

      <form onSubmit={handleSearch} style={styles.form}>
        <input
          ref={queryRef}
          type="text"
          placeholder="Enter city"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={styles.input}
        />
        <button type="submit" style={styles.button}>
          Search
        </button>
      </form>

      {loading && <div style={styles.loading}>Loading...</div>}

      {error && <div style={styles.error}>{error}</div>}

      {currentWeather && (
        <div style={styles.weatherCard}>
          <h2>{currentWeather.name}</h2>
          <p>Temperature: {currentWeather.main.temp}°C</p>
          <p>Humidity: {currentWeather.main.humidity}%</p>
          <p>Condition: {currentWeather.weather[0].description}</p>
        </div>
      )}

      {forecast.length > 0 && (
        <div style={styles.forecastContainer}>
          <h3>5-Day Forecast</h3>
          <div style={styles.forecastGrid}>
            {forecast.map((item) => (
              <div key={item.dt} style={styles.forecastCard}>
                <p>{new Date(item.dt * 1000).toLocaleDateString()}</p>
                <p>Temp: {item.main.temp}°C</p>
                <p>{item.weather[0].description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    fontFamily: "Arial, sans-serif",
    maxWidth: 400,
    margin: "auto",
    padding: 20,
    textAlign: "center",
  },
  title: {
    color: "#007acc",
  },
  form: {
    marginBottom: 20,
  },
  input: {
    padding: 8,
    fontSize: 16,
    width: "70%",
    marginRight: 8,
  },
  button: {
    padding: "8px 16px",
    fontSize: 16,
    cursor: "pointer",
    backgroundColor: "#007acc",
    color: "white",
    border: "none",
  },
  loading: {
    fontSize: 18,
  },
  error: {
    color: "red",
    marginBottom: 10,
  },
  weatherCard: {
    border: "1px solid #007acc",
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  forecastContainer: {
    textAlign: "left",
  },
  forecastGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
    gap: 12,
  },
  forecastCard: {
    border: "1px solid #007acc",
    borderRadius: 8,
    padding: 10,
  },
};

export default WeatherApp;
