import { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";

const API = import.meta.env.VITE_SERVERURL;

interface OrderProduct {
    _id: string;
    name: string;
    url: string;
    price: number;
}

interface Order {
    _id: string;
    productId: OrderProduct;
    quantity: number;
    status: string;
    payment: string;
    createdAt: string;
}

const statusColors: Record<string, string> = {
    "Pending": "bg-warning/15 text-warning border-warning/30",
    "In Progress": "bg-blue-500/15 text-blue-400 border-blue-400/30",
    "Preparing to Ship": "bg-purple-500/15 text-purple-400 border-purple-400/30",
    "Dispatched": "bg-cyan-500/15 text-cyan-400 border-cyan-400/30",
    "Out for Delivery": "bg-orange-500/15 text-orange-400 border-orange-400/30",
    "Delivered": "bg-success/15 text-success border-success/30",
    "Cancelled": "bg-danger/15 text-danger border-danger/30",
};

export default function OrdersPage({ email }: { email: string }) {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = () => {
        setLoading(true);
        axios.get(`${API}/api/orders?email=${email}`)
            .then(res => {
                if (res.data.success) setOrders(res.data.orders);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchOrders(); }, []);

    const handleCancel = async (orderId: string) => {
        if (!confirm("Are you sure you want to cancel this order?")) return;
        try {
            const res = await axios.patch(`${API}/api/orders/${orderId}/cancel`);
            if (res.data.success) {
                fetchOrders();
            }
        } catch (err: any) {
            alert(err.response?.data?.message || "Failed to cancel");
        }
    };

    return (
        <div className="min-h-screen bg-dark">
            <Header email={email} />

            <main className="max-w-4xl mx-auto px-6 py-8">
                <h1 className="text-2xl font-bold mb-6">My Orders</h1>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-text-muted text-lg">No orders yet</p>
                        <p className="text-text-muted text-sm mt-1">Start shopping to see your orders here</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map(order => (
                            <div key={order._id} className="bg-dark-card border border-dark-border rounded-xl p-5 flex items-center gap-5">
                                <img
                                    src={order.productId?.url}
                                    alt={order.productId?.name}
                                    className="w-20 h-20 rounded-lg object-cover bg-dark-surface"
                                />

                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-white text-sm truncate">
                                        {order.productId?.name}
                                    </h3>
                                    <div className="flex items-center gap-3 mt-1.5 text-xs text-text-muted">
                                        <span>Qty: {order.quantity}</span>
                                        <span>•</span>
                                        <span className="uppercase">{order.payment}</span>
                                        <span>•</span>
                                        <span>{new Date(order.createdAt).toLocaleDateString("en-IN")}</span>
                                    </div>
                                    <p className="text-accent font-bold text-sm mt-1">
                                        ₹{((order.productId?.price || 0) * order.quantity).toLocaleString("en-IN")}
                                    </p>
                                </div>

                                <div className="flex flex-col items-end gap-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColors[order.status] || ""}`}>
                                        {order.status}
                                    </span>
                                    {order.status !== "Delivered" && order.status !== "Cancelled" && (
                                        <button
                                            onClick={() => handleCancel(order._id)}
                                            className="text-xs text-danger hover:text-red-400 transition-colors cursor-pointer"
                                        >
                                            Cancel Order
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
