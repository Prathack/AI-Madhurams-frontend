"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Sparkles, MessageSquareHeart, Brain, Lightbulb, Zap, ArrowRight, RefreshCw, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { getAiFriendAdvice } from "@/lib/api";
import ReactMarkdown from "react-markdown";

export default function AiFriendPage() {
    const [advice, setAdvice] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchAdvice = async () => {
        setRefreshing(true);
        try {
            const data = await getAiFriendAdvice();
            setAdvice(data.advice);
        } catch (error) {
            console.error("AI Friend failed:", error);
            setAdvice("I'm having a little trouble connecting right now, buddy. But remember: progress is better than perfection! Try refreshing in a bit.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchAdvice();
    }, []);

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-[80vh] gap-4">
            <div className="relative">
                <div className="w-20 h-20 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-primary animate-pulse" />
                </div>
            </div>
            <p className="text-primary font-bold animate-pulse tracking-widest uppercase text-sm">Your AI Friend is thinking...</p>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto pb-20 space-y-12 relative">
            {/* Background Glows */}
            <div className="absolute -top-20 -left-20 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute top-1/2 -right-20 w-80 h-80 bg-secondary/5 rounded-full blur-[100px] pointer-events-none" />

            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-4"
            >
                <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary mb-2">
                    <MessageSquareHeart className="w-5 h-5" />
                    <span className="text-xs font-black uppercase tracking-widest">AI Mentor & Buddy</span>
                </div>
                <h1 className="text-6xl font-black tracking-tight text-white">
                    Hey, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">Future Champ!</span>
                </h1>
                <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                    I&apos;ve analyzed your recent performance. Let&apos;s see how we can level up your journey together.
                </p>
            </motion.header>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* AI Advice Card */}
                <GlassCard glow className="md:col-span-8 bg-gradient-to-br from-primary/5 to-transparent border-primary/20 p-8 min-h-[400px]">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
                                <Sparkles className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-white font-black uppercase tracking-widest text-sm">Advice from Buddy</h3>
                                <p className="text-xs text-gray-500">Personalized just for you</p>
                            </div>
                        </div>
                        <button
                            onClick={fetchAdvice}
                            disabled={refreshing}
                            className="p-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 transition-all active:scale-95 disabled:opacity-50"
                        >
                            <RefreshCw className={cn("w-5 h-5", refreshing && "animate-spin")} />
                        </button>
                    </div>

                    <div className="prose prose-invert prose-p:text-gray-300 prose-strong:text-white prose-p:leading-relaxed max-w-none">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={advice}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.5 }}
                            >
                                <ReactMarkdown>{advice}</ReactMarkdown>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </GlassCard>

                {/* Quick Stats Sidebar */}
                <div className="md:col-span-4 space-y-6">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <GlassCard className="p-6 bg-secondary/5 border-secondary/10 group hover:border-secondary/30 transition-all cursor-pointer">
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-xl bg-secondary/20 text-secondary group-hover:scale-110 transition-transform">
                                    <Brain className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-secondary uppercase tracking-widest">Brain Power</p>
                                    <p className="text-xl font-black text-white">Keep Going!</p>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <GlassCard className="p-6 bg-accent/5 border-accent/10 group hover:border-accent/30 transition-all cursor-pointer">
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-xl bg-accent/20 text-accent group-hover:scale-110 transition-transform">
                                    <Zap className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-accent uppercase tracking-widest">Growth Mindset</p>
                                    <p className="text-xl font-black text-white">Daily Streak: 1</p>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <GlassCard className="p-8 bg-gradient-to-t from-orange-500/10 to-transparent border-orange-500/20 text-center space-y-4">
                            <Trophy className="w-12 h-12 text-orange-400 mx-auto" />
                            <h4 className="text-white font-black uppercase tracking-tighter">Ready for a challenge?</h4>
                            <p className="text-xs text-gray-500 leading-relaxed">Let&apos;s apply what your buddy said in a new test!</p>
                            <button className="w-full py-3 bg-orange-500 text-white rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20">
                                START TEST NOW
                            </button>
                        </GlassCard>
                    </motion.div>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                    { icon: Brain, title: "Learn Next", color: "text-blue-400", bg: "bg-blue-500/10" },
                    { icon: Lightbulb, title: "Strong Tips", color: "text-amber-400", bg: "bg-amber-500/10" },
                    { icon: MessageSquareHeart, title: "Daily Boost", color: "text-pink-400", bg: "bg-pink-500/10" }
                ].map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 + (i * 0.1) }}
                    >
                        <GlassCard className="p-6 border-white/5 hover:border-white/20 transition-all group cursor-pointer">
                            <div className={cn("inline-flex p-3 rounded-xl mb-4 group-hover:scale-110 transition-transform", item.bg, item.color)}>
                                <item.icon className="w-6 h-6" />
                            </div>
                            <h4 className="text-white font-black uppercase tracking-widest text-sm mb-1">{item.title}</h4>
                            <p className="text-[10px] text-gray-500 tracking-tight">Personalized strategy based on your latest data points.</p>
                        </GlassCard>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
