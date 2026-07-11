const photos = [
    "photos/FB_IMG_1732851535848.jpg",
    "photos/IMG_8925.jpeg",
    "photos/IMG_8962.jpeg"
];

let photoIndex = 0;

function rotatePhotos() {
    const slideshow = document.getElementById("slideshow");

    console.log("Showing:", photos[photoIndex]);

    slideshow.style.backgroundImage =
        `url('${photos[photoIndex]}')`;

    photoIndex = (photoIndex + 1) % photos.length;
}

function updateClock() {
    const now = new Date();

    const time = now.toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit'
    });

    const date = now.toLocaleDateString([], {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });

    const timeEl = document.getElementById("time");
    const dateEl = document.getElementById("date");

    if (timeEl) timeEl.textContent = time;
    if (dateEl) dateEl.textContent = date;
}

// init
rotatePhotos();
updateClock();

// loops
setInterval(rotatePhotos, 10000);
setInterval(updateClock, 1000);

function loadMonthTitle() {
    const now = new Date();

    const month = now.toLocaleDateString([], {
        month: "long",
        year: "numeric"
    });

    document.getElementById("month-title").textContent = month;
}

loadMonthTitle();
function loadCalendar() {
    const grid = document.getElementById("calendar-grid");

    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const firstDay = new Date(year, month, 1);
    const startDay = firstDay.getDay();

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let html = `
        <div class="weekdays">
            <div>Su</div>
            <div>Mo</div>
            <div>Tu</div>
            <div>We</div>
            <div>Th</div>
            <div>Fr</div>
            <div>Sa</div>
        </div>
        <div class="days">
    `;

    for (let i = 0; i < startDay; i++) {
        html += `<div></div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
        if (day === today.getDate()) {
            html += `<div class="today">${day}</div>`;
        } else {
            html += `<div>${day}</div>`;
        }
    }

    html += `</div>`;

    grid.innerHTML = html;
}

loadCalendar();

async function loadWeather() {
    const weatherCurrent = document.getElementById("weather-current");
    const weatherForecast = document.getElementById("weather-forecast");

    try {
        // Free no-key weather API (Open-Meteo)
        const response = await fetch(
            "https://api.open-meteo.com/v1/forecast?latitude=41.26&longitude=-95.93&daily=temperature_2m_max,temperature_2m_min,weathercode&current_weather=true&temperature_unit=fahrenheit&timezone=auto"
        );

        const data = await response.json();

        const current = data.current_weather;
        const daily = data.daily;

        // Current weather
        weatherCurrent.innerHTML = `
            ${Math.round(current.temperature)}°F
            ${getWeatherIcon(current.weathercode)}
        `;

        // 5-day forecast
        let forecastHTML = "";

        const todayString = new Date().toISOString().split("T")[0];

let startIndex = daily.time.indexOf(todayString);

if (startIndex === -1) {
    startIndex = 0;
}

for (let i = startIndex; i < startIndex + 5; i++) {
    const date = new Date(daily.time[i]);
            const dayName = date.toLocaleDateString([], { weekday: "short" });

            forecastHTML += `
                <div class="forecast-day">
                    <div>${dayName}</div>
                    <div>${getWeatherIcon(daily.weathercode[i])}</div>
                    <div>${Math.round(daily.temperature_2m_max[i])}°</div>
                </div>
            `;
        }

        weatherForecast.innerHTML = forecastHTML;

    } catch (err) {
        console.error("Weather error:", err);
    }
}

function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    if (code <= 3) return "⛅";
    if (code <= 48) return "🌫️";
    if (code <= 67) return "🌧️";
    if (code <= 77) return "❄️";
    if (code <= 82) return "🌦️";
    return "⛈️";
}

loadWeather();

async function loadEvents() {
    const eventsList = document.getElementById("events-list");

    if (typeof ICAL === "undefined") {
        console.error("ICAL library not loaded");
        eventsList.innerHTML = "Calendar library failed to load";
        return;
    }

    try {
        const url = "https://api.allorigins.win/raw?url=" +
encodeURIComponent("https://calendar.google.com/calendar/ical/mikesommer07%40gmail.com/private-0451312e01dd8ff0d4d716ab90aca9fd/basic.ics");

const response = await fetch(url);
        const data = await response.text();
        console.log(data.substring(0, 200));

        const jcalData = ICAL.parse(data);
        const comp = new ICAL.Component(jcalData);
        const vevents = comp.getAllSubcomponents("vevent");

        const now = new Date();
const future = new Date();
future.setDate(now.getDate() + 7);

let events = []; // ✅ THIS IS REQUIRED

vevents.forEach(event => {
    const e = new ICAL.Event(event);

    const start = e.startDate.toJSDate();
    const end = e.endDate ? e.endDate.toJSDate() : start;

    const isInRange =
        (start <= future && end >= now);

    if (isInRange) {
        events.push({
            title: e.summary,
            date: start
        });
    }
});

        events.sort((a, b) => a.date - b.date);

        if (events.length === 0) {
            eventsList.innerHTML = "No upcoming events";
            return;
        }

        eventsList.innerHTML = events.slice(0, 8).map(e => {
            return `
                <div>
                    <strong>${e.date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</strong>
                    - ${e.title}
                </div>
            `;
        }).join("");

    } catch (err) {
        console.error("Calendar error:", err);
        eventsList.innerHTML = "Failed to load events";
    }
}

loadEvents();