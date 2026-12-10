// Run geolocation on page load
window.addEventListener("load", getUserLocation);

// Search button in case user wants privacy or searches manually
document.getElementById("search").addEventListener("click", getLocation);

// Geolocation API
function getUserLocation() {
  if ("geolocation" in navigator) {
    document.getElementById("locationName").innerHTML = "Detecting your location...";
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        getWeather(lat, lon, "Current Location");
      },
      (error) => {
        console.warn("Geolocation denied or unavailable:", error.message);
        document.getElementById("locationName").innerHTML =
          "Location access denied. Search for a city above!";
      }
    );
  } else {
    document.getElementById("locationName").innerHTML = "Search for a city above!";
  }
}

// API call to get the location from text search
async function getLocation() {
  console.log("I fired!");
  clearData();
  let input = document.getElementById("location").value;
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(input)}&format=jsonv2`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.log(`Error: Server status is: ${response.status}`);
    }
    const json = await response.json();

    if (json == "") {
      document.getElementById("locationName").innerHTML =
        "No search results found, please refine your search.";
    } else if (json.length > 1) {
      document.getElementById("locationName").innerHTML =
        "We found multiple results. Please add one of these to your search.";
      for (let j = 0; j < json.length; j++) {
        document.getElementById("locationName").innerHTML += `<p>${json[j].display_name}</p>`;
      }
    } else {
      getWeather(json[0].lat, json[0].lon, input);
    }
  } catch (error) {
    console.error(error.message);
  }
}

// Fetch weather data including sunrise and sunset
async function getWeather(lat, long, locationLabel) {
  console.log(`the lat and long is: ${lat} and ${long}`);
  // Added sunrise, sunset, and timezone=auto
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset&current=temperature_2m,weather_code&timezone=auto&past_days=0&forecast_days=7&wind_speed_unit=mph&temperature_unit=fahrenheit`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.log(`Error: Server status is: ${response.status}`);
    }
    const json = await response.json();

    clearData();
    generateCard(json.daily, json.current, locationLabel);
  } catch (error) {
    console.error(error.message);
  }
}

function clearData() {
  document.getElementById("weatherCodeNow").innerHTML = "";
  document.getElementById("locationName").innerHTML = "";
  document.getElementById("weatherNow").innerHTML = "";
  document.getElementById("highlow").innerHTML = "";
}

// Helper to convert "2026-12-10T07:15" into "7:15 AM"
function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function generateCard(daily, current, displayName) {
  document.getElementById("weatherCodeNow").innerHTML = generateEmojii(
    current.weather_code
  );
  document.getElementById("locationName").innerHTML = displayName;
  document.getElementById("location").value = "";
  document.getElementById("weatherNow").innerHTML = `${current.temperature_2m}°F`;

  for (let y = 0; y < 7; y++) {
    const sunriseTime = formatTime(daily.sunrise[y]);
    const sunsetTime = formatTime(daily.sunset[y]);

    document.getElementById("highlow").innerHTML += `
      <div>
        <h5>${daily.time[y]}</h5>
        <span>${generateEmojii(daily.weather_code[y])}</span>
        <strong>High</strong><br/> ${daily.temperature_2m_max[y]}°F<br/>
        <strong>Low</strong>:<br/> ${daily.temperature_2m_min[y]}°F<br/>
        <strong>Sunrise</strong>:<br/> ${sunriseTime}<br/>
        <strong>Sunset</strong>:<br/> ${sunsetTime}
      </div>`;
  }
}

// our weather emojii!!

function generateEmojii(weatherCode) {
  // FED DATA TO CLAUDE AI FROM DOCUMENTATION WITH PROMPT:
  //https://open-meteo.com/en/docs?hourly=&daily=temperature_2m_max,temperature_2m_min,weather_code&current=temperature_2m,weather_code&temperature_unit=fahrenheit&wind_speed_unit=mph (TRANSFORM the WEATHER CODES INTO A SWITCH CASE STATEMENT WITH EMOJIIS)
  switch (weatherCode) {
    case 0:
      return "☀️"; // Clear sky
    case 1:
    case 2:
    case 3:
      return "🌤️"; // Mainly clear, partly cloudy, and overcast
    case 45:
    case 48:
      return "🌫️"; // Fog and depositing rime fog
    case 51:
    case 53:
    case 55:
      return "🌦️"; // Drizzle: Light, moderate, and dense intensity
    case 56:
    case 57:
      return "🌧️"; // Freezing Drizzle: Light and dense intensity
    case 61:
    case 63:
    case 65:
      return "🌧️"; // Rain: Slight, moderate and heavy intensity
    case 66:
    case 67:
      return "🌨️"; // Freezing Rain: Light and heavy intensity
    case 71:
    case 73:
    case 75:
      return "❄️"; // Snow fall: Slight, moderate, and heavy intensity
    case 77:
      return "🌨️"; // Snow grains
    case 80:
    case 81:
    case 82:
      return "⛈️"; // Rain showers: Slight, moderate, and violent
    case 85:
    case 86:
      return "🌨️"; // Snow showers slight and heavy
    case 95:
      return "⛈️"; // Thunderstorm: Slight or moderate
    case 96:
    case 99:
      return "🌩️"; // Thunderstorm with slight and heavy hail
    default:
      return "🌡️"; // Unknown
  }
}