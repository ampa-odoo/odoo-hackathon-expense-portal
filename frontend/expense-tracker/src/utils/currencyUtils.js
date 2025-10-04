// Currency utility functions for expense management

/**
 * Convert amount from one currency to another using exchange rates
 * @param {number} amount - The amount to convert
 * @param {string} from - Source currency code (e.g., 'USD')
 * @param {string} to - Target currency code (e.g., 'INR')
 * @param {object} rates - Exchange rates object with currency codes as keys
 * @returns {number} Converted amount
 */
export const convertCurrency = (amount, from, to, rates) => {
  if (from === to) return amount;
  
  // If rates don't include the base currency, assume it's USD with rate 1
  const fromRate = rates[from] || 1;
  const toRate = rates[to] || 1;
  
  // Convert to base currency first, then to target currency
  const baseAmount = amount / fromRate;
  return baseAmount * toRate;
};

/**
 * Format currency amount with proper symbol and formatting
 * @param {number} amount - The amount to format
 * @param {string} currency - Currency code (e.g., 'USD', 'INR')
 * @param {string} locale - Locale for formatting (default: 'en-US')
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount, currency = 'USD', locale = 'en-US') => {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  } catch {
    // Fallback if currency is not supported
    return `${amount.toFixed(2)} ${currency}`;
  }
};

/**
 * Get currency symbol for a given currency code
 * @param {string} currency - Currency code (e.g., 'USD', 'INR')
 * @param {string} locale - Locale for formatting (default: 'en-US')
 * @returns {string} Currency symbol
 */
export const getCurrencySymbol = (currency, locale = 'en-US') => {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(0).replace(/[\d\s,]/g, '');
  } catch {
    // Fallback currency symbols
    const symbols = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      INR: '₹',
      JPY: '¥',
      CAD: 'CA$',
      AUD: 'A$',
      CHF: 'CHF',
      CNY: '¥',
      SEK: 'kr'
    };
    return symbols[currency] || currency;
  }
};

/**
 * Parse currency string to number (removes currency symbols and formatting)
 * @param {string} currencyString - Formatted currency string
 * @returns {number} Numeric value
 */
export const parseCurrency = (currencyString) => {
  if (typeof currencyString === 'number') return currencyString;
  
  // Remove all non-numeric characters except decimal point and minus sign
  const numericString = currencyString.replace(/[^\d.-]/g, '');
  const parsed = parseFloat(numericString);
  
  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Validate if currency code is valid
 * @param {string} currency - Currency code to validate
 * @returns {boolean} True if valid currency code
 */
export const isValidCurrency = (currency) => {
  try {
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    });
    return true;
  } catch {
    return false;
  }
};

/**
 * Get exchange rate between two currencies
 * @param {string} from - Source currency
 * @param {string} to - Target currency
 * @param {object} rates - Exchange rates object
 * @returns {number} Exchange rate
 */
export const getExchangeRate = (from, to, rates) => {
  if (from === to) return 1;
  
  const fromRate = rates[from] || 1;
  const toRate = rates[to] || 1;
  
  return toRate / fromRate;
};

/**
 * Calculate conversion with fees
 * @param {number} amount - Original amount
 * @param {string} from - Source currency
 * @param {string} to - Target currency
 * @param {object} rates - Exchange rates
 * @param {number} feePercentage - Fee percentage (default: 0)
 * @returns {object} Object with convertedAmount, fee, and totalAmount
 */
export const convertWithFees = (amount, from, to, rates, feePercentage = 0) => {
  const convertedAmount = convertCurrency(amount, from, to, rates);
  const fee = convertedAmount * (feePercentage / 100);
  const totalAmount = convertedAmount + fee;
  
  return {
    convertedAmount,
    fee,
    totalAmount,
    rate: getExchangeRate(from, to, rates)
  };
};

/**
 * Mock function to fetch exchange rates (simulates API call)
 * In real implementation, this would call a currency API
 * @param {string} baseCurrency - Base currency for rates
 * @returns {Promise<object>} Exchange rates object
 */
export const fetchExchangeRates = async (baseCurrency = 'USD') => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Mock exchange rates (in real app, fetch from API)
  const mockRates = {
    USD: 1.0,
    EUR: 0.85,
    GBP: 0.73,
    INR: 82.50,
    JPY: 110.0,
    CAD: 1.25,
    AUD: 1.35,
    CHF: 0.92,
    CNY: 6.45,
    SEK: 8.85
  };
  
  // If base currency is not USD, adjust all rates
  if (baseCurrency !== 'USD') {
    const baseRate = mockRates[baseCurrency];
    if (baseRate) {
      const adjustedRates = {};
      Object.keys(mockRates).forEach(currency => {
        adjustedRates[currency] = mockRates[currency] / baseRate;
      });
      return adjustedRates;
    }
  }
  
  return mockRates;
};

/**
 * Get popular currencies list
 * @returns {Array} Array of popular currency objects
 */
export const getPopularCurrencies = () => [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr' }
];

export default {
  convertCurrency,
  formatCurrency,
  getCurrencySymbol,
  parseCurrency,
  isValidCurrency,
  getExchangeRate,
  convertWithFees,
  fetchExchangeRates,
  getPopularCurrencies
};