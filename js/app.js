// Main Application Logic
// Handles navigation, time display, and general app functionality

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    updateTime();
    setInterval(updateTime, 1000);
    loadDashboard();
    checkMedicationReminders();
    setInterval(checkMedicationReminders, 60000); // Check every minute
});

// Initialize application
function initializeApp() {
    // Navigation
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetSection = btn.getAttribute('data-section');
            switchSection(targetSection);
            
            // Update active state
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Settings
    loadSettings();
    document.getElementById('soundAlerts').addEventListener('change', saveSettings);
    document.getElementById('reminderNotifications').addEventListener('change', saveSettings);

    // Clear all data
    document.getElementById('clearAllData').addEventListener('click', clearAllData);
}

// Switch between sections
function switchSection(sectionId) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    document.getElementById(sectionId).classList.add('active');

    // Reload section-specific data
    if (sectionId === 'dashboard') {
        loadDashboard();
    } else if (sectionId === 'medications') {
        loadMedications();
    } else if (sectionId === 'health') {
        loadHealthHistory();
    } else if (sectionId === 'settings') {
        loadEmergencyContact();
    }
}

// Update current time display
function updateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    document.getElementById('currentTime').textContent = now.toLocaleString('en-IN', options);
}

// Load dashboard data
function loadDashboard() {
    loadDailyQuote();
    loadTodaysMedications();
    loadRecentHealthData();
    displayEmergencyContactOnDashboard();
}

// Daily wellness quotes
const wellnessQuotes = [
    "Health is the greatest gift, contentment the greatest wealth.",
    "Take care of your body. It's the only place you have to live.",
    "A healthy outside starts from the inside.",
    "Happiness is the highest form of health.",
    "The first wealth is health.",
    "To keep the body in good health is a duty.",
    "Your health is an investment, not an expense.",
    "Every day is a new beginning. Take a deep breath and start again.",
    "Small steps every day lead to big changes.",
    "Your body hears everything your mind says. Stay positive!"
];

function loadDailyQuote() {
    const today = new Date().toDateString();
    const savedDate = localStorage.getItem('quoteDate');
    let quoteIndex;

    if (savedDate !== today) {
        quoteIndex = Math.floor(Math.random() * wellnessQuotes.length);
        localStorage.setItem('quoteDate', today);
        localStorage.setItem('quoteIndex', quoteIndex);
    } else {
        quoteIndex = localStorage.getItem('quoteIndex') || 0;
    }

    document.getElementById('dailyQuote').textContent = wellnessQuotes[quoteIndex];
}

// Load today's medications for dashboard
function loadTodaysMedications() {
    const medications = JSON.parse(localStorage.getItem('medications') || '[]');
    const container = document.getElementById('todayMedsList');

    if (medications.length === 0) {
        container.innerHTML = '<p class="empty-state">No medications added yet.</p>';
        return;
    }

    let html = '<ul style="list-style: none; padding: 0;">';
    medications.forEach(med => {
        html += `
            <li style="padding: 0.5rem 0; border-bottom: 1px solid #eee; font-size: 1.1rem;">
                <strong>${med.name}</strong> - ${med.dosage} at ${med.time}
            </li>
        `;
    });
    html += '</ul>';
    container.innerHTML = html;
}

// Load recent health data for dashboard
function loadRecentHealthData() {
    const healthRecords = JSON.parse(localStorage.getItem('healthRecords') || '[]');
    const container = document.getElementById('recentHealthData');

    if (healthRecords.length === 0) {
        container.innerHTML = '<p class="empty-state">No health records yet.</p>';
        return;
    }

    const recentRecords = healthRecords.slice(-3).reverse();
    let html = '<ul style="list-style: none; padding: 0;">';
    recentRecords.forEach(record => {
        html += `
            <li style="padding: 0.5rem 0; border-bottom: 1px solid #eee; font-size: 1.1rem;">
                <strong>${getHealthTypeLabel(record.type)}</strong>: ${formatHealthValue(record)}
                <br><small style="color: #666;">${new Date(record.timestamp).toLocaleString()}</small>
            </li>
        `;
    });
    html += '</ul>';
    container.innerHTML = html;
}

function getHealthTypeLabel(type) {
    const labels = {
        'bp': 'Blood Pressure',
        'sugar': 'Blood Sugar',
        'temp': 'Temperature',
        'weight': 'Weight',
        'heart': 'Heart Rate'
    };
    return labels[type] || type;
}

function formatHealthValue(record) {
    if (record.type === 'bp') {
        return `${record.systolic}/${record.diastolic} mmHg`;
    }
    const units = {
        'sugar': 'mg/dL',
        'temp': '°C',
        'weight': 'kg',
        'heart': 'bpm'
    };
    return `${record.value} ${units[record.type] || ''}`;
}

// Display emergency contact on dashboard
function displayEmergencyContactOnDashboard() {
    const contact = JSON.parse(localStorage.getItem('emergencyContact') || 'null');
    const container = document.getElementById('emergencyContactDisplay');

    if (!contact) {
        container.innerHTML = '<p>Not set yet. Go to Settings to add.</p>';
        return;
    }

    container.innerHTML = `
        <p><strong>Name:</strong> ${contact.name}</p>
        <p><strong>Phone:</strong> ${contact.phone}</p>
        <p><strong>Relation:</strong> ${contact.relation || 'Not specified'}</p>
    `;
}

// Settings
function loadSettings() {
    const soundAlerts = localStorage.getItem('soundAlerts') !== 'false';
    const reminderNotifications = localStorage.getItem('reminderNotifications') !== 'false';

    document.getElementById('soundAlerts').checked = soundAlerts;
    document.getElementById('reminderNotifications').checked = reminderNotifications;
}

function saveSettings() {
    const soundAlerts = document.getElementById('soundAlerts').checked;
    const reminderNotifications = document.getElementById('reminderNotifications').checked;

    localStorage.setItem('soundAlerts', soundAlerts);
    localStorage.setItem('reminderNotifications', reminderNotifications);

    showToast('Settings saved successfully!');
}

// Check medication reminders
function checkMedicationReminders() {
    const reminderEnabled = localStorage.getItem('reminderNotifications') !== 'false';
    if (!reminderEnabled) return;

    const medications = JSON.parse(localStorage.getItem('medications') || '[]');
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    medications.forEach(med => {
        if (med.time === currentTime) {
            showMedicationReminder(med);
        }
    });
}

function showMedicationReminder(medication) {
    const soundEnabled = localStorage.getItem('soundAlerts') !== 'false';
    
    if (soundEnabled) {
        playReminderSound();
    }

    showToast(`⏰ Reminder: Take ${medication.name} (${medication.dosage})`);
}

function playReminderSound() {
    // Create a simple beep sound using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// Clear all data
function clearAllData() {
    if (confirm('Are you sure you want to delete ALL data? This cannot be undone!')) {
        if (confirm('This will delete all medications, health records, and settings. Continue?')) {
            localStorage.removeItem('medications');
            localStorage.removeItem('healthRecords');
            showToast('All data cleared successfully!');
            loadDashboard();
        }
    }
}

// Toast notification
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast show';
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}