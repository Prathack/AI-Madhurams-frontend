"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, User } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { solveTextDoubt, getChatHistory } from "@/lib/api";


interface Message {
    id: string;
    role: "user" | "ai";
    content: string;
}

export default function AIChat() {
    const [messages, setMessages] = useState<Message[]>([
        { id: "1", role: "ai", content: "Hello! I am your AI Study Companion. Ask me any doubt in Physics, Chemistry, Maths, or Biology." }
    ]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input,
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsTyping(true);

        // AI response
        try {
            const data = await solveTextDoubt(userMessage.content);
            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "ai",
                content: data.answer,
            };
            setMessages((prev) => [...prev, aiMessage]);
        } catch (error) {
            console.error(error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "ai",
                content: "Sorry, I am having trouble connecting to the AI brain right now.",
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-100px)] max-w-4xl mx-auto w-full px-2 sm:px-4">
            <div className="flex-1 overflow-y-auto space-y-3 sm:space-y-4 pb-4 px-1 sm:px-2">
                <AnimatePresence>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex gap-2 sm:gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                            {msg.role === "ai" && (
                                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 mt-1 flex-shrink-0">
                                    <Bot className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
                                </div>
                            )}

                            <div className={`max-w-[85%] sm:max-w-[80%] p-3 sm:p-4 rounded-lg sm:rounded-2xl prose prose-invert prose-sm text-xs sm:text-sm ${msg.role === "user"
                                ? "bg-primary text-white rounded-tr-none"
                                : "bg-white/5 border border-white/10 rounded-tl-none"
                                }`}>
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                >
                                    {msg.content}
                                </ReactMarkdown>
                            </div>

                            {msg.role === "user" && (
                                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20 mt-1 flex-shrink-0">
                                    <User className="w-3 h-3 sm:w-4 sm:h-4 text-gray-300" />
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>

                {isTyping && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2 sm:gap-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 flex-shrink-0">
                            <Bot className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
                        </div>
                        <div className="bg-white/5 border border-white/10 p-3 sm:p-4 rounded-lg sm:rounded-2xl rounded-tl-none flex items-center gap-2">
                            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
                    </motion.div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="mt-3 sm:mt-4 px-1 sm:px-2">
                <GlassCard className="p-2 sm:p-3 flex items-center gap-2 sm:gap-4">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        placeholder="Ask your doubt..."
                        className=" w-190 flex-1 bg-transparent border-none outline-none px-10 py-2 pr-10 text-white placeholder-gray-500"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="p-2 sm:p-3 bg-primary hover:bg-primary/80 rounded-lg sm:rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                    >
                        <Send className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </button>
                </GlassCard>
            </div>
        </div>
    );
}
