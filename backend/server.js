
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const session = require("express-session");
const dotenv = require("dotenv");
const path = require("path");
const db = require("./database/db");
const crypto = require("crypto");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
app.use(cors());
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Task 4: Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60
    }
}));

// Home route
// API Home Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        project: "Portfolio REST API",
        message: "Portfolio Contact Management API is running successfully!",
        technologies: ["Node.js", "Express.js", "SQLite"],
        endpoints: [
            "POST /api/contacts - Create Contact",
            "GET /api/contacts - Get All Contacts",
            "GET /api/contacts/:id - Get Contact by ID",
            "PUT /api/contacts/:id - Update Contact",
            "DELETE /api/contacts/:id - Delete Contact"
        ],
        documentation: "See README.md in the GitHub repository."
    });
});
// Password Reset Request
app.post("/api/forgot-password", (req, res) => {
    const { email } = req.body;

    if (!email || !validEmail(email)) {
        return res.status(400).json({
            success: false,
            message: "Valid email is required."
        });
    }

    const user = db.prepare(
        "SELECT id FROM users WHERE email = ?"
    ).get(email.trim());

    if (!user) {
        return res.json({
            success: true,
            message: "If the account exists, reset instructions will be sent."
        });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expires = Date.now() + 15 * 60 * 1000;

    db.prepare(`
        CREATE TABLE IF NOT EXISTS password_resets (
            user_id INTEGER PRIMARY KEY,
            token TEXT NOT NULL,
            expires INTEGER NOT NULL
        )
    `).run();

    db.prepare(`
        INSERT OR REPLACE INTO password_resets (user_id, token, expires)
        VALUES (?, ?, ?)
    `).run(user.id, token, expires);

    console.log("Password reset token:", token);

    res.json({
        success: true,
        message: "Password reset token generated. Check server logs."
    });
});
// Reset Password
app.post("/api/reset-password", async (req, res) => {
    try {
        const { email, token, newPassword } = req.body;

        if (!email || !token || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Email, token and new password are required."
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters."
            });
        }

        const user = db.prepare(
            "SELECT id FROM users WHERE email = ?"
        ).get(email.trim());

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token."
            });
        }

        const reset = db.prepare(`
            SELECT * FROM password_resets
            WHERE user_id = ? AND token = ? AND expires > ?
        `).get(user.id, token, Date.now());

        if (!reset) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token."
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        db.prepare(
            "UPDATE users SET password = ? WHERE id = ?"
        ).run(hashedPassword, user.id);

        db.prepare(
            "DELETE FROM password_resets WHERE user_id = ?"
        ).run(user.id);

        res.json({
            success: true,
            message: "Password reset successful!"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Password reset failed."
        });
    }
});

// Authentication Middleware
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: "Please login first."
        });
    }
    next();
}

// User Registration
app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (!validEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = db.prepare(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)"
        ).run(name.trim(), email.trim(), hashedPassword);

        res.status(201).json({
            success: true,
            message: "Registration successful!",
            userId: result.lastInsertRowid
        });

    } catch (error) {
        console.error(error);

        if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });
        }

        res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
});

// User Login
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const user = db.prepare(
            "SELECT * FROM users WHERE email = ?"
        ).get(email.trim());

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        req.session.userId = user.id;

        res.json({
            success: true,
            message: "Login successful!",
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});

// Protected Profile Route
app.get("/api/profile", requireLogin, (req, res) => {
    const user = db.prepare(
        "SELECT id, name, email FROM users WHERE id = ?"
    ).get(req.session.userId);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found."
        });
    }

    res.json({
        success: true,
        message: "Protected profile accessed successfully!",
        user: user
    });
});


// User Logout
app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: "Logout failed."
            });
        }

        res.clearCookie("connect.sid");
        res.json({
            success: true,
            message: "Logout successful!"
        });
    });
});

// Session test
app.get("/session-test", (req, res) => {
    req.session.visits = (req.session.visits || 0) + 1;
    res.send(`You visited this page ${req.session.visits} times.`);
});

// Email validation
function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// CREATE contact
app.post("/api/contacts", (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof subject !== "string" ||
            typeof message !== "string" ||
            !name.trim() || !email.trim() ||
            !subject.trim() || !message.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (!validEmail(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address."
            });
        }

        const result = db.prepare(`
            INSERT INTO contacts (name, email, subject, message)
            VALUES (?, ?, ?, ?)
        `).run(name.trim(), email.trim(), subject.trim(), message.trim());

        res.status(201).json({
            success: true,
            message: "Contact saved successfully!",
            contactId: result.lastInsertRowid
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
});

// READ all contacts
app.get("/api/contacts", (req, res) => {
    try {
        const contacts = db.prepare(
            "SELECT * FROM contacts ORDER BY created_at DESC"
        ).all();

        res.status(200).json({
            success: true,
            totalContacts: contacts.length,
            data: contacts
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve contacts."
        });
    }
});

// READ one contact
app.get("/api/contacts/:id", (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid contact ID."
            });
        }

        const contact = db.prepare(
            "SELECT * FROM contacts WHERE id = ?"
        ).get(id);

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: "Contact not found."
            });
        }

        res.json({ success: true, data: contact });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
});

// UPDATE contact
app.put("/api/contacts/:id", (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name, email, subject, message } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid contact ID."
            });
        }

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof subject !== "string" ||
            typeof message !== "string" ||
            !name.trim() || !email.trim() ||
            !subject.trim() || !message.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (!validEmail(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address."
            });
        }

        const result = db.prepare(`
            UPDATE contacts
            SET name = ?, email = ?, subject = ?, message = ?
            WHERE id = ?
        `).run(name.trim(), email.trim(), subject.trim(), message.trim(), id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Contact not found."
            });
        }

        res.json({
            success: true,
            message: "Contact updated successfully!"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
});

// DELETE contact
app.delete("/api/contacts/:id", (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid contact ID."
            });
        }

        const result = db.prepare(
            "DELETE FROM contacts WHERE id = ?"
        ).run(id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Contact not found."
            });
        }

        res.json({
            success: true,
            message: "Contact deleted successfully!"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

