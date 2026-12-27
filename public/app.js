const API = "/api";

const jobsGrid = document.getElementById("jobsGrid");
const searchInput = document.getElementById("searchInput");
const countryFilter = document.getElementById("countryFilter");
const categoryFilter = document.getElementById("categoryFilter");
const typeFilter = document.getElementById("typeFilter");
const displayCountry = document.getElementById("displayCountry");

const modal = document.getElementById("jobModal");
const detailsModal = document.getElementById("detailsModal");
const jobForm = document.getElementById("jobForm");

let vacancies = [];
let categories = [];
let favorites = new Set();
let editingId = null;
let searchTimer;
let exchangeRates = {};

const countries = [
    ["Kazakhstan", "KZT"],
    ["United States", "USD"],
    ["United Kingdom", "GBP"],
    ["Germany", "EUR"],
    ["France", "EUR"],
    ["Italy", "EUR"],
    ["Spain", "EUR"],
    ["Netherlands", "EUR"],
    ["Belgium", "EUR"],
    ["Austria", "EUR"],
    ["Portugal", "EUR"],
    ["Ireland", "EUR"],
    ["Finland", "EUR"],
    ["Greece", "EUR"],
    ["Poland", "PLN"],
    ["Czech Republic", "CZK"],
    ["Switzerland", "CHF"],
    ["Norway", "NOK"],
    ["Sweden", "SEK"],
    ["Denmark", "DKK"],
    ["Turkey", "TRY"],
    ["Russia", "RUB"],
    ["Ukraine", "UAH"],
    ["South Korea", "KRW"],
    ["Japan", "JPY"],
    ["China", "CNY"],
    ["India", "INR"],
    ["Singapore", "SGD"],
    ["Australia", "AUD"],
    ["Canada", "CAD"],
    ["New Zealand", "NZD"],
    ["United Arab Emirates", "AED"],
    ["Saudi Arabia", "SAR"],
    ["Brazil", "BRL"],
    ["Mexico", "MXN"],
    ["South Africa", "ZAR"],
    ["Thailand", "THB"],
    ["Malaysia", "MYR"],
    ["Indonesia", "IDR"],
    ["Vietnam", "VND"],
    ["Georgia", "GEL"],
    ["Uzbekistan", "UZS"],
    ["Kyrgyzstan", "KGS"],
    ["Azerbaijan", "AZN"],
    ["Armenia", "AMD"]
];

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2800);
}

async function request(url, options = {}) {
    const response = await fetch(url, options);
    const text = await response.text();

    let result = {};
    try {
        result = text ? JSON.parse(text) : {};
    } catch {
        throw new Error("Server returned an invalid response");
    }

    if (!response.ok) {
        throw new Error(result.message || result.error || "Request failed");
    }

    return result;
}

function getCurrency(country) {
    return countries.find(item => item[0] === country)?.[1] || "USD";
}

function formatMoney(amount, currency) {
    return new Intl.NumberFormat("en", {
        style: "currency",
        currency,
        maximumFractionDigits: 0
    }).format(amount);
}

function setupCountrySelects() {
    const formCountry = document.getElementById("formCountry");

    countries.forEach(([country, currency]) => {
        const displayOption = new Option(`${country} (${currency})`, country);
        displayCountry.appendChild(displayOption);

        const formOption = new Option(country, country);
        formCountry.appendChild(formOption);
    });

    displayCountry.value = "Kazakhstan";
    formCountry.value = "Kazakhstan";
    document.getElementById("formCurrency").value = "KZT";
}

async function loadCategories() {
    const result = await request(`${API}/categories`);
    categories = result.data || [];

    categoryFilter.innerHTML = '<option value="">All categories</option>';

    const formCategory = document.getElementById("formCategory");
    formCategory.innerHTML = '<option value="">Select category</option>';

    categories.forEach(category => {
        categoryFilter.add(new Option(category.name, category.name));
        formCategory.add(new Option(category.name, category.id));
    });

    document.getElementById("totalCategories").textContent = categories.length;
}

async function loadVacancies() {
    jobsGrid.innerHTML = '<p class="loading">Loading vacancies...</p>';

    try {
        const params = new URLSearchParams();

        if (searchInput.value.trim()) {
            params.set("search", searchInput.value.trim());
        }

        if (countryFilter.value) {
            params.set("country", countryFilter.value);
        }

        if (categoryFilter.value) {
            params.set("category", categoryFilter.value);
        }

        if (typeFilter.value) {
            params.set("job_type", typeFilter.value);
        }

        const result = await request(`${API}/vacancies?${params.toString()}`);

        vacancies = result.data || [];

        document.getElementById("totalJobs").textContent = vacancies.length;
        document.getElementById("resultsCount").textContent =
            `${vacancies.length} vacancies found`;

        renderVacancies();
    } catch (error) {
        jobsGrid.innerHTML =
            `<p class="empty">${escapeHTML(error.message)}. Check your server.</p>`;
    }
}

