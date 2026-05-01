const express = require('express');
const axios = require('axios');
const path = require('path');
const app = express();
require('dotenv').config();

const { saveSearch } = require('./services/searchHistory');

app.use(express.static('public'));
app.set('view engine', 'pug');

// 1. Main Landing Page
app.get('/', (req, res) => {
  res.render('index');
});

// 2. Current weather endpoint
app.get('/weather', async (req, res) => {
    const city = req.query.city;

    // city validation
    if (!city || city.trim() === '') {
      return res.send('<p class="text-red-500"> Please enter a city name!</p>');
    }

    const encodedCity = encodeURIComponent(city.trim());
    const apiKey = process.env.API_KEY;

    console.log('API Key exists?', !!apiKey); //Should be true
    console.log('City:', city);

    const baseURL = `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&units=imperial&appid=${apiKey}`;
  
    try {
        const response = await axios.get(baseURL);

        // DEBUG: Log what we are passing to the template
        console.log('Weather data being passed:', {
            name: response.data.name,
            hasSys: !!response.data.sys,
            country: response.data.sys?.country,
            fullSys: response.data.sys
        });

        // 🔥 NEW: Save search to Firebase
        await saveSearch(city, response.data);
        console.log(`✅ Saved search for ${city}`);

        // Render only the partial 'weather-card' template
        res.render('partials/weather-card', { weather: response.data });
        } catch (error) {
            console.error('Weather error:', error.response?.status);
            if (error.response?.status === 404) {
                res.send('<p class="text-red-500">City not found!</p>');
            } else {
                res.send('<p class="text-red-500">Error fetching weather data!</p>');
            }
            
        }
    });

// 3. 5-day Forecast Endpoint
app.get('/forecast', async (req, res) => {
    const city = req.query.city;

    // city validation
    if (!city || city.trim() === '') {
        return res.send('<p class="text-red-500">Please enter a city name!</p>');
    }

    const encodedCity = encodeURIComponent(city.trim());
    const apiKey = process.env.API_KEY;
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${encodedCity}&units=imperial&appid=${apiKey}`;

    try {
        const response = await axios.get(forecastURL);
        // Render the parital 'forecast-card' template with forecast data
        res.render('partials/forecast-card', { forecast: response.data });
    } catch (error) {
        console.error('Forecast error:', error.response?.status);
        if (error.response?.status === 404) {
            res.send('<p class="test-red-500">City not found! Cannot get forecast.</p>');
        } else {
            res.send('<p class="text-red-500">Error fetching forecast data!</p>');
        }
    }
});

// Helper function to convert degrees to cardinal direction
function getWindDirection(degrees) {
    const directions = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
}

// Make helper function available in all templates
app.locals.getWindDirection = getWindDirection;


// Endpoint to fetch recent searches
app.get('/recent-searches', async (req, res) => {
    const { getRecentSearches } = require('./services/searchHistory');
    const searches = await getRecentSearches(5);
    res.render('partials/recent-searches', { searches });
});

app.listen(3000, () => {
  console.log('✅ Server started on http://localhost:3000');
});