import { useNavigate, Link } from "react-router-dom";

export default function Header({ email }: { email: string }) {
    const navigate = useNavigate();

    const handleLogout = () => {
        // Clear chat thread — new session gets a new threadId
        sessionStorage.removeItem("chat_thread_id");
        navigate("/");
    };

    return (
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-dark/80 border-b border-dark-border">
            <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">
                <Link to="/products" className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    TechStore
                </Link>

                <nav className="flex items-center gap-6">
                    <Link to="/products" className="text-sm text-text-muted hover:text-white transition-colors">
                        Products
                    </Link>
                    <Link to="/orders" className="text-sm text-text-muted hover:text-white transition-colors">
                        My Orders
                    </Link>
                    <span className="text-xs text-text-muted bg-dark-surface px-3 py-1 rounded-full">
                        {email}
                    </span>
                    <button
                        onClick={handleLogout}
                        className="text-xs px-4 py-1.5 bg-danger/15 text-danger border border-danger/30 rounded-lg hover:bg-danger/25 transition-colors cursor-pointer"
                    >
                        Logout
                    </button>
                </nav>
            </div>
        </header>
    );
}
