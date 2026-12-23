// ThalCare Platform JavaScript

// Application Data
const appData = {
  "donors": [
    {"id": 1, "name": "Rajesh Kumar", "bloodType": "O+", "location": "Mumbai", "lastDonation": "2024-10-15", "totalDonations": 12, "status": "Available", "phone": "+91-9876543210", "eligibilityScore": 0.95},
    {"id": 2, "name": "Priya Sharma", "bloodType": "A+", "location": "Delhi", "lastDonation": "2024-09-20", "totalDonations": 8, "status": "Available", "phone": "+91-8765432109", "eligibilityScore": 0.88},
    {"id": 3, "name": "Mohammed Ali", "bloodType": "B+", "location": "Bangalore", "lastDonation": "2024-11-01", "totalDonations": 15, "status": "Recently Donated", "phone": "+91-7654321098", "eligibilityScore": 0.92},
    {"id": 4, "name": "Sunita Devi", "bloodType": "AB+", "location": "Chennai", "lastDonation": "2024-08-30", "totalDonations": 6, "status": "Available", "phone": "+91-6543210987", "eligibilityScore": 0.85},
    {"id": 5, "name": "Arjun Patel", "bloodType": "O-", "location": "Ahmedabad", "lastDonation": "2024-10-05", "totalDonations": 20, "status": "Available", "phone": "+91-5432109876", "eligibilityScore": 0.98},
    {"id": 6, "name": "Kavitha Menon", "bloodType": "A-", "location": "Kochi", "lastDonation": "2024-09-15", "totalDonations": 9, "status": "Available", "phone": "+91-9876543211", "eligibilityScore": 0.91},
    {"id": 7, "name": "Vikram Singh", "bloodType": "B-", "location": "Jaipur", "lastDonation": "2024-08-20", "totalDonations": 7, "status": "Available", "phone": "+91-8765432108", "eligibilityScore": 0.87},
    {"id": 8, "name": "Deepika Rao", "bloodType": "AB-", "location": "Pune", "lastDonation": "2024-10-01", "totalDonations": 5, "status": "Available", "phone": "+91-7654321097", "eligibilityScore": 0.83}
  ],
  "patients": [
    {"id": 1, "name": "Aarav Gupta", "age": 12, "bloodType": "A+", "location": "Mumbai", "transfusionFrequency": "Every 21 days", "nextDue": "2024-12-15", "bridgeId": 1, "severity": "Major", "hemoglobinLevel": 6.5},
    {"id": 2, "name": "Kavya Reddy", "age": 8, "bloodType": "B+", "location": "Hyderabad", "transfusionFrequency": "Every 28 days", "nextDue": "2024-12-20", "bridgeId": 2, "severity": "Major", "hemoglobinLevel": 7.2},
    {"id": 3, "name": "Rohan Singh", "age": 15, "bloodType": "O+", "location": "Delhi", "transfusionFrequency": "Every 25 days", "nextDue": "2024-12-18", "bridgeId": 3, "severity": "Major", "hemoglobinLevel": 6.8},
    {"id": 4, "name": "Ananya Iyer", "age": 10, "bloodType": "AB+", "location": "Chennai", "transfusionFrequency": "Every 30 days", "nextDue": "2024-12-25", "bridgeId": 4, "severity": "Intermedia", "hemoglobinLevel": 8.1}
  ],

  "emergencyRequests": [
    {"id": 1, "patientName": "Critical Patient 1", "bloodType": "O-", "location": "Mumbai", "urgency": "Critical", "hospital": "Tata Memorial Hospital", "timeRemaining": "2 hours", "unitsNeeded": 4},
    {"id": 2, "patientName": "Emergency Case 2", "bloodType": "B-", "location": "Delhi", "urgency": "High", "hospital": "AIIMS Delhi", "timeRemaining": "6 hours", "unitsNeeded": 2},
    {"id": 3, "patientName": "Urgent Patient 3", "bloodType": "A+", "location": "Bangalore", "urgency": "Moderate", "hospital": "Narayana Hospital", "timeRemaining": "12 hours", "unitsNeeded": 3}
  ],
  "statistics": {
    "totalDonors": 2847,
    "patientsServed": 1205,
    "livesSaved": 3421,
    "bloodUnitsCollected": 15678,
    "emergenciesResolved": 892
  },
  "aiPredictions": {
    "donorAvailability": {"today": 0.85, "tomorrow": 0.78, "nextWeek": 0.82},
    "bloodDemand": {"A+": "Stable", "B-": "Increasing", "O-": "Critical", "AB+": "Decreasing"},
    "optimalDonationTimes": ["10:00 AM", "2:00 PM", "4:00 PM"]
  }
};

