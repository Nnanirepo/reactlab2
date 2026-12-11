const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
    {
        productId: {
            type: Number,
            required: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        category: {
            type: String,
            default: ""
        },
        price: {
            type: Number,
            required: true
        },
        qty: {
            type: Number,
            required: true,
            min: 1
        },
        image: {
            type: String,
            default: ""
        }
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        items: {
            type: [orderItemSchema],
            required: true,
            validate: [(arr) => arr.length > 0, "Order must contain at least one item"]
        },
        totalAmount: {
            type: Number,
            required: true
        },
        status: {
            type: String,
            default: "Placed"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Order", orderSchema);
