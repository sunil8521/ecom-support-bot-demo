import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import ChatWidget from "../components/ChatWidget";

const API = import.meta.env.VITE_SERVERURL;

interface Product {
    _id: string;
    name: string;
    about: string;
    url: string;
    price: number;
}

export default function ProductsPage({ email }: { email: string }) {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        axios.get(`${API}/api/products`)
            .then(res => {
                if (res.data.success) setProducts(res.data.products);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="min-h-screen bg-dark">
            <Header email={email} />

            <main className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold">Products</h1>
                    <p className="text-text-muted mt-1">Browse our premium tech collection</p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {products.map(product => (
                            <div
                                key={product._id}
                                className="bg-dark-card border border-dark-border rounded-2xl overflow-hidden hover:border-primary/50 transition-all duration-300 group"
                            >
                                <div className="aspect-square bg-dark-surface flex items-center justify-center overflow-hidden">
                                    <img
                                        src={product.url}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                </div>

                                <div className="p-5">
                                    <h3 className="font-semibold text-white text-sm mb-1 line-clamp-1">{product.name}</h3>
                                    <p className="text-text-muted text-xs mb-4 line-clamp-2">{product.about}</p>

                                    <div className="flex items-center justify-between">
                                        <span className="text-lg font-bold text-accent">
                                            ₹{product.price.toLocaleString("en-IN")}
                                        </span>
                                        <button
                                            onClick={() => navigate(`/checkout/${product._id}`)}
                                            className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary-dark transition-colors cursor-pointer"
                                        >
                                            Buy Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            <ChatWidget email={email} />
        </div>
    );
}