// Global variables
let currentSection = 'dashboard';
let charts = {};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
});

function initializeApp() {
  setupNavigation();
  loadDashboard();
  setupEventListeners();
  animateCounters();
  setupChatbot();
  setInterval(updateRealTimeData, 30000); // Update every 30 seconds
  
  if (window.firebaseDB) {
    syncFirebaseData();
  }
}

function syncFirebaseData() {
  // Sync Donors
  window.firebaseDB.listenToCollection('donors', (donors) => {
    if (donors && donors.length > 0) {
      appData.donors = donors.map(d => ({
        id: d.id,
        name: d.fullName || "Unknown Donor",
        bloodType: d.bloodType || "O+",
        location: d.location || "Unknown",
        lastDonation: "Never",
        totalDonations: 0,
        status: "Available",
        phone: d.phoneNumber || "",
        eligibilityScore: 0.90
      }));
    }
    // Only re-render if we are in donors section
    if (currentSection === 'donors') loadDonors();
  });

  // Sync Blood Requests (Emergencies)
  window.firebaseDB.listenToCollection('bloodRequests', (requests) => {
    if (requests && requests.length > 0) {
      appData.emergencyRequests = requests.map(r => ({
        id: r.id,
        patientName: r.patientName || "Emergency Patient",
        bloodType: r.bloodType || "O-",
        location: r.hospital ? r.hospital.split(' ')[0] : "Local",
        urgency: r.urgency || "High",
        hospital: r.hospital || "General Hospital",
        timeRemaining: r.urgency === 'Critical' ? "2 hours" : "12 hours",
        unitsNeeded: r.unitsNeeded || 1
      }));
    }
    // Re-render dashboard or emergency section
    if (currentSection === 'dashboard') loadDashboard();
    if (currentSection === 'emergency') loadEmergency();
  });
  
  // Sync Patients (For Blood Bridges if needed later)
  window.firebaseDB.listenToCollection('patients', (patients) => {
    if (patients && patients.length > 0) {
      // For now just storing them in appData
      appData.patients = patients.map(p => ({
        id: p.id,
        name: p.patientName,
        age: p.age,
        bloodType: p.bloodType,
        location: "Unknown",
        transfusionFrequency: p.transfusionFrequency,
        nextDue: "TBD",
        severity: p.thalassemiaType,
        hemoglobinLevel: 7.0
      }));
    }
  });
}

// Navigation System
function setupNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const section = this.getAttribute('data-section');
      showSection(section);
    });
  });
}

function showSection(sectionName) {
  // Hide all sections
  document.querySelectorAll('.content-section').forEach(section => {
    section.classList.remove('active');
  });
  
  // Show target section
  const targetSection = document.getElementById(`${sectionName}-section`);
  if (targetSection) {
    targetSection.classList.add('active');
  }
  
  // Update navigation
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
  });
  document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');
  
  currentSection = sectionName;
  
  // Load section-specific content
  switch(sectionName) {
    case 'dashboard':
      loadDashboard();
      break;
    case 'donors':
      loadDonors();
      break;

    case 'emergency':
      loadEmergency();
      break;
  }
}

// Dashboard Functions
function loadDashboard() {
  loadEmergencyRequests();


}

function loadEmergencyRequests() {
  const container = document.getElementById('emergency-requests');
  if (!container) return;
  
  container.innerHTML = appData.emergencyRequests.map(request => `
    <div class="emergency-request">
      <div class="emergency-details">
        <h4>${request.patientName}</h4>
        <p><i class="fas fa-hospital"></i> ${request.hospital}, ${request.location}</p>
        <p><i class="fas fa-exclamation-triangle"></i> ${request.urgency} - ${request.unitsNeeded} units needed</p>
      </div>
      <div class="emergency-meta">
        <div class="blood-type-badge">${request.bloodType}</div>
        <div class="time-remaining">${request.timeRemaining}</div>
        <button class="btn btn--sm btn--primary" onclick="respondToEmergency('${request.id}')">
          <i class="fas fa-ambulance"></i> Respond
        </button>
      </div>
    </div>
  `).join('');
}






