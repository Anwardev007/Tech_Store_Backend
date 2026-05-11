// routes/auth.js
const express = require('express');
const router = express.Router();
const User = require("../models/User");

// Register
router.post("/register", async (req, res) => {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        return res.status(400).json({
            success: false,
            message: "User already exists"
        });
    }


    const newUser = new User({
        name,
        email,
        password
    });

    await newUser.save();

    res.json({
        success: true,
        message: "Registration successful"
    });
});

// Login
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user || user.password !== password) {
        return res.status(400).json({
            success: false,
            message: "Invalid credentials"
        });
    }

    req.session.user = user.email;

    const username = user.email.split("@")[0];

    return res.json({
        success: true,
        message: "Login successful",
        username
    });
});

// Logout
router.post("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send("Logout failed");
        }

        // Clear session cookie
        res.clearCookie("connect.sid");

        res.send("Logged out successfully");
    });
});

router.get("/check", (req, res) => {
    if (req.session.user) {
        res.json({
            loggedIn: true,
            user: req.session.user
        });
    } else {
        res.json({ loggedIn: false });
    }
});

module.exports = router;