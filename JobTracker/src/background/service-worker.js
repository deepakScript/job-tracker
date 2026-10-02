/**
 * Background Service Worker for Job Tracker Extension
 * Handles browser actions, badge updates, and web app shortcuts.
 */

const WEB_APP_URL = 'http://localhost:3000';

// Status colors
const STATUS_COLORS = {
    Applied: '#3b82f6',
    interviewing: '#f59e0b',
    offer: '#10b981',
    rejected: '#ef4444',
    Saved: '#8b5cf6'
};

// Listen for tab updates
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        // Tab finished loading
    }
});

// Listen for messages from content scripts or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'openWebApp') {
        const url = message.path ? `${WEB_APP_URL}${message.path}` : `${WEB_APP_URL}/dashboard`;
        chrome.tabs.create({ url });
        return true;
    }

    if (message.action === 'openDashboard') {
        chrome.tabs.create({ url: `${WEB_APP_URL}/dashboard` });
        return true;
    }

    if (message.action === 'openSignIn') {
        chrome.tabs.create({ url: `${WEB_APP_URL}/sign-in` });
        return true;
    }

    if (message.action === 'jobSavedSuccess') {
        if (sender.tab && sender.tab.id) {
            chrome.action.setBadgeText({ text: '✓', tabId: sender.tab.id });
            chrome.action.setBadgeBackgroundColor({ color: '#10b981', tabId: sender.tab.id });
        }
        return true;
    }

    return false;
});

// Extension installed
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        // Open web app on install
        chrome.tabs.create({ url: `${WEB_APP_URL}/dashboard` });
    }
});