async function getExchangeRate(from, to) {
    if (from === to) return 1;

    const key = `${from}_${to}`;

    if (exchangeRates[key]) {
        return exchangeRates[key];
    }

    const result = await request(
        `${API}/currency/convert?amount=1&from=${from}&to=${to}`
    );

    const rate = Number(result.data?.rate);

    if (!Number.isFinite(rate)) {
        throw new Error("Invalid exchange rate");
    }

    exchangeRates[key] = rate;
    return rate;
}

async function displaySalary(job) {
    if (job.salary === null || job.salary === undefined || job.salary === "") {
        return '<p class="salary">Salary not specified</p>';
    }

    const amount = Number(job.salary);
    const originalCurrency = job.currency || "USD";
    const selectedCurrency = getCurrency(displayCountry.value);

    if (originalCurrency === selectedCurrency) {
        return `<p class="salary">${escapeHTML(formatMoney(amount, originalCurrency))}</p>`;
    }

    try {
        const rate = await getExchangeRate(originalCurrency, selectedCurrency);
        const converted = amount * rate;

        return `
            <p class="salary">${escapeHTML(formatMoney(converted, selectedCurrency))}</p>
            <p class="original-salary">${escapeHTML(formatMoney(amount, originalCurrency))} · converted</p>
        `;
    } catch {
        return `
            <p class="salary">${escapeHTML(formatMoney(amount, originalCurrency))}</p>
            <p class="original-salary">Conversion unavailable · Original currency</p>
        `;
    }
}

async function renderVacancies() {
    jobsGrid.innerHTML = "";

    if (!vacancies.length) {
        jobsGrid.innerHTML =
            '<p class="empty">No vacancies found. Try changing your filters.</p>';
        return;
    }

    const selectedCurrency = getCurrency(displayCountry.value);

    document.getElementById("currencyNote").textContent =
        `Salary display currency: ${selectedCurrency}`;

    const cards = await Promise.all(vacancies.map(async job => {
        const salaryHTML = await displaySalary(job);
        const saved = favorites.has(job.id);

        return `
            <article class="job-card">
                <div class="job-top">
                    <span class="job-type">${escapeHTML(job.job_type)}</span>
                    <button class="favorite-btn ${saved ? "saved" : ""}"
                        data-favorite="${job.id}" aria-label="Save vacancy">
                        ${saved ? "♥" : "♡"}
                    </button>
                </div>

                <h3>${escapeHTML(job.title)}</h3>
                <p class="company">${escapeHTML(job.company)}</p>
                <p class="job-location">${escapeHTML(job.city || "Location not specified")}, ${escapeHTML(job.country)}</p>
                <p class="job-description">${escapeHTML(job.description)}</p>

                <div class="job-bottom">
                    <div>
                        ${salaryHTML}
                        <p class="category">${escapeHTML(job.category || "Other")}</p>
                    </div>
                    <div class="card-actions">
                        <button class="details-btn" data-details="${job.id}">Details</button>
                        <button class="edit-btn" data-edit="${job.id}">Edit</button>
                        <button class="delete-btn" data-delete="${job.id}">Delete</button>
                    </div>
                </div>
            </article>
        `;
    }));

    jobsGrid.innerHTML = cards.join("");

    jobsGrid.querySelectorAll("[data-favorite]").forEach(button => {
        button.addEventListener("click", () => {
            const id = Number(button.dataset.favorite);

            if (favorites.has(id)) favorites.delete(id);
            else favorites.add(id);

            renderVacancies();
        });
    });

    jobsGrid.querySelectorAll("[data-details]").forEach(button => {
        button.addEventListener("click", () => {
            const job = vacancies.find(item => Number(item.id) === Number(button.dataset.details));
            if (job) showDetails(job);
        });
    });

    jobsGrid.querySelectorAll("[data-edit]").forEach(button => {
        button.addEventListener("click", () => {
            const job = vacancies.find(item => Number(item.id) === Number(button.dataset.edit));
            if (job) openEditForm(job);
        });
    });

    jobsGrid.querySelectorAll("[data-delete]").forEach(button => {
        button.addEventListener("click", async () => {
            const id = Number(button.dataset.delete);

            if (!confirm("Are you sure you want to delete this vacancy?")) return;

            try {
                await request(`${API}/vacancies/${id}`, { method: "DELETE" });
                showToast("Vacancy deleted");
                await loadVacancies();
            } catch (error) {
                showToast(error.message);
            }
        });
    });
}

