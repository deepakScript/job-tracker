/**
 * Popup Script for Job Tracker Extension
 * Integrates directly with Job Application Tracker web app.
 */

import { extractJobFromDOM } from '../utils/jobExtractor.js';

const WEB_APP_URL = 'http://localhost:3000';

let currentTab = null;
let currentSession = null;
let extractedJob = null;

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await initTheme();
        setupEventListeners();

        // Get active tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        currentTab = tab;

        // Check authentication status
        await checkAuthAndLoad();
    } catch (err) {
        console.error('Error during popup initialization:', err);
        showState('unauthState');
    }
});

/**
 * Check user authentication with Job Tracker Web App
 */
async function checkAuthAndLoad() {
    showState('loadingState');
    document.getElementById('loadingText').textContent = 'Connecting to Job Tracker...';

    try {
        const response = await fetch(`${WEB_APP_URL}/api/extension/session`, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            console.warn('Session endpoint returned status:', response.status);
            showState('unauthState');
            return;
        }

        const data = await response.json();

        if (data && data.authenticated && data.user) {
            currentSession = data;
            await renderAuthenticatedView(data);
        } else {
            showState('unauthState');
        }
    } catch (err) {
        console.warn('Could not connect to Job Tracker web app:', err.message);
        showState('unauthState');
    }
}

/**
 * Render view when user is logged in
 */
async function renderAuthenticatedView(session) {
    showState('authState');

    // Display user profile info
    const userDisplayName = document.getElementById('userDisplayName');
    userDisplayName.textContent = session.user.name || session.user.email || 'Logged in';
    userDisplayName.title = session.user.email || '';

    // Populate columns in select dropdown
    const columnSelect = document.getElementById('columnSelect');
    columnSelect.innerHTML = '';

    const columns = session.columns || [];
    if (columns.length === 0) {
        columnSelect.innerHTML = '<option value="" disabled>No columns found</option>';
    } else {
        let appliedOption = null;
        columns.forEach((col) => {
            const opt = document.createElement('option');
            opt.value = col.id;
            opt.textContent = col.name;
            columnSelect.appendChild(opt);

            if (col.name.toLowerCase() === 'applied') {
                appliedOption = opt;
            }
        });

        // Default to "Applied" column if available, else first column
        if (appliedOption) {
            appliedOption.selected = true;
        } else if (columns[0]) {
            columnSelect.value = columns[0].id;
        }
    }

    // Set Job URL
    const jobUrlInput = document.getElementById('jobUrl');
    if (currentTab && currentTab.url) {
        jobUrlInput.value = currentTab.url;
    }

    // Extract job details from current page
    await extractJobDetailsFromPage();
}

/**
 * Extract job details using Chrome scripting
 */
async function extractJobDetailsFromPage() {
    if (!currentTab || !currentTab.id) return;
    if (currentTab.url.startsWith('chrome://') || currentTab.url.startsWith('chrome-extension://')) {
        return;
    }

    try {
        const results = await chrome.scripting.executeScript({
            target: { tabId: currentTab.id },
            func: extractJobFromDOM
        });

        if (results && results[0] && results[0].result) {
            extractedJob = results[0].result;
            populateFormWithExtractedData(extractedJob);
        }
    } catch (err) {
        console.warn('Could not extract job from page:', err.message);
    }
}

/**
 * Populate form inputs with extracted data
 */
function populateFormWithExtractedData(job) {
    const banner = document.getElementById('autoDetectedBanner');
    let detectedAny = false;

    if (job.company) {
        document.getElementById('company').value = job.company;
        detectedAny = true;
    }

    if (job.position) {
        document.getElementById('position').value = job.position;
        detectedAny = true;
    }

    if (job.location) {
        document.getElementById('location').value = job.location;
    }

    if (job.salary) {
        document.getElementById('salary').value = job.salary;
    }

    if (job.tags && job.tags.length > 0) {
        document.getElementById('tags').value = job.tags.join(', ');
    }

    if (job.jobUrl) {
        document.getElementById('jobUrl').value = job.jobUrl;
    }

    if (detectedAny) {
        banner.style.display = 'flex';
        document.getElementById('detectedMsg').textContent = `Detected ${job.position ? '"' + job.position + '"' : 'job'} from page`;
    } else {
        banner.style.display = 'none';
    }
}

/**
 * Handle form submission to save job to Web App
 */