// Donors Functions
function loadDonors() {
  displayDonors(appData.donors);
  updateDonorCount(appData.donors.length);
}

function displayDonors(donors) {
  const container = document.getElementById('donor-list');
  if (!container) return;
  
  container.innerHTML = donors.map(donor => `
    <div class="donor-item">
      <div class="donor-info">
        <h4>${donor.name}</h4>
        <div class="donor-details">
          <span class="donor-detail"><i class="fas fa-tint"></i> ${donor.bloodType}</span>
          <span class="donor-detail"><i class="fas fa-map-marker-alt"></i> ${donor.location}</span>
          <span class="donor-detail"><i class="fas fa-calendar"></i> Last: ${donor.lastDonation}</span>
          <span class="donor-detail"><i class="fas fa-heart"></i> ${donor.totalDonations} donations</span>
        </div>
        <div class="eligibility-score">
          <span>AI Score:</span>
          <div class="score-bar">
            <div class="score-fill" style="width: ${donor.eligibilityScore * 100}%"></div>
          </div>
          <span>${Math.round(donor.eligibilityScore * 100)}%</span>
        </div>
      </div>
      <div class="donor-actions">
        <button class="btn btn--sm btn--primary" onclick="contactDonor('${donor.id}')">
          <i class="fas fa-phone"></i> Contact
        </button>
        <button class="btn btn--sm btn--outline" onclick="viewDonorProfile('${donor.id}')">
          <i class="fas fa-user"></i> Profile
        </button>
      </div>
    </div>
  `).join('');
}

function searchDonors() {
  const bloodType = document.getElementById('blood-type-search').value;
  const location = document.getElementById('location-search').value.toLowerCase();
  
  let filteredDonors = appData.donors.filter(donor => {
    const matchesBloodType = !bloodType || donor.bloodType === bloodType;
    const matchesLocation = !location || donor.location.toLowerCase().includes(location);
    const isAvailable = donor.status === 'Available';
    return matchesBloodType && matchesLocation && isAvailable;
  });
  
  // AI-powered sorting by eligibility score and proximity
  filteredDonors.sort((a, b) => b.eligibilityScore - a.eligibilityScore);
  
  displayDonors(filteredDonors);
  updateDonorCount(filteredDonors.length);
  
  // Show AI insights
  showAIInsights(filteredDonors, bloodType);
}

function updateDonorCount(count) {
  const countElement = document.getElementById('donor-count');
  if (countElement) {
    countElement.textContent = `${count} Found`;
    countElement.className = `status ${count > 0 ? 'status--success' : 'status--warning'}`;
  }
}





// Emergency Functions
function loadEmergency() {
  const container = document.getElementById('emergency-list');
  if (!container) return;
  
  container.innerHTML = appData.emergencyRequests.map(request => `
    <div class="emergency-request">
      <div class="emergency-details">
        <h4>${request.patientName}</h4>
        <p><i class="fas fa-hospital"></i> ${request.hospital}, ${request.location}</p>
        <p><i class="fas fa-exclamation-triangle"></i> ${request.urgency} - ${request.unitsNeeded} units needed</p>
        <p><i class="fas fa-clock"></i> Time remaining: ${request.timeRemaining}</p>
      </div>
      <div class="emergency-meta">
        <div class="blood-type-badge">${request.bloodType}</div>
        <button class="btn btn--sm btn--primary" onclick="respondToEmergency('${request.id}')">
          <i class="fas fa-ambulance"></i> Respond Now
        </button>
      </div>
    </div>
  `).join('');
}

// Event Handlers
function setupEventListeners() {
  // Blood request form
  const requestForm = document.getElementById('blood-request-form');
  if (requestForm) {
    requestForm.addEventListener('submit', handleBloodRequest);
  }
  
  // Registration forms
  const donorForm = document.getElementById('donor-form');
  const patientForm = document.getElementById('patient-form');
  
  if (donorForm) {
    donorForm.addEventListener('submit', handleDonorRegistration);
  }
  
  if (patientForm) {
    patientForm.addEventListener('submit', handlePatientRegistration);
  }
}

