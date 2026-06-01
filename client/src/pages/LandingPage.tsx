import { useNavigate } from "react-router-dom";

export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex items-center justify-center bg-dark relative overflow-hidden">
            {/* Animated background orbs */}
            <div className="absolute w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px] -top-40 -left-40 animate-pulse" />
            <div className="absolute w-[400px] h-[400px] rounded-full bg-accent/10 blur-[100px] -bottom-32 -right-32 animate-pulse" />

            <div className="text-center z-10 px-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/15 border border-primary/30 text-primary text-xs font-medium mb-6">
                    <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                    AI-Powered Support
                </div>

                <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-4 bg-gradient-to-r from-white via-primary to-accent bg-clip-text text-transparent">
                    TechStore
                </h1>

                <p className="text-text-muted text-lg md:text-xl max-w-md mx-auto mb-10">
                    Premium tech products with an AI assistant that helps you shop, track orders, and more.
                </p>

                <button
                    onClick={() => navigate("/products")}
                    className="px-10 py-4 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl text-lg hover:scale-105 active:scale-95 transition-all duration-200 shadow-lg shadow-primary/30 cursor-pointer"
                >
                    Enter Store →
                </button>
            </div>
        </div>
    );
}
