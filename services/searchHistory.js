const { db } = require('../firebase-config');
const { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } = require('firebase/firestore');

// Save search to Firestore
async function saveSearch(city, weatherData) {
    try {
        const docRef = await addDoc(collection(db, 'searches'), {
            city: city,
            timestamp: serverTimestamp(),
            temperature: weatherData.main.temp,
            conditions: weatherData.weather[0].description,
            humidity: weatherData.main.humidity,
            windSpeed: weatherData.wind.speed
        });
        console.log('Search saved with ID:', docRef.id);
        return docRef.id;
    }   catch (error) {
        console.error('Error saving search:', error);
        return null;
    }
}

// Get recent searches (for future display)
async function getRecentSearches(limitCount = 5) {
    try {
        const q = query(collection(db, 'searches'), orderBy('timestamp', 'desc'), limit(limitCount));
        const querySnapshot = await getDocs(q);
        const searches = [];
        querySnapshot.forEach((doc) => {
            searches.push({ id: doc.id, ...doc.data() });
        });
        return searches;
    } catch (error) {
        console.error('Error getting searches:', error);
        return [];
    }
}

module.exports = { saveSearch, getRecentSearches };