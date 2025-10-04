const axios = require('axios');

const REST_COUNTRIES_API = 'https://restcountries.com/v3.1';

/**
 * Get currency for a country
 * @param {string} countryName - Name of the country
 * @returns {Promise<string>} - Currency code (e.g., 'USD', 'EUR')
 */
const getCountryCurrency = async (countryName) => {
  try {
    const response = await axios.get(`${REST_COUNTRIES_API}/name/${countryName}`);
    
    if (response.data && response.data.length > 0) {
      const country = response.data[0];
      const currencies = country.currencies;
      
      if (currencies) {
        // Get the first currency code
        const currencyCode = Object.keys(currencies)[0];
        return currencyCode;
      }
    }
    
    // Default to USD if currency not found
    return 'USD';
  } catch (error) {
    console.error('Error fetching country currency:', error.message);
    // Default to USD on error
    return 'USD';
  }
};

/**
 * Get all countries list
 * @returns {Promise<Array>} - List of countries
 */
const getAllCountries = async () => {
  try {
    const response = await axios.get(`${REST_COUNTRIES_API}/all?fields=name,cca2`);
    return response.data.map(country => ({
      name: country.name.common,
      code: country.cca2,
    }));
  } catch (error) {
    console.error('Error fetching countries:', error.message);
    return [];
  }
};

module.exports = {
  getCountryCurrency,
  getAllCountries,
};
