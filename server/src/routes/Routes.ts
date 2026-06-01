import { Router } from "express";
import { Product } from "../models/Product.js";
import { Order } from "../models/Order.js";
import { getAgent } from "../agent.js";

const router: Router = Router();

// ── PRODUCT ROUTES ──

// GET /api/products — Get all products
router.get("/products", async (_req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json({ success: true, products });
    } catch (error) {
        console.error("Error fetching products:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// GET /api/products/:id — Get single product
router.get("/products/:id", async (req, res): Promise<any> => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        res.json({ success: true, product });
    } catch (error) {
        console.error("Error fetching product:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// ── ORDER ROUTES ──

// POST /api/orders — Create a new order
router.post("/orders", async (req, res) => {
    try {
        const { productId, userMail, quantity, payment } = req.body;
        const order = await Order.create({
            productId,
            userMail,
            quantity: quantity || 1,
            payment,
            status: "Pending"
        });
        const populated = await order.populate("productId");
        res.json({ success: true, order: populated });
    } catch (error) {
        console.error("Error creating order:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// GET /api/orders?email=xxx — Get all orders for a user
router.get("/orders", async (req, res) => {
    try {
        const { email } = req.query;
        const orders = await Order.find({ userMail: email as string })
            .populate("productId")
            .sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (error) {
        console.error("Error fetching orders:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// PATCH /api/orders/:id/cancel — Cancel an order
router.patch("/orders/:id/cancel", async (req, res): Promise<any> => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if (order.status === "Delivered" || order.status === "Cancelled") {
            return res.status(400).json({ success: false, message: `Cannot cancel: order is already ${order.status}` });
        }
        order.status = "Cancelled";
        await order.save();
        const populated = await order.populate("productId");
        res.json({ success: true, order: populated });
    } catch (error) {
        console.error("Error cancelling order:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// ── CHAT ROUTE (AI Agent) ──

// POST /api/chat — Send message to AI agent
router.post("/chat", async (req, res): Promise<any> => {
    try {
        const { message, email, threadId } = req.body;

        if (!message || !email || !threadId) {
            return res.status(400).json({ success: false, message: "message, email, and threadId are required" });
        }

        const agent = getAgent();
        const config = {
            configurable: { thread_id: threadId },
        };

        // Inject user email into the message so the agent knows who they are
        const userMessage = `[User Email: ${email}]\n${message}`;

        const result = await agent.invoke(
            { messages: [{ role: "user", content: userMessage }] },
            config
        );

        const aiResponse = result.messages[result.messages.length - 1];

        res.json({
            success: true,
            message: aiResponse.content,
        });
    } catch (error) {
        console.error("Chat Error:", error);
        res.status(500).json({ success: false, message: "AI agent failed to respond" });
    }
});

// DELETE /api/chat/:threadId — Clear chat (on logout)
router.delete("/chat/:threadId", async (req, res) => {
    try {
        // We don't actually need to delete from MongoDB — just tell client to forget the threadId
        // The checkpointer data stays but won't be used since a new threadId is generated on login
        res.json({ success: true, message: "Chat cleared" });
    } catch (error) {
        console.error("Error clearing chat:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

export default router;
