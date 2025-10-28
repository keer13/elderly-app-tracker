// Medication Management Module
// Handles adding, displaying, and deleting medications

document.addEventListener('DOMContentLoaded', function() {
    initializeMedicationModule();
});

function initializeMedicationModule() {
    // Form submission
    document.getElementById('medForm').addEventListener('submit', handleMedicationSubmit);
    
    // Load existing medications
    loadMedications();
}

// Handle medication form submission
function handleMedicationSubmit(e) {
    e.preventDefault();

    const name = document.getElementById('medName').value.trim();
    const dosage = document.getElementById('medDosage').value.trim();
    const time = document.getElementById('medTime').value;
    const frequency = document.getElementById('medFrequency').value;

    if (!name || !dosage || !time || !frequency) {
        showToast('Please fill in all fields');
        return;
    }

    const medication = {
        id: Date.now(),
        name: name,
        dosage: dosage,
        time: time,
        frequency: frequency,
        createdAt: new Date().toISOString()
    };

    // Save to localStorage
    saveMedication(medication);

    // Clear form
    document.getElementById('medForm').reset();

    // Reload medication list
    loadMedications();

    showToast(`✅ ${name} added successfully!`);
}

// Save medication to localStorage
function saveMedication(medication) {
    const medications = getMedications();
    medications.push(medication);
    localStorage.setItem('medications', JSON.stringify(medications));
}

// Get all medications from localStorage
function getMedications() {
    return JSON.parse(localStorage.getItem('medications') || '[]');
}

// Load and display medications
function loadMedications() {
    const medications = getMedications();
    const container = document.getElementById('medList');

    if (medications.length === 0) {
        container.innerHTML = '<p class="empty-state">No medications added yet. Add your first medication above!</p>';
        return;
    }

    // Sort by time
    medications.sort((a, b) => a.time.localeCompare(b.time));

    let html = '';
    medications.forEach(med => {
        html += createMedicationCard(med);
    });

    container.innerHTML = html;

    // Attach delete handlers
    medications.forEach(med => {
        const deleteBtn = document.getElementById(`delete-med-${med.id}`);
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => deleteMedication(med.id));
        }
    });
}

// Create medication card HTML
function createMedicationCard(med) {
    const frequencyLabels = {
        'daily': 'Once Daily',
        'twice': 'Twice Daily',
        'thrice': 'Three Times Daily',
        'weekly': 'Weekly'
    };

    return `
        <div class="med-item">
            <div class="med-info">
                <div class="med-name">${med.name}</div>
                <div class="med-details">
                    💊 ${med.dosage} | ⏰ ${formatTime(med.time)} | 📅 ${frequencyLabels[med.frequency]}
                </div>
            </div>
            <button class="delete-btn" id="delete-med-${med.id}">Delete</button>
        </div>
    `;
}

// Format time in 12-hour format
function formatTime(time24) {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}

// Delete medication
function deleteMedication(id) {
    if (!confirm('Are you sure you want to delete this medication?')) {
        return;
    }

    let medications = getMedications();
    medications = medications.filter(med => med.id !== id);
    localStorage.setItem('medications', JSON.stringify(medications));

    loadMedications();
    showToast('Medication deleted successfully');
}

// Get medications for a specific time (used for reminders)
function getMedicationsForTime(time) {
    const medications = getMedications();
    return medications.filter(med => med.time === time);
}

// Get today's medication schedule
function getTodaysMedicationSchedule() {
    const medications = getMedications();
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    return medications.map(med => ({
        ...med,
        taken: med.time < currentTime,
        upcoming: med.time > currentTime,
        now: med.time === currentTime
    }));
}