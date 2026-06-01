import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "Product"
    },
    userMail: {
        type: String,
        required: true,
        lowercase: true
    },
    quantity: {
        type: Number,
        required: true,
        default: 1,
        min: 1
    },
    status: {
        type: String,
        required: true,
        default: "Pending",
        enum: ["Pending", "In Progress", "Preparing to Ship", "Dispatched", "Out for Delivery", "Delivered", "Cancelled"]
    },
    payment: {
        type: String,
        required: true,
        enum: ["cod", "online"]
    }
}, { timestamps: true });

export const Order = mongoose.model("Order", OrderSchema);
