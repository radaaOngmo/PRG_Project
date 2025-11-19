const API_BASE = "http://localhost:5000/api";

async function login(event) {
    event.preventDefault();
    
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const errorElement = document.getElementById("loginError");

    try {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: "POST",
            headers: { 
                "Content-Type": "application/json" 
            },
            body: JSON.stringify({ email, password }),
            credentials: "include"
        });

        const data = await res.json();
        console.log("Login response:", data);

        if (data.success) {
            localStorage.setItem("user", JSON.stringify(data.user));
            redirectToDashboard(data.user.role);
        } else {
            errorElement.textContent = data.error || "Login failed";
        }
    } catch (error) {
        console.error("Login error:", error);
        errorElement.textContent = "Network error. Please try again.";
    }
}

async function register(event) {
    event.preventDefault();
    
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;
    const errorElement = document.getElementById("registerError");

    try {
        const res = await fetch(`${API_BASE}/auth/register`, {
            method: "POST",
            headers: { 
                "Content-Type": "application/json" 
            },
            body: JSON.stringify({ name, email, password, role }),
            credentials: "include"
        });

        const data = await res.json();
        console.log("Register response:", data);

        if (data.success) {
            localStorage.setItem("user", JSON.stringify(data.user));
            redirectToDashboard(data.user.role);
        } else {
            errorElement.textContent = data.error || "Registration failed";
        }
    } catch (error) {
        console.error("Register error:", error);
        errorElement.textContent = "Network error. Please try again.";
    }
}

function redirectToDashboard(role) {
    switch (role) {
        case "student":
            window.location.href = "/student_dashboard";
            break;
        case "driver":
            window.location.href = "/driver_dashboard";
            break;
        case "admin":
            window.location.href = "/admin_dashboard";
            break;
        default:
            window.location.href = "/login";
    }
}

async function logout() {
    try {
        await fetch(`${API_BASE}/auth/logout`, {
            method: "GET",
            credentials: "include"
        });
    } catch (error) {
        console.error("Logout error:", error);
    } finally {
        localStorage.removeItem("user");
        window.location.href = "/login";
    }
}

async function checkAuth() {
    try {
        const res = await fetch(`${API_BASE}/auth/current`, {
            method: "GET",
            credentials: "include"
        });
        
        const data = await res.json();
        
        if (data.success && data.user) {
            localStorage.setItem("user", JSON.stringify(data.user));
            return data.user;
        } else {
            localStorage.removeItem("user");
            return null;
        }
    } catch (error) {
        return null;
    }
}

async function handleAutoRedirect() {
    const user = await checkAuth();
    const currentPath = window.location.pathname;
    
    if (user) {
        if (currentPath === '/' || currentPath === '/login' || currentPath === '/register') {
            redirectToDashboard(user.role);
        }
    } else {
        const protectedPages = ['/student_dashboard', '/driver_dashboard', '/admin_dashboard'];
        if (protectedPages.includes(currentPath)) {
            window.location.href = "/login";
        }
    }
}

document.addEventListener("DOMContentLoaded", function() {
    console.log("Auth script loaded");
    
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", login);
    }

    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", register);
    }

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", logout);
    }

    handleAutoRedirect();
});