async function handleFormSubmit(e) {
    e.preventDefault();

    const errorEl = document.getElementById('formErrorMessage');
    errorEl.style.display = 'none';

    const saveBtn = document.getElementById('saveJobBtn');
    const saveBtnText = document.getElementById('saveBtnText');
    const saveSpinner = document.getElementById('saveSpinner');

    const form = e.target;
    const formData = new FormData(form);

    const company = (formData.get('company') || '').trim();
    const position = (formData.get('position') || '').trim();
    const columnId = formData.get('columnId');
    const location = (formData.get('location') || '').trim();
    const salary = (formData.get('salary') || '').trim();
    const notes = (formData.get('notes') || '').trim();
    const tagsInput = (formData.get('tags') || '').trim();
    const jobUrl = (formData.get('jobUrl') || currentTab?.url || '').trim();

    if (!company || !position) {
        showError('Company and Position are required.');
        return;
    }

    const tags = tagsInput
        ? tagsInput.split(',').map(t => t.trim()).filter(Boolean)
        : (extractedJob?.tags || []);

    const payload = {
        company,
        position,
        location,
        salary,
        notes,
        tags,
        jobUrl,
        description: extractedJob?.description || '',
        columnId: columnId || undefined,
        boardId: currentSession?.board?.id || undefined
    };

    // Set loading button state
    saveBtn.disabled = true;
    saveBtnText.textContent = 'Saving...';
    saveSpinner.style.display = 'inline-block';

    try {
        const response = await fetch(`${WEB_APP_URL}/api/extension/jobs`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok || result.error) {
            throw new Error(result.error || 'Failed to save job application');
        }

        // Get column name for success message
        const columnSelect = document.getElementById('columnSelect');
        const selectedColumnText = columnSelect.options[columnSelect.selectedIndex]?.text || 'Kanban';

        // Show success state
        showSuccessView(company, position, selectedColumnText);

        // Notify background
        chrome.runtime.sendMessage({ action: 'jobSavedSuccess' });
    } catch (err) {
        console.error('Error saving job:', err);
        showError(err.message || 'Error connecting to server. Please try again.');
    } finally {
        saveBtn.disabled = false;
        saveBtnText.textContent = 'Save to Board';
        saveSpinner.style.display = 'none';
    }
}

/**
 * Show error message in form
 */
function showError(msg) {
    const errorEl = document.getElementById('formErrorMessage');
    errorEl.textContent = msg;
    errorEl.style.display = 'block';
}

/**
 * Show success view
 */
function showSuccessView(company, position, columnName) {
    showState('successState');
    const summary = document.getElementById('successJobSummary');
    summary.textContent = `"${position}" at ${company} was saved directly to your "${columnName}" column.`;
}

/**
 * Switch active state container
 */
function showState(stateId) {
    const states = ['loadingState', 'unauthState', 'authState', 'successState'];
    states.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = (id === stateId) ? 'flex' : 'none';
    });
}

/**
 * Set up click and submit event listeners
 */
function setupEventListeners() {
    // Open Web Dashboard buttons
    const openWebDashboardBtn = document.getElementById('openWebDashboard');
    if (openWebDashboardBtn) {
        openWebDashboardBtn.addEventListener('click', () => {
            chrome.tabs.create({ url: `${WEB_APP_URL}/dashboard` });
        });
    }

    const dashboardLink = document.getElementById('dashboardLink');
    if (dashboardLink) {
        dashboardLink.addEventListener('click', (e) => {
            e.preventDefault();
            chrome.tabs.create({ url: `${WEB_APP_URL}/dashboard` });
        });
    }

    const goToDashboardBtn = document.getElementById('goToDashboardBtn');
    if (goToDashboardBtn) {
        goToDashboardBtn.addEventListener('click', () => {
            chrome.tabs.create({ url: `${WEB_APP_URL}/dashboard` });
            window.close();
        });
    }

    // Sign in button
    const signInBtn = document.getElementById('signInBtn');
    if (signInBtn) {
        signInBtn.addEventListener('click', () => {
            chrome.tabs.create({ url: `${WEB_APP_URL}/sign-in` });
            window.close();
        });
    }

    // Re-check auth button
    const recheckAuthBtn = document.getElementById('recheckAuthBtn');
    if (recheckAuthBtn) {
        recheckAuthBtn.addEventListener('click', checkAuthAndLoad);
    }

    // Track Another Job button
    const saveAnotherBtn = document.getElementById('saveAnotherBtn');
    if (saveAnotherBtn) {
        saveAnotherBtn.addEventListener('click', () => {
            document.getElementById('trackJobForm').reset();
            showState('authState');
            if (currentTab && currentTab.url) {
                document.getElementById('jobUrl').value = currentTab.url;
            }
        });
    }

    // Form submit
    const trackJobForm = document.getElementById('trackJobForm');
    if (trackJobForm) {
        trackJobForm.addEventListener('submit', handleFormSubmit);
    }

    // Theme toggle
    const toggleThemeBtn = document.getElementById('toggleTheme');
    if (toggleThemeBtn) {
        toggleThemeBtn.addEventListener('click', toggleTheme);
    }
}

/**
 * Theme initialization and toggling
 */
async function initTheme() {
    try {
        const stored = await chrome.storage.local.get(['theme']);
        const theme = stored.theme || 'light';
        applyTheme(theme);
    } catch (e) {
        applyTheme('light');
    }
}

async function toggleTheme() {
    const current = document.body.dataset.theme || 'light';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try {
        await chrome.storage.local.set({ theme: next });
    } catch (e) {}
}

function applyTheme(theme) {
    document.body.dataset.theme = theme;
    const themeIcon = document.getElementById('themeIcon');
    if (!themeIcon) return;

    if (theme === 'dark') {
        themeIcon.innerHTML = `
            <path d="M17 13.5C13 13.5 9.5 10 9.5 6C9.5 4.5 10 3 11 2C6.5 2.5 3 6.3 3 11C3 15.9 7.1 20 12 20C16.7 20 20.5 16.5 21 12C20 13 18.5 13.5 17 13.5Z" stroke="currentColor" stroke-width="1.5" fill="none"/>
        `;
    } else {
        themeIcon.innerHTML = `
            <circle cx="10" cy="10" r="4" stroke="currentColor" stroke-width="1.5"/>
            <path d="M10 2v2M10 16v2M18 10h-2M4 10H2M15.5 4.5l-1.4 1.4M5.9 14.1l-1.4 1.4M15.5 15.5l-1.4-1.4M5.9 5.9L4.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        `;
    }
}
