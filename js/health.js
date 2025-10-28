// Health Tracking Module
// Handles health data entry and history

document.addEventListener('DOMContentLoaded', function() {
    initializeHealthModule();
});

function initializeHealthModule() {
    // Form submission
    document.getElementById('healthForm').addEventListener('submit', handleHealthSubmit);
    
    // Health type change
    document.getElementById('healthType').addEventListener('change', handleHealthTypeChange);
    
    // Load health history
    loadHealthHistory();
}

// Handle health type selection change
function handleHealthTypeChange(e) {
    const type = e.target.value;
    const bpFields = document.getElementById('bpFields');
    const singleValueField = document.getElementById('singleValueField');
    const singleValueLabel = document.getElementById('singleValueLabel');
    const unitLabel = document.getElementById('unitLabel');

    // Hide all fields first
    bpFields.style.display = 'none';
    singleValueField.style.display = 'none';

    if (type === 'bp') {
        bpFields.style.display = 'block';
    } else if (type) {
        singleValueField.style.display = 'block';
        
        // Set label and unit based on type
        const config = {
            'sugar': { label: 'Blood Sugar Level', unit: 'mg/dL' },
            'temp': { label: 'Body Temperature', unit: '°C' },
            'weight': { label: 'Weight', unit: 'kg' },
            'heart': { label: 'Heart Rate', unit: 'bpm' }
        };

        if (config[type]) {
            singleValueLabel.textContent = config[type].label;
            unitLabel.textContent = config[type].unit;
        }
    }
}

// Handle health form submission
function handleHealthSubmit(e) {
    e.preventDefault();

    const type = document.getElementById('healthType').value;
    const notes = document.getElementById('healthNotes').value.trim();

    if (!type) {
        showToast('Please select a health metric type');
        return;
    }

    let healthRecord = {
        id: Date.now(),
        type: type,
        timestamp: new Date().toISOString(),
        notes: notes
    };

    // Get values based on type
    if (type === 'bp') {
        const systolic = document.getElementById('systolic').value;
        const diastolic = document.getElementById('diastolic').value;

        if (!systolic || !diastolic) {
            showToast('Please enter both systolic and diastolic values');
            return;
        }

        healthRecord.systolic = parseInt(systolic);
        healthRecord.diastolic = parseInt(diastolic);
    } else {
        const value = document.getElementById('healthValue').value;

        if (!value) {
            showToast('Please enter a value');
            return;
        }

        healthRecord.value = parseFloat(value);
    }

    // Save to localStorage
    saveHealthRecord(healthRecord);

    // Clear form
    document.getElementById('healthForm').reset();
    document.getElementById('bpFields').style.display = 'none';
    document.getElementById('singleValueField').style.display = 'none';

    // Reload health history
    loadHealthHistory();

    const typeName = getHealthTypeLabel(type);
    showToast(`✅ ${typeName} recorded successfully!`);
}

// Save health record to localStorage
function saveHealthRecord(record) {
    const records = getHealthRecords();
    records.push(record);
    localStorage.setItem('healthRecords', JSON.stringify(records));
}

// Get all health records from localStorage
function getHealthRecords() {
    return JSON.parse(localStorage.getItem('healthRecords') || '[]');
}

// Load and display health history
function loadHealthHistory() {
    const records = getHealthRecords();
    const container = document.getElementById('healthHistory');

    if (records.length === 0) {
        container.innerHTML = '<p class="empty-state">No health records yet. Start tracking your health above!</p>';
        return;
    }

    // Sort by timestamp (newest first)
    records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    let html = '';
    records.forEach(record => {
        html += createHealthRecordCard(record);
    });

    container.innerHTML = html;

    // Attach delete handlers
    records.forEach(record => {
        const deleteBtn = document.getElementById(`delete-health-${record.id}`);
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => deleteHealthRecord(record.id));
        }
    });
}

