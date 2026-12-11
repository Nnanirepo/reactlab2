const express = require("express");
const ContactMessage = require("../models/ContactMessage");

const router = express.Router();

// SAVE CONTACT MESSAGE
router.post("/", async (req, res) => {
    try {
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const saved = await ContactMessage.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            message: message.trim()
        });

        return res.status(201).json({
            message: "Message saved successfully!",
            data: saved
        });
    } catch (error) {
        console.error("Contact save error:", error);
        return res.status(500).json({
            message: "Unable to save message"
        });
    }
});

// LIST CONTACT MESSAGES
router.get("/", async (req, res) => {
    try {
        const messages = await ContactMessage.find().sort({ createdAt: -1 });
        return res.json({ messages });
    } catch (error) {
        console.error("Contact fetch error:", error);
        return res.status(500).json({
            message: "Unable to fetch messages"
        });
    }
});

module.exports = router;
