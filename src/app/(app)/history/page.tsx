"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { getHistory } from "@/lib/api";
import { motion } from "framer-motion";
import { Calendar, CheckCircle2, Clock, FileText, TrendingUp, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";

interface HistoryItem {
    date: string;
    class: string;
    subject: string;
    accuracy: number;
    weak: string[];
    level: number;
}

export default function HistoryPage() {
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchHistory() {
            try {
                const data = await getHistory();
                // Sort by date descending
                const sorted = data.sort((a: HistoryItem, b: HistoryItem) =>
                    new Date(b.date).getTime() - new Date(a.date).getTime()
                );
                setHistory(sorted);
            } catch (error) {
                console.error("Failed to fetch history:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchHistory();
    }, []);

    const totalTests = history.length;
    const avgAccuracy = totalTests > 0
        ? (history.reduce((acc, curr) => acc + (curr.accuracy || 0), 0) / totalTests).toFixed(1)
        : "0";

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full text-primary">
                <Clock className="w-6 h-6 sm:w-8 sm:h-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="w-full max-w-5xl mx-auto space-y-6 sm:space-y-8 pb-12 sm:pb-16 lg:pb-20">
            <header>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-3 flex items-center gap-2 sm:gap-3">
                    <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-primary flex-shrink-0" /> Test History
                </h1>
                <p className="text-xs sm:text-sm md:text-base text-gray-400">Track your progress and review past performances.</p>
            </header>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <GlassCard className="p-4 sm:p-6 flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary flex-shrink-0">
                        <FileText className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm text-gray-400">Total Tests</p>
                        <p className="text-xl sm:text-2xl font-bold">{totalTests}</p>
                    </div>
                </GlassCard>

                <GlassCard className="p-4 sm:p-6 flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-green-500/20 flex items-center justify-center text-green-500 flex-shrink-0">
                        <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm text-gray-400">Avg. Accuracy</p>
                        <p className="text-xl sm:text-2xl font-bold">{avgAccuracy}%</p>
                    </div>
                </GlassCard>

                <GlassCard className="p-4 sm:p-6 flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-500 flex-shrink-0">
                        <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm text-gray-400">Recent Trend</p>
                        <p className="text-xl sm:text-2xl font-bold">
                            {history.length > 1 && (history[0].accuracy || 0) >= (history[1].accuracy || 0) ? "Improving" : "Start Studying!"}
                        </p>
                    </div>
                </GlassCard>
            </div>

            {/* History List */}
            <div className="space-y-4">
                <h2 className="text-lg sm:text-xl font-bold text-white/80 pl-1">Recent Attempts</h2>
                {history.length === 0 ? (
                    <div className="text-center py-12 sm:py-16 lg:py-20 text-gray-500 text-sm sm:text-base">No test history found. Start a test to see data here!</div>
                ) : (
                    history.map((item, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <GlassCard className="p-4 sm:p-6 hover:bg-white/5 transition-colors">
                                <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-between items-start sm:items-center">
                                    <div className="space-y-2 flex-1 w-full">
                                        <div className="flex flex-wrap items-center gap-2 mb-2">
                                            <span className="px-2 sm:px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
                                                {item.subject}
                                            </span>
                                            <span className="text-gray-500 text-xs sm:text-sm flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(item.date).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <h3 className="text-base sm:text-lg font-bold">Class {item.class} Assessment</h3>
                                    </div>

                                    <div className="flex flex-col items-end gap-1">
                                        <div className="text-2xl sm:text-3xl font-bold text-primary">
                                            {item.accuracy ? item.accuracy.toFixed(0) : 0}%
                                        </div>
                                        <div className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-widest">Accuracy</div>
                                    </div>
                                </div>

                                {item.weak && item.weak.length > 0 && (
                                    <div className="mt-4 sm:mt-6 pt-4 border-t border-white/10">
                                        <div className="flex items-start gap-2">
                                            <AlertCircle className="w-4 h-4 text-red-400 mt-1 shrink-0" />
                                            <div className="flex flex-wrap gap-2">
                                                <span className="text-xs sm:text-sm text-gray-400 mr-2 py-0.5">Weak Areas:</span>
                                                {item.weak.slice(0, 5).map((topic, i) => (
                                                    <span key={i} className="px-2 py-0.5 rounded-md bg-red-500/10 text-red-400 text-xs border border-red-500/20">
                                                        {topic}
                                                    </span>
                                                ))}
                                                {item.weak.length > 5 && (
                                                    <span className="text-xs text-gray-500 py-0.5">+{item.weak.length - 5} more</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </GlassCard>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}
