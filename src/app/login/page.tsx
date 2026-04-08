"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { useAuthStore } from "@/store/authStore";
import { motion } from "framer-motion";
import { Brain, Lock, Mail, ArrowRight, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [mounted, setMounted] = useState(false);
    const login = useAuthStore((state) => state.login);
    const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
    const router = useRouter();

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted && isLoggedIn) {
            router.push("/dashboard");
        }
    }, [mounted, isLoggedIn, router]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        await new Promise(r => setTimeout(r, 1000));
        await login();
        router.push("/dashboard");
    };

    if (!mounted) return null;

    return (
        <div className="min-h-screen bg-[#06070d] flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12 relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[80px] sm:blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[80px] sm:blur-[120px]" />

            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-full max-w-sm relative z-10"
            >
                <div className="flex justify-center mb-6 sm:mb-8">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        className="p-3 sm:p-4 rounded-2xl sm:rounded-3xl bg-gradient-to-tr from-primary to-secondary shadow-[0_0_30px_rgba(139,92,246,0.3)]"
                    >
                        <Brain className="w-8 h-8 sm:w-12 sm:h-12 text-white" />
                    </motion.div>
                </div>

                <GlassCard glow className="p-6 sm:p-8 backdrop-blur-2xl border-white/10">
                    <div className="text-center mb-8 sm:mb-10">
                        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-1 sm:mb-2">
                            Welcome Back
                        </h1>
                        <p className="text-sm sm:text-base text-gray-400">Step into the future of learning.</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4 sm:space-y-6">
                        <div className="space-y-3 sm:space-y-4">
                            <div className="relative group">
                                <Mail className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-500 group-focus-within:text-primary transition-colors" />
                                <input
                                    type="email"
                                    placeholder="Email Address"
                                    defaultValue="student@antigravity.ai"
                                    className="w-full bg-black/40 border border-white/5 rounded-lg sm:rounded-2xl py-3 sm:py-4 pl-10 sm:pl-12 pr-4 text-sm sm:text-base text-white outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
                                    required
                                />
                            </div>
                            <div className="relative group">
                                <Lock className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-500 group-focus-within:text-primary transition-colors" />
                                <input
                                    type="password"
                                    placeholder="Password"
                                    defaultValue="password123"
                                    className="w-full bg-black/40 border border-white/5 rounded-lg sm:rounded-2xl py-3 sm:py-4 pl-10 sm:pl-12 pr-4 text-sm sm:text-base text-white outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full relative group overflow-hidden py-3 sm:py-4 rounded-lg sm:rounded-2xl bg-primary text-white font-bold text-sm sm:text-base transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                            <span className="flex items-center justify-center gap-2">
                                {isLoading ? (
                                    <>
                                        <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                                        <span className="hidden sm:inline">Authenticating...</span>
                                        <span className="sm:hidden">Loading...</span>
                                    </>
                                ) : (
                                    <>
                                        <span className="hidden sm:inline">Enter Dashboard</span>
                                        <span className="sm:hidden">Login</span>
                                        <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </span>
                        </button>
                    </form>

                    <div className="mt-6 sm:mt-8 text-center text-xs sm:text-sm">
                        <span className="text-gray-500">Don't have an account? </span>
                        <button className="text-primary font-bold hover:underline">Request Invite</button>
                    </div>
                </GlassCard>

                <p className="text-center mt-6 sm:mt-8 text-xs text-gray-600 uppercase tracking-[0.15em] sm:tracking-[0.2em]">
                    Powered by Groq AI Intelligence
                </p>
            </motion.div>
        </div>
    );
}