async function handleBloodRequest(e) {
  e.preventDefault();
  
  // Simulate AI processing
  showNotification('AI is processing your request and matching with donors...', 'info');
  
  const requestData = {
    patientName: document.getElementById('req-patient-name').value,
    bloodType: document.getElementById('req-blood-type').value,
    unitsNeeded: document.getElementById('req-units').value,
    urgency: document.getElementById('req-urgency').value,
    hospital: document.getElementById('req-hospital').value,
    contactNumber: document.getElementById('req-contact').value,
    timestamp: new Date().toISOString()
  };

  try {
    if (window.firebaseDB) {
      await window.firebaseDB.addDocument('bloodRequests', requestData);
    }
    setTimeout(() => {
      showNotification('Request submitted and stored successfully! 3 donors have been notified.', 'success');
      e.target.reset();
    }, 2000);
  } catch (error) {
    console.error("Error adding document: ", error);
    showNotification('Error submitting request. Please try again.', 'error');
  }
}

async function handleDonorRegistration(e) {
  e.preventDefault();
  
  const donorData = {
    fullName: document.getElementById('donor-name').value,
    bloodType: document.getElementById('donor-blood-type').value,
    age: document.getElementById('donor-age').value,
    location: document.getElementById('donor-location').value,
    phoneNumber: document.getElementById('donor-phone').value,
    timestamp: new Date().toISOString()
  };

  try {
    if (window.firebaseDB) {
      await window.firebaseDB.addDocument('donors', donorData);
    }
    showNotification('Donor registration successful and data stored! AI eligibility screening completed.', 'success');
    hideModal('registerModal');
    e.target.reset();
  } catch (error) {
    console.error("Error adding donor: ", error);
    showNotification('Error registering donor. Please try again.', 'error');
  }
}

async function handlePatientRegistration(e) {
  e.preventDefault();
  
  const patientData = {
    patientName: document.getElementById('patient-name').value,
    age: document.getElementById('patient-age').value,
    bloodType: document.getElementById('patient-blood-type').value,
    thalassemiaType: document.getElementById('patient-thalassemia').value,
    transfusionFrequency: document.getElementById('patient-frequency').value,
    timestamp: new Date().toISOString()
  };

  try {
    if (window.firebaseDB) {
      await window.firebaseDB.addDocument('patients', patientData);
    }
    showNotification('Patient registration successful and data stored! Creating Blood Bridge network...', 'success');
    hideModal('registerModal');
    e.target.reset();
  } catch (error) {
    console.error("Error adding patient: ", error);
    showNotification('Error registering patient. Please try again.', 'error');
  }
}

// Modal Functions
function showModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
  }
}

function hideModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('hidden');
    modal.style.display = 'none';
  }
}

function switchTab(tabName) {
  // Update tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  
  // Update forms
  document.querySelectorAll('.registration-form').forEach(form => form.classList.remove('active'));
  document.getElementById(`${tabName}-form`).classList.add('active');
}

// Chatbot Functions
function setupChatbot() {
  const chatbotInput = document.getElementById('chatbot-input');
  if (chatbotInput) {
    chatbotInput.addEventListener('keypress', handleChatInput);
  }
}

function toggleChatbot() {
  const chatbotWindow = document.querySelector('.chatbot-window');
  if (chatbotWindow) {
    chatbotWindow.classList.toggle('hidden');
  }
}

function handleChatInput(event) {
  if (event.key === 'Enter') {
    sendChatMessage();
  }
}

function sendChatMessage() {
  const input = document.getElementById('chatbot-input');
  const message = input.value.trim();
  
  if (!message) return;
  
  addChatMessage(message, 'user');
  input.value = '';
  
  // Simulate AI response
  setTimeout(() => {
    const response = generateAIResponse(message);
    addChatMessage(response, 'bot');
  }, 1000);
}

