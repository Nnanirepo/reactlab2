const express = require("express");
const Order = require("../models/Order");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// CREATE NEW ORDER
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty"
            });
        }

        const sanitizedItems = items.map((item) => ({
            productId: Number(item.id || item.productId),
            name: String(item.name || "Product"),
            category: String(item.category || ""),
            price: Number(item.price || 0),
            qty: Math.max(1, Number(item.qty || 1)),
            image: String(item.image || "")
        }));

        const totalAmount = sanitizedItems.reduce(
            (sum, item) => sum + item.price * item.qty,
            0
        );

        const order = await Order.create({
            userId: req.userId,
            items: sanitizedItems,
            totalAmount,
            status: "Placed"
        });

        return res.status(201).json({
            message: "Order placed successfully!",
            order
        });
    } catch (error) {
        console.error("Create order error:", error);
        return res.status(500).json({
            message: "Unable to place order"
        });
    }
});

// GET LOGGED-IN USER'S ORDER HISTORY
router.get("/", authMiddleware, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.userId }).sort({
            createdAt: -1
        });
        return res.json({ orders });
    } catch (error) {
        console.error("Fetch orders error:", error);
        return res.status(500).json({
            message: "Unable to load order history"
        });
    }
});

module.exports = router;
