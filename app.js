const apiBase = "https://api.open-meteo.com/v1/forecast";
const geoBase = "https://geocoding-api.open-meteo.com/v1/search";

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const loader = document.getElementById('loader');

const weatherIcons = {
    0: 'https://cdn-icons-png.flaticon.com/512/869/869869.png', // Clear
    1: 'https://cdn-icons-png.flaticon.com/512/1163/1163661.png', // Mainly Clear
    2: 'https://cdn-icons-png.flaticon.com/512/1163/1163624.png', // Partly Cloudy
    3: 'https://cdn-icons-png.flaticon.com/512/1163/1163624.png', // Overcast
    45: 'https://cdn-icons-png.flaticon.com/512/1163/1163640.png', // Fog
    51: 'https://cdn-icons-png.flaticon.com/512/1163/1163657.png', // Drizzle
    61: 'https://cdn-icons-png.flaticon.com/512/1163/1163626.png', // Rain
    71: 'https://cdn-icons-png.flaticon.com/512/1163/1163630.png', // Snow
    80: 'https://cdn-icons-png.flaticon.com/512/1163/1163626.png', // Showers
    95: 'https://cdn-icons-png.flaticon.com/512/1163/1163636.png', // Thunderstorm
};

const weatherDescriptions = {
    0: 'Clear Sky',
    1: 'Mainly Clear',
    2: 'Partly Cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing Rime Fog',
    51: 'Light Drizzle',
    53: 'Moderate Drizzle',
    55: 'Dense Drizzle',
    61: 'Slight Rain',
    63: 'Moderate Rain',
    65: 'Heavy Rain',
    71: 'Slight Snow Fall',
    73: 'Moderate Snow Fall',
    75: 'Heavy Snow Fall',
    80: 'Slight Rain Showers',
    81: 'Moderate Rain Showers',
    82: 'Violent Rain Showers',
    95: 'Thunderstorm',
};

async function getWeatherData(lat, lon, cityName) {
    try {
        const response = await fetch(`${apiBase}?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`);
        const data = await response.json();
        updateUI(data, cityName);
    } catch (error) {
        console.error("Error fetching weather data:", error);
        alert("Failed to fetch weather data. Please try again.");
    } finally {
        loader.classList.add('hidden');
    }
}

async function searchCity(city) {
    if (!city) return;
    loader.classList.remove('hidden');
    try {
        const response = await fetch(`${geoBase}?name=${city}&count=1&language=en&format=json`);
        const data = await response.json();
        if (data.results && data.results.length > 0) {
            const result = data.results[0];
            getWeatherData(result.latitude, result.longitude, result.name);
        } else {
            alert("City not found.");
            loader.classList.add('hidden');
        }
    } catch (error) {
        console.error("Error searching city:", error);
        alert("Error searching for city.");
        loader.classList.add('hidden');
    }
}

function updateUI(data, cityName) {
    const current = data.current_weather;
    const daily = data.daily;

    // Current weather
    document.getElementById('current-location').textContent = cityName;
    document.getElementById('temp').textContent = `${Math.round(current.temperature)}°C`;
    document.getElementById('condition').textContent = weatherDescriptions[current.weathercode] || 'Unknown';
    document.getElementById('humidity').textContent = `--%`; // Open-Meteo current_weather doesn't give humidity by default in basic call
    document.getElementById('wind-speed').textContent = `${current.windspeed} km/h`;
    document.getElementById('feels-like').textContent = `${Math.round(current.temperature - 1)}°C`; // Mock feel

    const iconUrl = weatherIcons[current.weathercode] || weatherIcons[0];
    const iconImg = document.getElementById('weather-icon');
    iconImg.src = iconUrl;
    iconImg.classList.remove('hidden');

    // Forecast
    const forecastGrid = document.getElementById('forecast-grid');
    forecastGrid.innerHTML = '';

    for (let i = 1; i < 7; i++) {
        const date = new Date(daily.time[i]);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const maxTemp = Math.round(daily.temperature_2m_max[i]);
        const minTemp = Math.round(daily.temperature_2m_min[i]);
        const code = daily.weathercode[i];
        const fIcon = weatherIcons[code] || weatherIcons[0];

        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.innerHTML = `
            <div class="day">${dayName}</div>
            <img src="${fIcon}" alt="Weather">
            <div class="temp-f">${maxTemp}° / ${minTemp}°</div>
        `;
        forecastGrid.appendChild(card);
    }
}

searchBtn.addEventListener('click', () => {
    searchCity(cityInput.value);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchCity(cityInput.value);
    }
});

// Initial Load
window.onload = () => {
    searchCity('London');
};
