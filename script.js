const inputEl = document.getElementById('country-input');
const btnEl = document.getElementById('search-btn');
const spinnerEl = document.getElementById('loading-spinner');
const infoEl = document.getElementById('country-info');
const bordersEl = document.getElementById('bordering-countries');
const errorEl = document.getElementById('error-message');

function showSpinner() {
    spinnerEl.classList.remove('hidden');
}

function hideSpinner() {
    spinnerEl.classList.add('hidden');
}

function showError(message) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
}

function clearError() {
    errorEl.textContent = '';
    errorEl.classList.add('hidden');
}

function clearResults() {
    infoEl.innerHTML = '';
    bordersEl.innerHTML = '';
}

async function searchCountry(countryName) {
    if (!countryName) {
        showError('Please enter a country name.');
        return;
    }

    clearError();
    clearResults();
    showSpinner();

    try {
        const res = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}`);
        if (!res.ok) {
            throw new Error('Country not found');
        }

        const data = await res.json();
        const country = data[0];
        if (!country) {
            throw new Error('Country not found');
        }

        // main country info
        infoEl.innerHTML = `
            <h2>${country.name.common}</h2>
            <p><strong>Capital:</strong> ${country.capital ? country.capital[0] : 'N/A'}</p>
            <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
            <p><strong>Region:</strong> ${country.region}</p>
            <img src="${country.flags.svg}" alt="${country.name.common} flag" width="150">
        `;

        // bordering countries
        if (country.borders && country.borders.length > 0) {
            // fetch neighbours by code
            const codes = country.borders.join(',');
            const bordersRes = await fetch(`https://restcountries.com/v3.1/alpha?codes=${codes}`);
            if (!bordersRes.ok) {
                throw new Error('Failed to load bordering countries');
            }
            const neighbours = await bordersRes.json();

            bordersEl.innerHTML = neighbours
                .map(n => `
                    <div class="border-item">
                        <img src="${n.flags.svg}" alt="${n.name.common} flag" width="80">
                        <p>${n.name.common}</p>
                    </div>
                `)
                .join('');
        } else {
            bordersEl.innerHTML = '<p>No bordering countries</p>';
        }
    } catch (err) {
        console.error(err);
        showError('Sorry, we couldn’t find that country. Please try another name.');
    } finally {
        hideSpinner();
    }
}

// event listeners
btnEl.addEventListener('click', () => {
    searchCountry(inputEl.value.trim());
});

inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        searchCountry(inputEl.value.trim());
    }
});

// hide elements initially
hideSpinner();
clearError();