// Create health record card HTML
function createHealthRecordCard(record) {
    const typeName = getHealthTypeLabel(record.type);
    const value = formatHealthValue(record);
    const date = new Date(record.timestamp);
    const dateStr = date.toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    // Determine status color based on values
    const statusColor = getHealthStatusColor(record);

    return `
        <div class="health-item" style="border-left-color: ${statusColor};">
            <div class="health-info">
                <div class="health-type">${getHealthEmoji(record.type)} ${typeName}</div>
                <div class="health-details">
                    <strong>${value}</strong>
                    <br>
                    <small style="color: #666;">📅 ${dateStr}</small>
                    ${record.notes ? `<br><small style="color: #666;">📝 ${record.notes}</small>` : ''}
                </div>
            </div>
            <button class="delete-btn" id="delete-health-${record.id}">Delete</button>
        </div>
    `;
}

// Get emoji for health type
function getHealthEmoji(type) {
    const emojis = {
        'bp': '❤️',
        'sugar': '🩸',
        'temp': '🌡️',
        'weight': '⚖️',
        'heart': '💓'
    };
    return emojis[type] || '📊';
}

// Get health type label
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

// Format health value for display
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

// Get status color based on health values
function getHealthStatusColor(record) {
    if (record.type === 'bp') {
        // Normal BP: systolic 90-120, diastolic 60-80
        if (record.systolic >= 90 && record.systolic <= 120 && 
            record.diastolic >= 60 && record.diastolic <= 80) {
            return '#10b981'; // Green
        } else if (record.systolic > 140 || record.diastolic > 90) {
            return '#ef4444'; // Red
        }
        return '#f59e0b'; // Orange
    } else if (record.type === 'sugar') {
        // Normal fasting sugar: 70-100 mg/dL
        if (record.value >= 70 && record.value <= 100) {
            return '#10b981'; // Green
        } else if (record.value > 125) {
            return '#ef4444'; // Red
        }
        return '#f59e0b'; // Orange
    } else if (record.type === 'temp') {
        // Normal temp: 36.1-37.2 °C
        if (record.value >= 36.1 && record.value <= 37.2) {
            return '#10b981'; // Green
        } else if (record.value > 38) {
            return '#ef4444'; // Red
        }
        return '#f59e0b'; // Orange
    } else if (record.type === 'heart') {
        // Normal resting heart rate: 60-100 bpm
        if (record.value >= 60 && record.value <= 100) {
            return '#10b981'; // Green
        } else if (record.value > 120 || record.value < 50) {
            return '#ef4444'; // Red
        }
        return '#f59e0b'; // Orange
    }
    
    return '#667eea'; // Default purple
}

// Delete health record
function deleteHealthRecord(id) {
    if (!confirm('Are you sure you want to delete this health record?')) {
        return;
    }

    let records = getHealthRecords();
    records = records.filter(record => record.id !== id);
    localStorage.setItem('healthRecords', JSON.stringify(records));

    loadHealthHistory();
    showToast('Health record deleted successfully');
}

// Get health summary statistics
function getHealthSummary(type, days = 7) {
    const records = getHealthRecords()
        .filter(r => r.type === type)
        .filter(r => {
            const recordDate = new Date(r.timestamp);
            const daysAgo = new Date();
            daysAgo.setDate(daysAgo.getDate() - days);
            return recordDate >= daysAgo;
        });

    if (records.length === 0) return null;

    if (type === 'bp') {
        const avgSystolic = records.reduce((sum, r) => sum + r.systolic, 0) / records.length;
        const avgDiastolic = records.reduce((sum, r) => sum + r.diastolic, 0) / records.length;
        return {
            count: records.length,
            avgSystolic: Math.round(avgSystolic),
            avgDiastolic: Math.round(avgDiastolic)
        };
    } else {
        const values = records.map(r => r.value);
        const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
        const min = Math.min(...values);
        const max = Math.max(...values);
        return {
            count: records.length,
            average: avg.toFixed(1),
            min: min,
            max: max
        };
    }
}