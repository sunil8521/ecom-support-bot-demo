import { createAgent } from "langchain";
import { ChatGoogle } from "@langchain/google";
import { MongoDBSaver, MongoDBStore } from "@langchain/langgraph-checkpoint-mongodb";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { getNativeClient } from "./db.js";
import { Product } from "./models/Product.js";
import { Order } from "./models/Order.js";

let agent: any;
let checkpointer: any;
let store: any;

// ── TOOL 1: Search Products ──
const searchProducts = tool(
    async ({ query }: { query: string }) => {
        try {
            const products = await Product.find({
                $or: [
                    { name: { $regex: query, $options: "i" } },
                    { about: { $regex: query, $options: "i" } }
                ]
            }).limit(5);

            if (products.length === 0) return "No products found matching your search.";

            return products.map(p =>
                `📦 ${p.name} — ₹${p.price.toLocaleString("en-IN")}\n   ${p.about}`
            ).join("\n\n");
        } catch (err: any) {
            return `Search failed: ${err.message}`;
        }
    },
    {
        name: "search_products",
        description: "Search for products in the store by name or description. Use when user asks about products, prices, or what's available.",
        schema: z.object({
            query: z.string().describe("Search query — product name, category, or keyword"),
        }),
    }
);
    
// ── TOOL 2: Check Order Status ──
const checkOrderStatus = tool(
    async ({ email }: { email: string }) => {
        try {
            const orders = await Order.find({ userMail: email.toLowerCase() })
                .populate("productId")
                .sort({ createdAt: -1 })
                .limit(5);

            if (orders.length === 0) return "No orders found for this email.";

            return orders.map((o: any) =>
                `🛒 Order: ${o.productId?.name || "Unknown"}\n   Qty: ${o.quantity} | Payment: ${o.payment.toUpperCase()} | Status: ${o.status}\n   Ordered: ${new Date(o.createdAt).toLocaleDateString("en-IN")}\n   ID: ${o._id}`
            ).join("\n\n");
        } catch (err: any) {
            return `Failed to check orders: ${err.message}`;
        }
    },
    {
        name: "check_order_status",
        description: "Check all orders and their status for a user. Use when user asks about their orders, delivery status, or tracking.",
        schema: z.object({
            email: z.string().describe("The user's email address"),
        }),
    }
);

// ── TOOL 3: Cancel Order ──
const cancelOrder = tool(
    async ({ orderId }: { orderId: string }) => {
        try {
            const order = await Order.findById(orderId).populate("productId");
            if (!order) return "Order not found. Please check the order ID.";

            if (order.status === "Delivered") return "Cannot cancel: order is already delivered.";
            if (order.status === "Cancelled") return "This order is already cancelled.";

            order.status = "Cancelled";
            await order.save();

            return `✅ Order cancelled successfully!\nProduct: ${(order.productId as any)?.name}\nOrder ID: ${order._id}`;
        } catch (err: any) {
            return `Failed to cancel order: ${err.message}`;
        }
    },
    {
        name: "cancel_order",
        description: "Cancel an existing order by its order ID. Use when user wants to cancel or return an order.",
        schema: z.object({
            orderId: z.string().describe("The order ID to cancel"),
        }),
    }
);

// ── TOOL 4: Place Order ──n
const placeOrder = tool(
    async ({ email, productName, quantity, payment }: { email: string; productName: string; quantity?: number; payment?: "cod" | "online" }) => {
        try {
            // Find the product by name
            const product = await Product.findOne({
                name: { $regex: productName, $options: "i" }
            });

            if (!product) return `Product "${productName}" not found. Please search for products first.`;

            const qty = quantity ?? 1;
            const pay = payment ?? "cod";

            const order = await Order.create({
                productId: product._id,
                userMail: email.toLowerCase(),
                quantity: qty,
                payment: pay,
                status: "Pending" as const
            });

            const total = product.price * qty;
            return `✅ Order placed successfully!\n📦 Product: ${product.name}\n🔢 Quantity: ${qty}\n💰 Total: ₹${total.toLocaleString("en-IN")}\n💳 Payment: ${pay.toUpperCase()}\n📋 Order ID: ${order._id}\n📊 Status: Pending`;
        } catch (err: any) {
            return `Failed to place order: ${err.message}`;
        }
    },
    {
        name: "place_order",
        description: "Place a new order for a product. Use when user wants to buy or order a product. Ask for quantity and payment method (cod or online) before placing.",
        schema: z.object({
            email: z.string().describe("The user's email address"),
            productName: z.string().describe("The exact name of the product to order"),
            quantity: z.number().optional().describe("Number of items to order, default 1"),
            payment: z.enum(["cod", "online"]).optional().describe("Payment method: cod (cash on delivery) or online"),
        }),
    }
);

// ── Initialize Agent ──
export const initializeAgent = async () => {
    const nativeClient = getNativeClient();
    const MONGODB_URI = process.env.DB as string;

    // Short-term memory: saves chat messages per thread (uses Mongoose's connection)
    checkpointer = new MongoDBSaver({
        client: nativeClient as any,
        dbName: "ecom_agent"
    });

    // Long-term memory: saves user preferences across ALL conversations
    store = await MongoDBStore.fromConnString(MONGODB_URI, {
        dbName: "ecom_agent",
        collectionName: "long_term_memory",
    });

    const llm = new ChatGoogle({
        model: "gemini-2.5-flash",
        platformType: "gcp",
        apiKey: process.env.GOOGLE_API_KEY as string,
    });

    agent = createAgent({
        model: llm,
        tools: [searchProducts, checkOrderStatus, cancelOrder, placeOrder],
        checkpointer,
        systemPrompt: `You are ShopBot, a friendly AI customer support assistant for TechStore — a premium tech e-commerce platform.

YOUR CAPABILITIES:
1. 🔍 Search products — find products by name, category, or description
2. 🛒 Place orders — help users buy products (ask quantity & payment method first)
3. 📦 Check order status — look up all orders for the user
4. ❌ Cancel orders — cancel an order by its order ID

ORDERING FLOW:
- When user wants to buy something, first search for the product
- Then ask: "How many do you want?" and "Payment: COD or Online?"
- Once confirmed, use place_order tool with their email, product name, quantity, and payment
- Show them the order confirmation with order ID

RULES:
- The user's email is provided as [User Email: xxx] at the start of each message — extract and use it
- ALWAYS use tools — never make up product info or order status
- Keep responses short and friendly (2-3 sentences unless listing items)
- Format prices in ₹ (Indian Rupees)
- For cancellation, ask for the order ID first, then use cancel_order
- Use emojis sparingly for warmth 😊

IMPORTANT:
- Never fabricate product data — always search
- Never guess order status — always check with the tool
- If unsure, suggest contacting human support`,
    });

    console.log("✅ LangGraph Agent Initialized (with tools + store)");
};

export const getAgent = () => agent;
export const getCheckpointer = () => checkpointer;
export const getStore = () => store;
