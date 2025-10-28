// Emergency and Settings Module
// Handles emergency SOS button and emergency contact management

document.addEventListener('DOMContentLoaded', function() {
    initializeEmergencyModule();
});

function initializeEmergencyModule() {
    // SOS Button
    document.getElementById('sosButton').addEventListener('click', handleSOSClick);
    
    // Emergency contact form
    document.getElementById('emergencyForm').addEventListener('submit', handleEmergencyContactSubmit);
    
    // Close emergency modal
    document.getElementById('closeEmergencyModal').addEventListener('click', closeEmergencyModal);
    
    // Load emergency contact
    loadEmergencyContact();
}

// Handle SOS button click
function handleSOSClick() {
    const contact = getEmergencyContact();
    
    if (!contact) {
        showToast('⚠️ No emergency contact set! Please add one in Settings.');
        // Switch to settings section
        document.querySelector('[data-section="settings"]').click();
        return;
    }

    // Show emergency modal
    showEmergencyModal(contact);
    
    // Play alert sound
    playEmergencySound();
    
    // Log emergency event
    logEmergencyEvent();
}

// Show emergency modal
function showEmergencyModal(contact) {
    const modal = document.getElementById('emergencyModal');
    const contactInfo = document.getElementById('emergencyContactInfo');
    
    contactInfo.innerHTML = `
        <h3 style="margin-bottom: 1rem;">📞 Calling:</h3>
        <p style="font-size: 1.8rem; font-weight: bold; margin: 1rem 0;">
            ${contact.name}
        </p>
        <p style="font-size: 1.5rem; margin: 1rem 0;">
            ${contact.phone}
        </p>
        <p style="font-size: 1.2rem; opacity: 0.9;">
            ${contact.relation || 'Emergency Contact'}
        </p>
        <p style="margin-top: 2rem; font-size: 1.1rem; opacity: 0.8;">
            ⚠️ If this is a real emergency, please call emergency services (108 or 112) immediately!
        </p>
    `;
    
    modal.style.display = 'block';
    
    // In a real application, this would trigger an actual call or SMS
    // For demo purposes, we're just showing the modal
    console.log('Emergency SOS triggered for:', contact);
}

// Close emergency modal
function closeEmergencyModal() {
    document.getElementById('emergencyModal').style.display = 'none';
}

// Play emergency alert sound
function playEmergencySound() {
    const soundEnabled = localStorage.getItem('soundAlerts') !== 'false';
    if (!soundEnabled) return;

    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Create a more urgent siren-like sound
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                // Alternate between two frequencies for siren effect
                oscillator.frequency.value = i % 2 === 0 ? 800 : 1000;
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.3);
            }, i * 400);
        }
    } catch (error) {
        console.error('Error playing emergency sound:', error);
    }
}

// Log emergency event
function logEmergencyEvent() {
    const events = getEmergencyEvents();
    events.push({
        id: Date.now(),
        timestamp: new Date().toISOString(),
        contact: getEmergencyContact()
    });
    localStorage.setItem('emergencyEvents', JSON.stringify(events));
}

// Get emergency events history
function getEmergencyEvents() {
    return JSON.parse(localStorage.getItem('emergencyEvents') || '[]');
}

// Handle emergency contact form submission
function handleEmergencyContactSubmit(e) {
    e.preventDefault();

    const name = document.getElementById('contactName').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    const relation = document.getElementById('contactRelation').value.trim();

    if (!name || !phone) {
        showToast('Please enter name and phone number');
        return;
    }

    const contact = {
        name: name,
        phone: phone,
        relation: relation,
        updatedAt: new Date().toISOString()
    };

    // Save to localStorage
    saveEmergencyContact(contact);

    // Show success message
    showToast('✅ Emergency contact saved successfully!');

    // Update display
    displayEmergencyContactOnDashboard();
}

// Save emergency contact to localStorage
function saveEmergencyContact(contact) {
    localStorage.setItem('emergencyContact', JSON.stringify(contact));
}

// Get emergency contact from localStorage
function getEmergencyContact() {
    return JSON.parse(localStorage.getItem('emergencyContact') || 'null');
}

// Load and display emergency contact in settings
function loadEmergencyContact() {
    const contact = getEmergencyContact();

    if (contact) {
        document.getElementById('contactName').value = contact.name;
        document.getElementById('contactPhone').value = contact.phone;
        document.getElementById('contactRelation').value = contact.relation || '';
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('emergencyModal');
    if (event.target === modal) {
        closeEmergencyModal();
    }
}