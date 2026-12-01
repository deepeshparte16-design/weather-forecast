
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");

const weatherDescriptions = {
    0: ["Clear Sky", "☀️"],
    1: ["Mainly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Foggy", "🌫️"],
    51: ["Light Drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy Drizzle", "🌧️"],
    61: ["Light Rain", "🌦️"],
    63: ["Moderate Rain", "🌧️"],
    65: ["Heavy Rain", "🌧️"],
    71: ["Light Snow", "🌨️"],
    73: ["Snow", "❄️"],
    75: ["Heavy Snow", "❄️"],
    80: ["Rain Showers", "🌧️"],
    81: ["Rain Showers", "🌧️"],
    82: ["Heavy Showers", "⛈️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with Hail", "⛈️"],
    99: ["Heavy Thunderstorm", "⛈️"]
};

function getWeather(code) {
    return weatherDescriptions[code] || ["Unknown Weather", "🌡️"];
}

// Search city and get its coordinates
async function getWeatherData(city) {
    try {
        message.textContent = `Searching weather for ${city}...`;

        const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("City search failed. Try again.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please enter a valid city.");
        }

        // Use the best matching city result
        const location = geoData.results.find(
            item => item.name.toLowerCase() === city.toLowerCase()
        ) || geoData.results[0];

        message.textContent = `Getting weather for ${location.name}...`;

        const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather data could not be loaded.");
        }

        const data = await weatherResponse.json();

        displayWeather(location, data);

        message.textContent = "";

    } catch (error) {
        console.error(error);
        message.textContent = error.message;
    }
}

// Display current weather
function displayWeather(location, data) {
    const current = data.current;
    const daily = data.daily;

    document.getElementById("city").textContent =
        `${location.name}, ${location.country}`;

    document.getElementById("date").textContent =
        new Date().toLocaleString();

    document.getElementById("temperature").textContent =
        `${Math.round(current.temperature_2m)}°C`;

    const weather = getWeather(current.weather_code);

    document.getElementById("weatherIcon").textContent = weather[1];
    document.getElementById("description").textContent = weather[0];

    document.getElementById("feelsLike").textContent =
        `Feels like ${Math.round(current.apparent_temperature)}°C`;

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("wind").textContent =
        `${current.wind_speed_10m} km/h`;

    document.getElementById("maxTemp").textContent =
        `${Math.round(daily.temperature_2m_max[0])}°C`;

    document.getElementById("minTemp").textContent =
        `${Math.round(daily.temperature_2m_min[0])}°C`;

    displayForecast(daily);
}

// Display seven-day forecast
function displayForecast(daily) {
    const forecast = document.getElementById("forecast");
    forecast.innerHTML = "";

    daily.time.forEach((date, index) => {
        const weather = getWeather(daily.weather_code[index]);

        const day = new Date(date + "T12:00:00")
            .toLocaleDateString("en-US", {
                weekday: "short"
            });

        forecast.innerHTML += `
            <div class="forecast-card">
                <p>${day}</p>
                <div class="icon">${weather[1]}</div>
                <p>${weather[0]}</p>
                <h3>
                    ${Math.round(daily.temperature_2m_max[index])}° /
                    ${Math.round(daily.temperature_2m_min[index])}°
                </h3>
                <small>Max / Min</small>
            </div>
        `;
    });
}

// IMPORTANT: Handle every search submission
searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city.length === 0) {
        message.textContent = "Please enter a city name.";
        return;
    }

    getWeatherData(city);
});

// Load Bhopal only when the website first opens
getWeatherData("Bhopal");