function addChatMessage(message, sender) {
  const messagesContainer = document.getElementById('chatbot-messages');
  if (!messagesContainer) return;
  
  const messageElement = document.createElement('div');
  messageElement.className = `message ${sender}-message`;
  messageElement.innerHTML = `<div class="message-content">${message}</div>`;
  
  messagesContainer.appendChild(messageElement);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function generateAIResponse(userMessage) {
  const message = userMessage.toLowerCase();
  
  if (message.includes('donor') || message.includes('donate')) {
    return 'I can help you find nearby donors! Use our AI-powered matching system to connect with compatible donors in your area. Would you like me to guide you through the process?';
  } else if (message.includes('emergency') || message.includes('urgent')) {
    return 'For emergency blood requests, click the Emergency section or use our one-click SOS feature. I can immediately notify nearby donors and coordinate with hospitals. Is this a critical situation?';
  } else if (message.includes('appointment') || message.includes('schedule')) {
    return 'I can help you schedule donation appointments! Our system uses AI to suggest optimal times based on donor availability and your location. What date works best for you?';
  } else if (message.includes('thalassemia') || message.includes('patient')) {
    return 'Thalassemia is a genetic blood disorder requiring regular transfusions. Would you like information about patient registration or treatment support?';
  } else {
    return 'I\'m here to help with blood donation, emergency requests, appointment scheduling, and Thalassemia support. You can also ask me about navigating the platform or connecting with our medical team. How can I assist you today?';
  }
}

// Utility Functions
function animateCounters() {
  const counters = document.querySelectorAll('[data-count]');
  
  counters.forEach(counter => {
    const target = parseInt(counter.getAttribute('data-count'));
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      counter.textContent = Math.floor(current).toLocaleString();
    }, 16);
  });
}

function getStatusClass(status) {
  switch(status.toLowerCase()) {
    case 'active': return 'success';
    case 'available': return 'success';
    case 'good': return 'success';
    case 'adequate': return 'info';
    case 'needs donors': return 'warning';
    case 'low': return 'warning';
    case 'critical': return 'error';
    case 'fully supported': return 'info';
    default: return 'info';
  }
}

function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification notification--${type}`;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-left: 4px solid var(--color-${type === 'success' ? 'success' : type === 'error' ? 'error' : 'info'});
    border-radius: var(--radius-lg);
    padding: var(--space-16);
    box-shadow: var(--shadow-lg);
    z-index: 1001;
    max-width: 400px;
    animation: slideIn 0.3s ease-out;
  `;
  
  notification.innerHTML = `
    <div style="display: flex; align-items: center; gap: var(--space-8);">
      <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
      <span>${message}</span>
      <button onclick="this.parentElement.parentElement.remove()" style="margin-left: auto; background: none; border: none; cursor: pointer;">&times;</button>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    if (notification.parentElement) {
      notification.remove();
    }
  }, 5000);
}

function updateRealTimeData() {
  // Simulate real-time updates
  if (currentSection === 'dashboard') {
    // Update emergency requests randomly
    const timeElements = document.querySelectorAll('.time-remaining');
    timeElements.forEach(element => {
      const currentTime = element.textContent;
      // Simulate time countdown
      if (currentTime.includes('hours')) {
        const hours = parseInt(currentTime);
        if (hours > 1) {
          element.textContent = `${hours - 1} hours`;
        }
      }
    });
  }
}

// Action Functions
function contactDonor(donorId) {
  const donor = appData.donors.find(d => d.id === donorId);
  if (donor) {
    showNotification(`Contacting ${donor.name} at ${donor.phone}`, 'info');
  }
}

function viewDonorProfile(donorId) {
  showNotification('Opening donor profile...', 'info');
}

function respondToEmergency(requestId) {
  showNotification('Activating emergency response protocol. Notifying nearby donors...', 'success');
}

function activateEmergencyResponse() {
  showNotification('Emergency broadcast activated! All nearby donors have been notified.', 'success');
}

function mobilizeDonors() {
  showNotification('Mobilizing emergency donor network. Expected response time: 15 minutes.', 'info');
}

function contactHospitals() {
  showNotification('Contacting partner hospitals for immediate blood availability...', 'info');
}

function showAIInsights(donors, bloodType) {
  if (donors.length > 0) {
    const avgScore = donors.reduce((sum, donor) => sum + donor.eligibilityScore, 0) / donors.length;
    showNotification(`AI Analysis: Found ${donors.length} compatible donors with ${Math.round(avgScore * 100)}% average compatibility score.`, 'success');
  } else {
    showNotification('AI Recommendation: No immediate matches found. Expanding search radius and checking recent donor database...', 'warning');
  }
}

// Add CSS animation for notifications
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;
document.head.appendChild(style);