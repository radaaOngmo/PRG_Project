// driver.js - Driver dashboard with available bookings
let currentTab = 'available';

document.addEventListener("DOMContentLoaded", function() {
    console.log("Driver dashboard loaded");
    setupTabs();
    loadAvailableBookings();
});

function setupTabs() {
    const availableTab = document.getElementById('tab-available');
    const acceptedTab = document.getElementById('tab-accepted');
    
    if (availableTab && acceptedTab) {
        availableTab.addEventListener('click', () => switchTab('available'));
        acceptedTab.addEventListener('click', () => switchTab('accepted'));
    }
}

function switchTab(tab) {
    currentTab = tab;
    
    // Update active tab styling
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(`tab-${tab}`).classList.add('active');
    
    // Show/hide tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tab}Tab`).classList.add('active');
    
    // Load appropriate content
    if (tab === 'available') {
        loadAvailableBookings();
    } else {
        loadAcceptedBookings();
    }
}

async function loadAvailableBookings() {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
        console.log("No user found in localStorage");
        return;
    }

    console.log("Loading available bookings for driver:", user.id, user.name);

    try {
        const response = await fetch(`${API_BASE}/bookings/available/${user.id}`, { 
            credentials: "include" 
        });
        
        console.log("Available bookings response status:", response.status);
        
        const data = await response.json();
        console.log("Available bookings data:", data);
        
        if (data.success) {
            displayAvailableBookings(data.bookings);
        } else {
            console.error("Failed to load available bookings:", data.error);
        }
    } catch (error) {
        console.error("Error loading available bookings:", error);
    }
}

async function loadAcceptedBookings() {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return;

    try {
        const response = await fetch(`${API_BASE}/bookings/accepted/${user.id}`, { 
            credentials: "include" 
        });
        
        const data = await response.json();
        console.log("Accepted bookings:", data);
        
        if (data.success) {
            displayAcceptedBookings(data.bookings);
        } else {
            console.error("Failed to load accepted bookings:", data.error);
        }
    } catch (error) {
        console.error("Error loading accepted bookings:", error);
    }
}

function displayAvailableBookings(bookings) {
    const tbody = document.querySelector("#availableBookings tbody");
    if (!tbody) {
        console.log("No available bookings table found");
        return;
    }

    console.log("Displaying available bookings:", bookings);

    if (!bookings || bookings.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 20px;">
            <h3>No available bookings</h3>
            <p>When students book rides, they will appear here for all drivers to accept.</p>
            <p><em>Make sure students have created bookings and you are registered as a driver.</em></p>
        </td></tr>`;
        return;
    }

    tbody.innerHTML = "";
    
    bookings.forEach(booking => {
        const row = document.createElement("tr");
        
        row.innerHTML = `
            <td>${booking.student ? booking.student.name : 'Unknown Student'}</td>
            <td>${booking.student ? booking.student.email : 'N/A'}</td>
            <td>${booking.pickupLocation}</td>
            <td>${booking.dropLocation}</td>
            <td>${booking.distanceKm} km</td>
            <td>₹${booking.fare}</td>
            <td>
                <button class="btn-accept" data-booking="${booking._id}">Accept Ride</button>
            </td>
        `;
        
        tbody.appendChild(row);
    });

    // Add event listeners for accept buttons
    document.querySelectorAll('.btn-accept').forEach(button => {
        button.addEventListener('click', function() {
            const bookingId = this.getAttribute('data-booking');
            acceptBooking(bookingId);
        });
    });
}

function displayAcceptedBookings(bookings) {
    const tbody = document.querySelector("#acceptedBookings tbody");
    if (!tbody) {
        console.log("No accepted bookings table found");
        return;
    }

    if (!bookings || bookings.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; padding: 20px;">
            <h3>No accepted bookings</h3>
            <p>Accept rides from the 'Available Rides' tab to see them here.</p>
        </td></tr>`;
        return;
    }

    tbody.innerHTML = "";
    
    bookings.forEach(booking => {
        const row = document.createElement("tr");
        
        row.innerHTML = `
            <td>${booking.student ? booking.student.name : 'Unknown Student'}</td>
            <td>${booking.student ? booking.student.email : 'N/A'}</td>
            <td>${booking.pickupLocation}</td>
            <td>${booking.dropLocation}</td>
            <td>${booking.distanceKm} km</td>
            <td>Nu.${booking.fare}</td>
            <td>
                <span class="status-badge ${booking.status}">${booking.status}</span>
            </td>
            <td>
                ${getActionButtons(booking)}
            </td>
        `;
        
        tbody.appendChild(row);
    });

    addAcceptedEventListeners();
}

