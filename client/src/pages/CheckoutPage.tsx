import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";

const API = import.meta.env.VITE_SERVERURL;

interface Product {
    _id: string;
    name: string;
    about: string;
    url: string;
    price: number;
}

export default function CheckoutPage({ email }: { email: string }) {
    const { productId } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState<Product | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [payment, setPayment] = useState("cod");
    const [loading, setLoading] = useState(true);
    const [ordering, setOrdering] = useState(false);

    useEffect(() => {
        axios.get(`${API}/api/products/${productId}`)
            .then(res => {
                if (res.data.success) setProduct(res.data.product);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, [productId]);

    const handleOrder = async () => {
        if (!product) return;
        setOrdering(true);
        try {
            const res = await axios.post(`${API}/api/orders`, {
                productId: product._id,
                userMail: email,
                quantity,
                payment
            });
            if (res.data.success) {
                navigate("/orders");
            }
        } catch (err) {
            console.error(err);
            alert("Failed to place order");
        } finally {
            setOrdering(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-dark">
                <Header email={email} />
                <div className="flex justify-center py-20">
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-dark">
                <Header email={email} />
                <div className="text-center py-20 text-text-muted">Product not found</div>
            </div>
        );
    }

    const total = product.price * quantity;

    return (
        <div className="min-h-screen bg-dark">
            <Header email={email} />

            <main className="max-w-3xl mx-auto px-6 py-10">
                <h1 className="text-2xl font-bold mb-8">Checkout</h1>

                <div className="bg-dark-card border border-dark-border rounded-2xl p-6">
                    {/* Product Info */}
                    <div className="flex gap-5 mb-8 pb-6 border-b border-dark-border">
                        <img
                            src={product.url}
                            alt={product.name}
                            className="w-28 h-28 rounded-xl object-cover bg-dark-surface"
                        />
                        <div className="flex-1">
                            <h2 className="font-semibold text-white text-lg">{product.name}</h2>
                            <p className="text-text-muted text-sm mt-1 line-clamp-2">{product.about}</p>
                            <p className="text-accent font-bold text-xl mt-3">
                                ₹{product.price.toLocaleString("en-IN")}
                            </p>
                        </div>
                    </div>

                    {/* Quantity */}
                    <div className="mb-6">
                        <label className="text-sm font-medium text-text-muted block mb-2">Quantity</label>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                className="w-10 h-10 rounded-lg bg-dark-surface border border-dark-border text-white font-bold hover:bg-dark-border transition-colors cursor-pointer"
                            >
                                −
                            </button>
                            <span className="text-lg font-semibold w-10 text-center">{quantity}</span>
                            <button
                                onClick={() => setQuantity(Math.min(10, quantity + 1))}
                                className="w-10 h-10 rounded-lg bg-dark-surface border border-dark-border text-white font-bold hover:bg-dark-border transition-colors cursor-pointer"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    {/* Payment Method */}
                    <div className="mb-8">
                        <label className="text-sm font-medium text-text-muted block mb-2">Payment Method</label>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setPayment("cod")}
                                className={`flex-1 py-3 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                                    payment === "cod"
                                        ? "bg-primary/15 border-primary text-primary"
                                        : "bg-dark-surface border-dark-border text-text-muted hover:border-text-muted"
                                }`}
                            >
                                💵 Cash on Delivery
                            </button>
                            <button
                                onClick={() => setPayment("online")}
                                className={`flex-1 py-3 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                                    payment === "online"
                                        ? "bg-primary/15 border-primary text-primary"
                                        : "bg-dark-surface border-dark-border text-text-muted hover:border-text-muted"
                                }`}
                            >
                                💳 Online Payment
                            </button>
                        </div>
                    </div>

                    {/* Total & Place Order */}
                    <div className="flex items-center justify-between pt-6 border-t border-dark-border">
                        <div>
                            <p className="text-text-muted text-xs">Total Amount</p>
                            <p className="text-2xl font-bold text-white">₹{total.toLocaleString("en-IN")}</p>
                        </div>
                        <button
                            onClick={handleOrder}
                            disabled={ordering}
                            className="px-8 py-3 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                            {ordering ? "Placing..." : "Place Order →"}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}
