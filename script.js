const inputEl = document.getElementById('country-input');
const btnEl = document.getElementById('search-btn');
const spinnerEl = document.getElementById('loading-spinner');
const infoEl = document.getElementById('country-info');
const bordersEl = document.getElementById('bordering-countries');
const errorEl = document.getElementById('error-message');

/* utility helpers */
function showSpinner() {
    spinnerEl.classList.remove('hidden');
}

function hideSpinner() {
    spinnerEl.classList.add('hidden');
}

function showError(msg) {
    errorEl.textContent = msg;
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

/**
 * main search routine
 * @param {string} countryName
 */
async function searchCountry(countryName) {
    if (!countryName) {
        showError('Please enter a country name.');
        return;
    }

    clearError();
    clearResults();
    showSpinner();

    try {
        const res = await fetch(
            `https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}`
        );

        if (!res.ok) {
            // 404 or other non‑2xx
            throw new Error('Country not found');
        }

        const data = await res.json();
        if (!Array.isArray(data) || data.length === 0) {
            throw new Error('Country not found');
        }

        const country = data[0]; // take the first match

        // build country info HTML
        const name = country.name?.common ?? 'Unknown';
        const capital = Array.isArray(country.capital) ? country.capital[0] : 'N/A';
        const population = typeof country.population === 'number'
            ? country.population.toLocaleString()
            : 'N/A';
        const region = country.region ?? 'N/A';
        const flagSrc = country.flags?.svg || country.flags?.png || '';
        const flagAlt = flagSrc ? `${name} flag` : '';

        infoEl.innerHTML = `
            <h2>${name}</h2>
            <p><strong>Capital:</strong> ${capital}</p>
            <p><strong>Population:</strong> ${population}</p>
            <p><strong>Region:</strong> ${region}</p>
            ${flagSrc ? `<img src="${flagSrc}" alt="${flagAlt}" width="150">` : ''}
        `;

        // borders
        if (Array.isArray(country.borders) && country.borders.length > 0) {
            // fetch neighbours in one request
            const codes = country.borders.join(',');
            const bordRes = await fetch(
                `https://restcountries.com/v3.1/alpha?codes=${codes}`
            );
            if (!bordRes.ok) {
                throw new Error('Failed to load bordering countries');
            }
            const neighbours = await bordRes.json();
            bordersEl.innerHTML = neighbours
                .map(n => {
                    const nName = n.name?.common ?? 'Unknown';
                    const nFlag = n.flags?.svg || n.flags?.png || '';
                    const nAlt = nFlag ? `${nName} flag` : '';
                    return `
                        <div class="border-item">
                            ${nFlag ? `<img src="${nFlag}" alt="${nAlt}" width="80">` : ''}
                            <p>${nName}</p>
                        </div>
                    `;
                })
                .join('');
        } else {
            bordersEl.innerHTML = '<p>No bordering countries</p>';
        }
    } catch (err) {
        console.error(err);
        showError(
            'Sorry, something went wrong. Please check the country name and try again.'
        );
    } finally {
        hideSpinner();
    }
}

/* set up listeners */
btnEl.addEventListener('click', () => {
    searchCountry(inputEl.value.trim());
});

inputEl.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        searchCountry(inputEl.value.trim());
    }
});

/* initialise state */
hideSpinner();
clearError();