function getActionButtons(booking) {
    switch(booking.status) {
        case 'accepted':
            return `<button class="btn-confirm" data-booking="${booking._id}">Confirm Pickup</button>`;
        case 'confirmed':
            return `<button class="btn-start" data-booking="${booking._id}">Start Ride</button>`;
        case 'in_progress':
            return `<button class="btn-complete" data-booking="${booking._id}">Complete Ride</button>`;
        case 'completed':
            return `<span class="completed-text">Completed</span>`;
        default:
            return `<span class="no-action">-</span>`;
    }
}

function addAcceptedEventListeners() {
    document.querySelectorAll('.btn-confirm').forEach(button => {
        button.addEventListener('click', function() {
            const bookingId = this.getAttribute('data-booking');
            confirmPickup(bookingId);
        });
    });

    document.querySelectorAll('.btn-start').forEach(button => {
        button.addEventListener('click', function() {
            const bookingId = this.getAttribute('data-booking');
            startRide(bookingId);
        });
    });

    document.querySelectorAll('.btn-complete').forEach(button => {
        button.addEventListener('click', function() {
            const bookingId = this.getAttribute('data-booking');
            completeRide(bookingId);
        });
    });
}

async function acceptBooking(bookingId) {
    if (!confirm('Accept this ride?')) return;

    try {
        const response = await fetch(`${API_BASE}/bookings/${bookingId}/accept`, {
            method: "PUT",
            credentials: "include"
        });

        const data = await response.json();
        
        if (data.success) {
            alert('Ride accepted successfully!');
            loadAvailableBookings();
            switchTab('accepted');
        } else {
            alert('Error: ' + data.error);
        }
    } catch (error) {
        console.error("Error accepting booking:", error);
        alert('Error accepting ride');
    }
}

async function confirmPickup(bookingId) {
    try {
        const response = await fetch(`${API_BASE}/bookings/${bookingId}/confirm-pickup`, {
            method: "PUT",
            credentials: "include"
        });

        const data = await response.json();
        
        if (data.success) {
            alert('Pickup confirmed!');
            loadAcceptedBookings();
        } else {
            alert('Error: ' + data.error);
        }
    } catch (error) {
        console.error("Error confirming pickup:", error);
        alert('Error confirming pickup');
    }
}

async function startRide(bookingId) {
    try {
        const response = await fetch(`${API_BASE}/bookings/${bookingId}/start-ride`, {
            method: "PUT",
            credentials: "include"
        });

        const data = await response.json();
        
        if (data.success) {
            alert('Ride started!');
            loadAcceptedBookings();
        } else {
            alert('Error: ' + data.error);
        }
    } catch (error) {
        console.error("Error starting ride:", error);
        alert('Error starting ride');
    }
}

async function completeRide(bookingId) {
    try {
        const response = await fetch(`${API_BASE}/bookings/${bookingId}/complete-ride`, {
            method: "PUT",
            credentials: "include"
        });

        const data = await response.json();
        
        if (data.success) {
            alert('Ride completed successfully!');
            loadAcceptedBookings();
        } else {
            alert('Error: ' + data.error);
        }
    } catch (error) {
        console.error("Error completing ride:", error);
        alert('Error completing ride');
    }
}

// Refresh current tab every 10 seconds
setInterval(() => {
    if (currentTab === 'available') {
        loadAvailableBookings();
    } else {
        loadAcceptedBookings();
    }
}, 10000);