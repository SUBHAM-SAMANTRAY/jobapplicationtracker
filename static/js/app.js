// State
let applications = [];
let companies = [];
let currentFilter = 'ALL';
let currentSearch = '';

// DOM Elements
const appContainer = document.getElementById('applications-container');
const modal = document.getElementById('add-modal');
const form = document.getElementById('application-form');
const searchInput = document.getElementById('search-input');
const filterSelect = document.getElementById('filter-status');
const modalTitle = document.querySelector('.modal-header h2');

// API Base URL
const API_URL = '/api';

// Fetch Data
async function fetchData() {
    try {
        const [appRes, compRes] = await Promise.all([
            fetch(`${API_URL}/applications/`),
            fetch(`${API_URL}/companies/`)
        ]);

        applications = await appRes.json();
        companies = await compRes.json();

        renderDashboard();
        renderApplications();
    } catch (error) {
        console.error('Error fetching data:', error);
        appContainer.innerHTML = '<p class="text-center">Failed to load data.</p>';
    }
}

// Render Stats
function renderDashboard() {
    document.getElementById('total-applications').textContent = applications.length;
    document.getElementById('total-interviews').textContent = applications.filter(a => a.status === 'INTERVIEWING').length;
    document.getElementById('total-offers').textContent = applications.filter(a => a.status === 'OFFER').length;
}

// Render Cards
function renderApplications() {
    // Filter logic
    let filteredApps = applications.filter(app => {
        const matchesStatus = currentFilter === 'ALL' || app.status === currentFilter;
        const matchesSearch = app.company_name.toLowerCase().includes(currentSearch.toLowerCase()) ||
            app.role.toLowerCase().includes(currentSearch.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    if (filteredApps.length === 0) {
        appContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No matching applications found.</p>';
        return;
    }

    appContainer.innerHTML = filteredApps.map(app => `
        <div class="app-card">
            <div class="card-actions">
                <button class="action-btn" onclick="openModal(${app.id})" title="Edit">✎</button>
                <button class="action-btn delete" onclick="deleteApplication(event, ${app.id})" title="Delete">×</button>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: start;">
                <div class="company-name">${app.company_name}</div>
                <div class="status-badge status-${app.status.toLowerCase()}">${app.status}</div>
            </div>
            <div class="role-name">${app.role}</div>
            <div style="font-size: 0.875rem; color: var(--text-secondary);">
                Applied: ${app.applied_date}
            </div>
        </div>
    `).join('');
}

// Event Listeners for Search/Filter
searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value.trim();
    renderApplications();
});

filterSelect.addEventListener('change', (e) => {
    currentFilter = e.target.value;
    renderApplications();
});

// Interactions
function openModal(appId = null) {
    modal.classList.add('active');

    if (appId) {
        // Edit Mode
        const app = applications.find(a => a.id === appId);
        modalTitle.textContent = 'Edit Application';
        document.getElementById('app-id').value = app.id;
        form.elements['company_name'].value = app.company_name;
        form.elements['role'].value = app.role;
        form.elements['applied_date'].value = app.applied_date;
        form.elements['status'].value = app.status;
    } else {
        // Create Mode
        modalTitle.textContent = 'New Application';
        document.getElementById('app-id').value = '';
        form.reset();
        document.querySelector('input[name="applied_date"]').valueAsDate = new Date();
    }
}

function closeModal() {
    modal.classList.remove('active');
    setTimeout(() => {
        form.reset();
        document.getElementById('app-id').value = '';
    }, 300);
}

// Form Submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    const appId = document.getElementById('app-id').value;

    try {
        // 1. Check if Company exists (Logic simplified, assumes uniqueness by name for demo)
        let companyId;
        const existingCompany = companies.find(c => c.name.toLowerCase() === data.company_name.toLowerCase());

        if (existingCompany) {
            companyId = existingCompany.id;
        } else {
            const newCompRes = await fetch(`${API_URL}/companies/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCookie('csrftoken')
                },
                body: JSON.stringify({ name: data.company_name })
            });
            const newComp = await newCompRes.json();
            companyId = newComp.id;
            companies.push(newComp); // Update local cache
        }

        // 2. Prepare Payload
        const appPayload = {
            company: companyId,
            role: data.role,
            status: data.status,
            applied_date: data.applied_date
        };

        // 3. Send Request (POST or PATCH)
        let url = `${API_URL}/applications/`;
        let method = 'POST';

        if (appId) {
            url += `${appId}/`;
            method = 'PATCH';
        }

        const res = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken')
            },
            body: JSON.stringify(appPayload)
        });

        if (res.ok) {
            closeModal();
            fetchData(); // Reload data
        } else {
            alert('Error saving application');
        }

    } catch (error) {
        console.error('Error submitting form:', error);
        alert('Something went wrong');
    }
});

// Delete Application
async function deleteApplication(event, id) {
    event.stopPropagation(); // Prevent card click
    if (!confirm('Are you sure you want to delete this application?')) return;

    try {
        const res = await fetch(`${API_URL}/applications/${id}/`, {
            method: 'DELETE',
            headers: {
                'X-CSRFToken': getCookie('csrftoken')
            }
        });

        if (res.ok) {
            fetchData();
        } else {
            alert('Failed to delete');
        }
    } catch (error) {
        console.error(error);
    }
}

// Helper for CSRF
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// Start
fetchData();

// Close modal on click outside
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});
