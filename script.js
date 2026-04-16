const amountInput = document.getElementById('amount');
const fromCurrency = document.getElementById('from-currency');
const toCurrency = document.getElementById('to-currency');
const convertBtn = document.getElementById('convert-btn');
const exchangeRateText = document.getElementById('exchange-rate');
const resultText = document.getElementById('result');

const API_URL = 'https://open.er-api.com/v6';
let latestRates = {};

function getCurrencyDisplayName(code) {
  if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
    try {
      const displayNames = new Intl.DisplayNames(['en'], { type: 'currency' });
      const name = displayNames.of(code);
      return name || code;
    } catch (error) {
      return code;
    }
  }
  return code;
}

async function fetchRates(base) {
  const response = await fetch(`${API_URL}/latest/${encodeURIComponent(base)}`);
  if (!response.ok) {
    throw new Error('Unable to load exchange rates');
  }
  const data = await response.json();
  if (data.result !== 'success') {
    throw new Error(data['error-type'] || 'Unable to load exchange rates');
  }
  return data.rates;
}

function populateCurrencySelectors(currencyCodes) {
  fromCurrency.innerHTML = '';
  toCurrency.innerHTML = '';
  currencyCodes.forEach((code) => {
    const label = `${code} — ${getCurrencyDisplayName(code)}`;
    const optionFrom = document.createElement('option');
    const optionTo = document.createElement('option');
    optionFrom.value = code;
    optionFrom.textContent = label;
    optionTo.value = code;
    optionTo.textContent = label;
    fromCurrency.appendChild(optionFrom);
    toCurrency.appendChild(optionTo);
  });
  fromCurrency.value = 'USD';
  toCurrency.value = 'EUR';
}

function displayResult(amount, from, to, rate) {
  const converted = amount * rate;
  resultText.textContent = `${amount.toLocaleString()} ${from} = ${converted.toFixed(4)} ${to}`;
  exchangeRateText.textContent = `1 ${from} = ${rate.toFixed(6)} ${to}`;
}

function displayError(message) {
  exchangeRateText.textContent = message;
  resultText.textContent = '';
}

async function convertCurrency() {
  const amount = parseFloat(amountInput.value);
  const from = fromCurrency.value;
  const to = toCurrency.value;

  if (Number.isNaN(amount) || amount < 0) {
    displayError('Enter a valid amount to convert.');
    return;
  }

  try {
    exchangeRateText.textContent = 'Getting latest rate...';
    const rates = await fetchRates(from);
    const rate = rates[to];

    if (!rate) {
      throw new Error('Rate unavailable for selected currency pair.');
    }

    latestRates = rates;
    displayResult(amount, from, to, rate);
  } catch (error) {
    displayError(error.message || 'Conversion failed. Try again later.');
  }
}

async function initializeConverter() {
  try {
    exchangeRateText.textContent = 'Loading currency list...';
    const rates = await fetchRates('USD');
    const currencyCodes = Object.keys(rates).sort();
    populateCurrencySelectors(currencyCodes);
    latestRates = rates;
    await convertCurrency();
  } catch (error) {
    displayError(error.message || 'Unable to initialize converter.');
  }
}

convertBtn.addEventListener('click', convertCurrency);
amountInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    convertCurrency();
  }
});

initializeConverter();
