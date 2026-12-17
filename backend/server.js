
const express = require("express");
const bcrypt = require("bcrypt");
const session = require("express-session");
const dotenv = require("dotenv");
const path = require("path");
const db = require("./database/db");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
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
app.get("/", (req, res) => {
    res.send("My Portfolio Backend is Running Successfully!");
});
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
        res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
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

