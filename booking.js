document.addEventListener("DOMContentLoaded", function() {
    const bookingForm = document.getElementById("bookingForm");
    
    if (bookingForm) {
        bookingForm.addEventListener("submit", handleBookingSubmit);
    }

    loadBookingsForCurrentPage();
});

async function handleBookingSubmit(event) {
    event.preventDefault();
    
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
        window.location.href = "/login";
        return;
    }

    const pickupLocation = document.getElementById("pickupLocation").value.trim();
    const dropLocation = document.getElementById("dropLocation").value.trim();
    const distanceKm = parseFloat(document.getElementById("distanceKm").value);
    
    const errorElement = document.getElementById("bookingError");
    const successElement = document.getElementById("bookingSuccess");

    if (errorElement) errorElement.textContent = "";
    if (successElement) successElement.textContent = "";

    if (!pickupLocation || !dropLocation || !distanceKm || distanceKm <= 0) {
        if (errorElement) errorElement.textContent = "Please fill in all fields with valid values.";
        return;
    }

    try {
        console.log("Submitting booking for user:", user.id);
        
        const response = await fetch(`${API_BASE}/bookings/create`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ 
                student: user.id, 
                pickupLocation, 
                dropLocation, 
                distanceKm 
            })
        });

        const data = await response.json();
        console.log("Booking response:", data);

        if (data.success) {
            if (successElement) successElement.textContent = "Booking created successfully!";
            if (bookingForm) bookingForm.reset();
            // Reload bookings after successful booking
            setTimeout(() => {
                loadBookingsForCurrentPage();
            }, 1000);
        } else {
            if (errorElement) errorElement.textContent = data.error || "Booking failed.";
        }
    } catch (error) {
        console.error("Booking error:", error);
        if (errorElement) errorElement.textContent = "Server error. Please try again.";
    }
}

async function loadBookingsForCurrentPage() {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return;

    const currentPage = window.location.pathname;
    console.log("Loading bookings for page:", currentPage, "User:", user.id);

    try {
        let response;
        
        if (currentPage.includes('admin_dashboard')) {
            response = await fetch(`${API_BASE}/bookings`, { credentials: "include" });
        } else if (currentPage.includes('driver_dashboard')) {
            response = await fetch(`${API_BASE}/bookings/driver/${user.id}`, { credentials: "include" });
        } else if (currentPage.includes('student_dashboard')) {
            response = await fetch(`${API_BASE}/bookings/student/${user.id}`, { credentials: "include" });
        } else {
            return;
        }

        const data = await response.json();
        console.log("Bookings loaded:", data);
        
        if (data.success) {
            displayBookings(data.bookings);
        } else {
            console.error("Failed to load bookings:", data.error);
        }
    } catch (error) {
        console.error("Error loading bookings:", error);
    }
}

function displayBookings(bookings) {
    const tbody = document.querySelector("#bookingTable tbody");
    if (!tbody) {
        console.log("No booking table found");
        return;
    }

    console.log("Displaying bookings:", bookings);

    if (!bookings || bookings.length === 0) {
        const colSpan = window.location.pathname.includes('driver_dashboard') ? 6 : 7;
        tbody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align: center;">No bookings found.</td></tr>`;
        return;
    }

    tbody.innerHTML = "";
    
    bookings.forEach(booking => {
        const row = document.createElement("tr");
        
        if (window.location.pathname.includes('admin_dashboard')) {
            row.innerHTML = `
                <td>${booking.student ? booking.student.name : "N/A"}</td>
                <td>${booking.pickupLocation}</td>
                <td>${booking.dropLocation}</td>
                <td>${booking.driver ? booking.driver.name : "Not assigned"}</td>
                <td>${booking.distanceKm} km</td>
                <td>Nu.${booking.fare || "0"}</td>
                <td>${booking.status || "pending"}</td>
            `;
        } else if (window.location.pathname.includes('driver_dashboard')) {
            row.innerHTML = `
                <td>${booking.student ? booking.student.name : "N/A"}</td>
                <td>${booking.pickupLocation}</td>
                <td>${booking.dropLocation}</td>
                <td>${booking.distanceKm} km</td>
                <td>₹${booking.fare || "0"}</td>
                <td>${booking.status || "pending"}</td>
            `;
        } else if (window.location.pathname.includes('student_dashboard')) {
            row.innerHTML = `
                <td>${booking.student ? booking.student.name : "You"}</td>
                <td>${booking.pickupLocation}</td>
                <td>${booking.dropLocation}</td>
                <td>${booking.driver ? booking.driver.name : "Not assigned yet"}</td>
                <td>${booking.distanceKm} km</td>
                <td>₹${booking.fare || "0"}</td>
                <td>${booking.status || "pending"}</td>
            `;
        }
        
        tbody.appendChild(row);
    });
}

// Refresh bookings every 5 seconds
setInterval(loadBookingsForCurrentPage, 5000);