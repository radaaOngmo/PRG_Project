// admin.js - Admin view-only functionality
document.addEventListener("DOMContentLoaded", function() {
    console.log("Admin dashboard loaded");
    loadAllBookings();
});

async function loadAllBookings() {
    try {
        const response = await fetch(`${API_BASE}/bookings`, { credentials: "include" });
        const data = await response.json();
        
        console.log("Admin bookings data:", data);
        
        if (data.success) {
            displayAdminBookings(data.bookings);
        } else {
            console.error("Failed to load bookings:", data.error);
        }
    } catch (error) {
        console.error("Error loading bookings:", error);
    }
}

function displayAdminBookings(bookings) {
    const tbody = document.querySelector("#bookingTable tbody");
    if (!tbody) {
        console.log("No booking table found");
        return;
    }

    if (!bookings || bookings.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; padding: 20px;">
            <h3>No bookings found</h3>
            <p>When students create bookings, they will appear here.</p>
        </td></tr>`;
        return;
    }

    tbody.innerHTML = "";
    
    bookings.forEach(booking => {
        const row = document.createElement("tr");
        
        // Format created date
        const createdDate = new Date(booking.createdAt).toLocaleDateString();
        const createdTime = new Date(booking.createdAt).toLocaleTimeString();
        
        row.innerHTML = `
            <td>${booking.student ? booking.student.name : 'Unknown Student'}</td>
            <td>${booking.student ? booking.student.email : 'N/A'}</td>
            <td>${booking.pickupLocation}</td>
            <td>${booking.dropLocation}</td>
            <td>${booking.driver ? booking.driver.name : 'Not assigned'}</td>
            <td>${booking.distanceKm} km</td>
            <td>Nu.${booking.fare}</td>
            <td>
                <span class="status-badge ${booking.status}">${booking.status}</span>
            </td>
            <td>${createdDate}<br><small>${createdTime}</small></td>
        `;
        
        tbody.appendChild(row);
    });
    
    console.log(`Displayed ${bookings.length} bookings in admin dashboard`);
}

// Refresh every 15 seconds
setInterval(loadAllBookings, 15000);

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', function() {
    if (confirm('Are you sure you want to logout?')) {
        fetch(`${API_BASE}/auth/logout`, {
            method: 'POST',
            credentials: 'include'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                localStorage.removeItem('user');
                window.location.href = '../index.html';
            }
        })
        .catch(error => {
            console.error('Logout error:', error);
            localStorage.removeItem('user');
            window.location.href = '../index.html';
        });
    }
});

// Check authentication
document.addEventListener('DOMContentLoaded', function() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
        window.location.href = '../index.html';
        return;
    }
    console.log('Admin dashboard loaded for:', user.name);
});