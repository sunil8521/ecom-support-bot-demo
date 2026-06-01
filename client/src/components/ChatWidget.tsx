import { useState, useRef, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_SERVERURL;

interface Message {
    role: "user" | "ai";
    content: string;
}

// Generate a threadId that persists until logout
const getThreadId = () => {
    let id = sessionStorage.getItem("chat_thread_id");
    if (!id) {
        id = crypto.randomUUID();
        sessionStorage.setItem("chat_thread_id", id);
    }
    return id;
};

export default function ChatWidget({ email }: { email: string }) {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, open]);

    useEffect(() => {
        if (open) inputRef.current?.focus();
    }, [open]);

    const sendMessage = async () => {
        const text = input.trim();
        if (!text || loading) return;

        setInput("");
        setMessages(prev => [...prev, { role: "user", content: text }]);
        setLoading(true);

        try {
            const res = await axios.post(`${API}/api/chat`, {
                message: text,
                email,
                threadId: getThreadId(),
            });

            if (res.data.success) {
                setMessages(prev => [...prev, { role: "ai", content: res.data.message }]);
            }
        } catch (err) {
            setMessages(prev => [...prev, { role: "ai", content: "Sorry, something went wrong. Please try again." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Floating AI Button */}
            {!open && (
                <button
                    onClick={() => setOpen(true)}
                    className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center shadow-lg shadow-primary/40 hover:scale-110 active:scale-95 transition-all z-50 cursor-pointer group"
                >
                    <span className="text-2xl">🤖</span>
                    {/* Pulse ring */}
                    <span className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
                </button>
            )}

            {/* Chat Panel */}
            {open && (
                <div className="fixed bottom-6 right-6 w-[380px] h-[520px] bg-dark-card border border-dark-border rounded-2xl shadow-2xl shadow-black/50 flex flex-col z-50 overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary/20 to-accent/10 border-b border-dark-border">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-sm">
                                🤖
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-white">ShopBot</p>
                                <p className="text-[10px] text-accent">AI Support • Online</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setOpen(false)}
                            className="w-7 h-7 rounded-lg bg-dark-surface/80 flex items-center justify-center text-text-muted hover:text-white hover:bg-dark-border transition-colors cursor-pointer text-sm"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {messages.length === 0 && (
                            <div className="text-center py-12">
                                <div className="text-4xl mb-3">🤖</div>
                                <p className="text-sm text-text-muted">Hi! I'm ShopBot</p>
                                <p className="text-xs text-text-muted mt-1">Ask me about products, orders, or returns</p>
                                <div className="flex flex-wrap gap-2 mt-4 justify-center">
                                    {["Show me headphones", "My order status", "What laptops do you have?"].map(q => (
                                        <button
                                            key={q}
                                            onClick={() => { setInput(q); }}
                                            className="px-3 py-1.5 text-xs bg-dark-surface border border-dark-border rounded-full text-text-muted hover:text-white hover:border-primary/50 transition-colors cursor-pointer"
                                        >
                                            {q}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                                    msg.role === "user"
                                        ? "bg-primary text-white rounded-br-md"
                                        : "bg-dark-surface border border-dark-border text-text rounded-bl-md"
                                }`}>
                                    {msg.content}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-dark-surface border border-dark-border rounded-2xl rounded-bl-md px-4 py-3 flex gap-1.5">
                                    <span className="w-2 h-2 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                                    <span className="w-2 h-2 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                                    <span className="w-2 h-2 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                                </div>
                            </div>
                        )}

                        <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <div className="p-3 border-t border-dark-border">
                        <div className="flex gap-2">
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && sendMessage()}
                                placeholder="Ask about products, orders..."
                                className="flex-1 bg-dark-surface border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white placeholder-text-muted outline-none focus:border-primary/50 transition-colors"
                            />
                            <button
                                onClick={sendMessage}
                                disabled={loading || !input.trim()}
                                className="px-4 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            >
                                Send
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
