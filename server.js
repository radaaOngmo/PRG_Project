const express = require("express");
const cors = require("cors");
const session = require("express-session");
const path = require("path");

const connectDB = require("./config/Db");
const authRoutes = require("./routes/authRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const adminRoutes = require("./routes/adminRoutes");
const driverRoutes = require("./routes/driverRoutes");

const app = express();

// CORS - allow everything
app.use(cors({
    origin: true,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(session({
    secret: "smart-rides-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

connectDB();

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/drivers", driverRoutes);

// Serve static files from frontend directory
app.use(express.static(path.join(__dirname, "..", "frontend")));

// Serve CSS files
app.use("/css", express.static(path.join(__dirname, "..", "frontend", "css")));

// Serve JS files  
app.use("/js", express.static(path.join(__dirname, "..", "frontend", "js")));

// Serve HTML files from html folder
app.use("/html", express.static(path.join(__dirname, "..", "frontend", "html")));

// Route handlers - SUPPORT BOTH .html EXTENSIONS AND CLEAN URLs

// Clean URLs (without .html)
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "index.html"));
});

app.get("/login", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "login.html"));
});

app.get("/register", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "register.html"));
});

app.get("/student_dashboard", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "student_dashboard.html"));
});

app.get("/driver_dashboard", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "driver_dashboard.html"));
});

app.get("/admin_dashboard", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "admin_dashboard.html"));
});

app.get("/book_ride", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "book_ride.html"));
});

// .html extensions (for direct file access)
app.get("/index.html", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "index.html"));
});

app.get("/login.html", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "login.html"));
});

app.get("/register.html", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "register.html"));
});

app.get("/student_dashboard.html", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "student_dashboard.html"));
});

app.get("/driver_dashboard.html", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "driver_dashboard.html"));
});

app.get("/admin_dashboard.html", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "admin_dashboard.html"));
});

app.get("/book_ride.html", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "html", "book_ride.html"));
});

// Test route
app.get("/api/test", (req, res) => {
    res.json({ 
        success: true, 
        message: "Server is working!",
        timestamp: new Date().toISOString()
    });
});

// 404 handler - FIXED SYNTAX
app.use((req, res) => {
    res.status(404).send("Page not found");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`✅ Both .html extensions and clean URLs supported`);
    console.log(`📁 Access via: http://localhost:${PORT}/`);
});