function showDetails(job) {
    const body = document.getElementById("detailsBody");
    const salary = job.salary == null
        ? "Not specified"
        : `${formatMoney(Number(job.salary), job.currency || "USD")}`;

    body.innerHTML = `
        <h2>${escapeHTML(job.title)}</h2>
        <p>${escapeHTML(job.company)}</p>
        <p>${escapeHTML(job.city || "")}, ${escapeHTML(job.country)}</p>
        <p><strong>Job type:</strong> ${escapeHTML(job.job_type)}</p>
        <p><strong>Category:</strong> ${escapeHTML(job.category || "Other")}</p>
        <div class="detail-salary">${escapeHTML(salary)}</div>
        <p>${escapeHTML(job.description)}</p>
    `;

    detailsModal.classList.add("open");
}

function openCreateForm() {
    editingId = null;
    jobForm.reset();

    document.getElementById("formTitle").textContent = "Add a vacancy";
    document.getElementById("formEyebrow").textContent = "NEW OPPORTUNITY";
    document.getElementById("submitJob").textContent = "Create vacancy";
    document.getElementById("formMessage").textContent = "";

    document.getElementById("formCountry").value = "Kazakhstan";
    document.getElementById("formCurrency").value = "KZT";

    modal.classList.add("open");
}

function openEditForm(job) {
    editingId = job.id;
    jobForm.reset();

    document.getElementById("formTitle").textContent = "Edit vacancy";
    document.getElementById("formEyebrow").textContent = "UPDATE OPPORTUNITY";
    document.getElementById("submitJob").textContent = "Save changes";
    document.getElementById("formMessage").textContent = "";

    jobForm.elements.title.value = job.title || "";
    jobForm.elements.company.value = job.company || "";
    jobForm.elements.country.value = job.country || "Kazakhstan";
    jobForm.elements.city.value = job.city || "";
    jobForm.elements.salary.value = job.salary ?? "";
    jobForm.elements.currency.value = job.currency || getCurrency(job.country);
    jobForm.elements.job_type.value = job.job_type || "";
    jobForm.elements.category_id.value = job.category_id || "";
    jobForm.elements.description.value = job.description || "";

    modal.classList.add("open");
}

document.getElementById("formCountry").addEventListener("change", event => {
    document.getElementById("formCurrency").value = getCurrency(event.target.value);
});

document.getElementById("openModal").addEventListener("click", openCreateForm);

function closeForm() {
    modal.classList.remove("open");
    editingId = null;
}

document.getElementById("closeModal").addEventListener("click", closeForm);
document.getElementById("cancelModal").addEventListener("click", closeForm);

modal.addEventListener("click", event => {
    if (event.target === modal) closeForm();
});

document.getElementById("closeDetails").addEventListener("click", () => {
    detailsModal.classList.remove("open");
});

detailsModal.addEventListener("click", event => {
    if (event.target === detailsModal) detailsModal.classList.remove("open");
});

jobForm.addEventListener("submit", async event => {
    event.preventDefault();

    const formData = new FormData(jobForm);
    const data = Object.fromEntries(formData.entries());

    data.category_id = Number(data.category_id);
    data.salary = data.salary === "" ? null : Number(data.salary);
    data.currency = getCurrency(data.country);

    const button = document.getElementById("submitJob");
    button.disabled = true;
    button.textContent = "Saving...";

    try {
        const url = editingId
            ? `${API}/vacancies/${editingId}`
            : `${API}/vacancies`;

        const method = editingId ? "PATCH" : "POST";

        await request(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        closeForm();
        jobForm.reset();
        showToast(editingId ? "Vacancy updated" : "Vacancy created");
        await loadVacancies();
    } catch (error) {
        document.getElementById("formMessage").textContent = error.message;
    } finally {
        button.disabled = false;
        button.textContent = editingId ? "Save changes" : "Create vacancy";
    }
});

searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadVacancies, 300);
});

countryFilter.addEventListener("change", loadVacancies);
categoryFilter.addEventListener("change", loadVacancies);
typeFilter.addEventListener("change", loadVacancies);

displayCountry.addEventListener("change", () => {
    exchangeRates = {};
    renderVacancies();
});

async function initialize() {
    try {
        setupCountrySelects();
        await loadCategories();

        const all = await request(`${API}/vacancies`);
        const existingCountries = [...new Set(
            (all.data || []).map(job => job.country).filter(Boolean)
        )];

        existingCountries.forEach(country => {
            if (![...countryFilter.options].some(option => option.value === country)) {
                countryFilter.add(new Option(country, country));
            }
        });

        await loadVacancies();
    } catch (error) {
        jobsGrid.innerHTML =
            `<p class="empty">${escapeHTML(error.message)}. Check your backend and database.</p>`;
    }
}

initialize();
