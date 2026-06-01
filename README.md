# 🤖 E-Commerce AI Support Bot

A full-stack e-commerce platform with an **AI-powered customer support chatbot** built using **LangGraph**, **Gemini 2.5 Flash**, and **MongoDB**. The AI agent can search products, place orders, check order status, and cancel orders — all through natural conversation.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-1C3C3C?style=flat&logo=langchain&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-4285F4?style=flat&logo=google&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)

## ✨ Features

### 🛍️ E-Commerce
- Browse premium tech products catalog
- Place orders with quantity & payment method selection (COD / Online)
- View order history with real-time status tracking
- Cancel pending orders

### 🤖 AI Support Agent (ShopBot)
- **Floating chat widget** on the products page
- **4 AI Tools** powered by LangGraph:
  - `search_products` — Search product catalog by name/keyword
  - `place_order` — Place orders through natural conversation
  - `check_order_status` — Look up all orders for a user
  - `cancel_order` — Cancel orders by ID
- **Persistent memory** — Conversation continues across page navigations (MongoDBSaver)
- **Session-based threads** — Chat resets on logout

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite, TailwindCSS 4, React Router 7 |
| **Backend** | Express 5, TypeScript, Mongoose |
| **AI/LLM** | LangGraph, LangChain, Gemini 2.5 Flash (GCP) |
| **Database** | MongoDB Atlas |
| **Memory** | MongoDBSaver (short-term), MongoDBStore (long-term) |

## 📁 Project Structure

```
ecom-support/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── components/
│       │   ├── Header.tsx          # Navigation bar with logout
│       │   └── ChatWidget.tsx      # Floating AI chat widget
│       ├── pages/
│       │   ├── LandingPage.tsx     # Entry page
│       │   ├── ProductsPage.tsx    # Product catalog + AI chat
│       │   ├── CheckoutPage.tsx    # Order placement form
│       │   └── OrdersPage.tsx      # Order history & cancellation
│       └── App.tsx                 # Router setup
│
└── server/                  # Express backend
    └── src/
        ├── models/
        │   ├── Product.ts          # Product schema
        │   └── Order.ts            # Order schema
        ├── routes/
        │   └── Routes.ts           # REST API + AI chat endpoint
        ├── agent.ts                # LangGraph agent with 4 tools
        ├── db.ts                   # MongoDB connection
        ├── seed.ts                 # Seed dummy products
        └── index.ts                # Express server entry
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- pnpm
- MongoDB Atlas account
- Google Cloud API key (Gemini)

### 1. Clone the repo
```bash
git clone https://github.com/sunil8521/ecom-support-bot-demo.git
cd ecom-support-bot-demo
```

### 2. Setup Server
```bash
cd server
pnpm install
```

Create `server/.env`:
```env
PORT=3000
DB=mongodb+srv://<your-mongodb-uri>
GOOGLE_API_KEY=<your-gemini-api-key>
NODE_ENV=development
CLIENT=http://localhost:5173
```

Seed the database:
```bash
npx tsx src/seed.ts
```

Start the server:
```bash
pnpm dev
```

### 3. Setup Client
```bash
cd client
pnpm install
```

Create `client/.env`:
```env
VITE_SERVERURL=http://localhost:3000
```

Start the client:
```bash
pnpm dev
```

### 4. Open the app
Visit `http://localhost:5173` → Click **Enter Store** → Start shopping & chatting with the AI bot!

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/products` | Get all products |
| `GET` | `/api/products/:id` | Get single product |
| `POST` | `/api/orders` | Create an order |
| `GET` | `/api/orders?email=xxx` | Get user's orders |
| `PATCH` | `/api/orders/:id/cancel` | Cancel an order |
| `POST` | `/api/chat` | Send message to AI agent |

## 🧠 AI Architecture

```
User Message → Express Route → LangGraph Agent (Gemini 2.5 Flash)
                                     │
                    ┌────────────────┼────────────────┐
                    │                │                │
              search_products  place_order    check_order_status
                    │                │                │
                    └────────MongoDB Database─────────┘
                                     │
                              AI Response → User
```

**Memory System:**
- **MongoDBSaver** (Checkpointer) — Auto-saves chat messages per `thread_id`
- **MongoDBStore** (Store) — Long-term memory for user preferences across sessions

## 📄 License

MIT

---

Built with ❤️ by [Sunil](https://github.com/sunil8521)
