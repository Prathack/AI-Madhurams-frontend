"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Plus, Clock, BarChart3, Calendar, Zap, TrendingUp, Brain, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getHistory } from "@/lib/api";

export default function Dashboard() {
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        overallAccuracy: 0,
        strongestSubject: "N/A",
        totalTests: 0,
        subjectStats: [] as { subject: string; score: number; count: number; color: string }[]
    });

    useEffect(() => {
        async function fetchData() {
            try {
                const hData = await getHistory();
                const sorted = hData.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
                setHistory(sorted);
                
                if (hData.length > 0) {
                    const totalAcc = hData.reduce((acc: any, curr: any) => acc + (curr.accuracy || 0), 0);
                    const avgAcc = Math.round(totalAcc / hData.length);
                    
                    const subjects: any = {};
                    hData.forEach((item: any) => {
                        if (!subjects[item.subject]) {
                            subjects[item.subject] = { total: 0, count: 0, color: getSubjectColor(item.subject) };
                        }
                        subjects[item.subject].total += (item.accuracy || 0);
                        subjects[item.subject].count += 1;
                    });
                    
                    const performance = Object.entries(subjects).map(([subject, data]: [any, any]) => ({
                        subject,
                        score: Math.round(data.total / data.count),
                        count: data.count,
                        color: data.color
                    })).sort((a, b) => b.score - a.score);

                    setStats({
                        overallAccuracy: avgAcc,
                        strongestSubject: performance[0]?.subject || "N/A",
                        totalTests: hData.length,
                        subjectStats: performance
                    });
                }
            } catch (error) {
                console.error("Dashboard fetch failed", error);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    const getSubjectColor = (subject: string) => {
        const s = subject.toLowerCase();
        if (s.includes('math')) return 'from-blue-500 to-cyan-400';
        if (s.includes('physics')) return 'from-purple-500 to-pink-500';
        if (s.includes('chem')) return 'from-yellow-500 to-orange-500';
        if (s.includes('bio')) return 'from-green-500 to-emerald-400';
        return 'from-gray-500 to-slate-400';
    };

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-[60vh] sm:h-[70vh] lg:h-[80vh] gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <p className="text-primary font-bold animate-pulse tracking-widest uppercase text-[10px] sm:text-xs">Syncing your progress...</p>
        </div>
    );

    return (
        <div className="pb-12 sm:pb-16 lg:pb-20 space-y-8 sm:space-y-10 lg:space-y-12">
            {/* Hero / Welcome Section */}
            <motion.header 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
            >
                <div className="absolute -top-8 sm:-top-10 -left-8 sm:-left-10 w-32 h-32 sm:w-40 sm:h-40 bg-primary/10 rounded-full blur-2xl sm:blur-3xl" />
                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-white mb-1 sm:mb-2">
                    Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">Adventurer</span>
                </h1>
                <p className="text-xs sm:text-sm md:text-base lg:text-lg text-gray-400">Your cognitive journey is <span className="text-primary font-bold">{(stats.overallAccuracy / 10).toFixed(1)}%</span> complete for this level.</p>
            </motion.header>

            {/* Top Score Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                <GlassCard glow className="bg-gradient-to-br from-primary/10 to-transparent border-primary/20 p-4 sm:p-6">
                    <div className="flex justify-between items-start mb-3 sm:mb-4">
                        <div className="p-2 sm:p-3 rounded-lg sm:rounded-2xl bg-primary/20 text-primary">
                            <Zap className="w-5 h-5 sm:w-6 sm:h-6 shadow-[0_0_15px_rgba(139,92,246,0.5)]" />
                        </div>
                        <span className="text-[8px] sm:text-[10px] font-bold text-primary px-2 py-0.5 sm:py-1 rounded-full bg-primary/10 border border-primary/20 tracking-tighter">MASTERY</span>
                    </div>
                    <p className="text-2xl sm:text-3xl md:text-4xl font-black text-white">{stats.overallAccuracy}<span className="text-xs sm:text-sm text-gray-500 ml-1">%</span></p>
                    <p className="text-[8px] sm:text-xs text-gray-500 mt-2 font-medium">Global Prediction Index</p>
                </GlassCard>

                <GlassCard glow className="bg-gradient-to-br from-secondary/10 to-transparent border-secondary/20 p-4 sm:p-6">
                    <div className="flex justify-between items-start mb-3 sm:mb-4">
                        <div className="p-2 sm:p-3 rounded-lg sm:rounded-2xl bg-secondary/20 text-secondary">
                            <Brain className="w-5 h-5 sm:w-6 sm:h-6 shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
                        </div>
                        <span className="text-[8px] sm:text-[10px] font-bold text-secondary px-2 py-0.5 sm:py-1 rounded-full bg-secondary/10 border border-secondary/20 tracking-tighter">STRONGEST</span>
                    </div>
                    <p className="text-lg sm:text-2xl font-black text-white truncate">{stats.strongestSubject}</p>
                    <p className="text-[8px] sm:text-xs text-gray-500 mt-2 font-medium">Your strongest synaptic link</p>
                </GlassCard>

                <GlassCard glow className="bg-gradient-to-br from-accent/10 to-transparent border-accent/20 p-4 sm:p-6">
                    <div className="flex justify-between items-start mb-3 sm:mb-4">
                        <div className="p-2 sm:p-3 rounded-lg sm:rounded-2xl bg-accent/20 text-accent">
                            <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 shadow-[0_0_15px_rgba(236,72,153,0.5)]" />
                        </div>
                        <span className="text-[8px] sm:text-[10px] font-bold text-accent px-2 py-0.5 sm:py-1 rounded-full bg-accent/10 border border-accent/20 tracking-tighter">DATA POINTS</span>
                    </div>
                    <p className="text-2xl sm:text-3xl md:text-4xl font-black text-white">{stats.totalTests}</p>
                    <p className="text-[8px] sm:text-xs text-gray-500 mt-2 font-medium">Total assessments completed</p>
                </GlassCard>

                <Link href="/test/setup" className="w-full">
                    <GlassCard 
                        whileHover={{ scale: 1.05, borderColor: 'rgba(255,255,255,0.4)' }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-white/[0.03] border-dashed border-2 border-white/20 h-full flex flex-col items-center justify-center cursor-pointer group transition-colors hover:bg-white/5 p-4 sm:p-6"
                    >
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/20 flex items-center justify-center mb-2 sm:mb-3 group-hover:bg-primary group-hover:shadow-[0_0_20px_rgba(139,92,246,0.6)] transition-all">
                            <Plus className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        </div>
                        <p className="text-sm sm:text-base lg:text-lg font-black text-white text-center">NEW ASSESSMENT</p>
                    </GlassCard>
                </Link>
            </div>

            {/* Main Content Areas */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                
                {/* Subject Summary (Left - 2 Columns wide on desktop) */}
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-lg sm:text-xl lg:text-2xl font-black flex items-center gap-2 sm:gap-3 text-white/90 uppercase tracking-[0.1em] sm:tracking-[0.2em]">
                        <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" /> Proficiency Matrix
                    </h2>
                    <GlassCard className="p-4 sm:p-6 lg:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 lg:gap-x-12 lg:gap-y-10 overflow-hidden relative">
                        <div className="absolute top-0 right-10 w-24 h-24 sm:w-32 sm:h-32 bg-secondary/5 rounded-full blur-2xl sm:blur-3xl pointer-events-none" />
                        {stats.subjectStats.length > 0 ? (
                            stats.subjectStats.map((item, idx) => (
                                <motion.div 
                                    key={item.subject}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="space-y-3 sm:space-y-4"
                                >
                                    <div className="flex justify-between items-end">
                                        <div className="space-y-1">
                                            <p className="text-[8px] sm:text-[10px] font-black text-gray-500 uppercase tracking-widest">{item.subject}</p>
                                            <p className="text-lg sm:text-2xl font-black text-white">{item.score}%</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[8px] sm:text-[10px] text-gray-600 font-bold uppercase tracking-tight">{item.count} SESSIONS</p>
                                        </div>
                                    </div>
                                    <div className="h-2 sm:h-3 bg-white/5 rounded-full overflow-hidden border border-white/5 relative">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${item.score}%` }}
                                            transition={{ duration: 2, ease: "circOut", delay: idx * 0.1 }}
                                            className={cn("h-full rounded-full bg-gradient-to-r shadow-[0_0_20px_rgba(255,255,255,0.1)]", item.color)}
                                        />
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="col-span-1 sm:col-span-2 py-12 sm:py-16 lg:py-20 text-center space-y-3 sm:space-y-4 opacity-50">
                                <Brain className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-gray-800 animate-pulse" />
                                <p className="text-xs sm:text-sm text-gray-500 font-black uppercase tracking-tighter">Synchronize your first assessment to initialize matrix.</p>
                            </div>
                        )}
                    </GlassCard>

                    {/* Overall Trends or Insights */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <GlassCard className="p-4 sm:p-5 bg-blue-500/5 border-blue-500/10 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 group hover:bg-blue-500/10 transition-colors cursor-pointer border-l-4 border-l-blue-500/50">
                            <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-blue-500/20 text-blue-400 group-hover:scale-110 transition-transform flex-shrink-0">
                                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
                            </div>
                            <div>
                                <p className="text-[8px] sm:text-[10px] font-black text-blue-400 uppercase tracking-widest">Growth Path</p>
                                <p className="text-xs sm:text-sm font-bold text-white">Focus on Weak Topics</p>
                            </div>
                        </GlassCard>
                        <GlassCard className="p-4 sm:p-5 bg-accent/5 border-accent/10 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 group hover:bg-accent/10 transition-colors cursor-pointer border-l-4 border-l-accent/50">
                            <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-accent/20 text-accent group-hover:scale-110 transition-transform flex-shrink-0">
                                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                            </div>
                            <div>
                                <p className="text-[8px] sm:text-[10px] font-black text-accent uppercase tracking-widest">Recommended</p>
                                <p className="text-xs sm:text-sm font-bold text-white">Quantum AI Challenge</p>
                            </div>
                        </GlassCard>
                    </div>
                </div>

                {/* Timeline (Right - Sidebar on desktop) */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between px-1 sm:px-2">
                        <h2 className="text-lg sm:text-xl lg:text-2xl font-black flex items-center gap-2 sm:gap-3 text-white/90 uppercase tracking-[0.1em] sm:tracking-[0.2em]">
                            <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-accent flex-shrink-0" /> Timeline
                        </h2>
                        <Link href="/history" className="text-[8px] sm:text-[10px] font-black text-primary hover:text-white transition-colors tracking-widest uppercase">HISTORY</Link>
                    </div>
                    <div className="space-y-3 sm:space-y-4">
                        {history.length === 0 ? (
                            <GlassCard className="p-8 sm:p-12 text-center opacity-30">
                                <p className="text-[8px] sm:text-xs font-black uppercase tracking-widest text-gray-500">Chronicle is empty</p>
                            </GlassCard>
                        ) : (
                            history.slice(0, 7).map((item, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                >
                                    <GlassCard className="py-3 sm:py-4 px-4 sm:px-5 hover:bg-white/[0.08] transition-all cursor-pointer group border-l-2 border-l-transparent hover:border-l-primary relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-24 h-full bg-gradient-to-l from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                        <div className="flex items-center gap-3 sm:gap-4 relative z-10 flex-wrap sm:flex-nowrap">
                                            <div className={cn(
                                                "w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex flex-col items-center justify-center text-[8px] sm:text-xs font-black border group-hover:scale-105 transition-transform shadow-2xl flex-shrink-0",
                                                item.accuracy > 70 ? "bg-green-500/10 border-green-500/30 text-green-400" : 
                                                item.accuracy > 40 ? "bg-yellow-500/10 border-yellow-500/30 text-yellow-400" : 
                                                "bg-red-500/10 border-red-500/40 text-red-500"
                                            )}>
                                                <span>{item.accuracy}</span>
                                                <span className="text-[7px] opacity-50">%</span>
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs sm:text-sm font-black text-white group-hover:text-primary transition-colors truncate uppercase tracking-tight">{item.subject} assessment</p>
                                                <div className="flex items-center gap-1 mt-1 flex-wrap">
                                                    <span className="text-[7px] sm:text-[9px] font-black px-1.5 py-0.5 rounded-sm bg-white/5 text-gray-500 border border-white/5 uppercase">CLASS {item.class}</span>
                                                    <span className="text-[7px] sm:text-[9px] text-gray-700 font-black">•</span>
                                                    <span className="text-[7px] sm:text-[9px] text-gray-600 font-black uppercase tracking-tighter">{new Date(item.date).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-800 group-hover:text-primary transition-all group-hover:translate-x-1 flex-shrink-0" />
                                        </div>
                                    </GlassCard>
                                </motion.div>
                            ))
                        )}
                        {history.length > 7 && (
                            <Link href="/history" className="w-full">
                                <button className="w-full py-3 sm:py-4 text-[8px] sm:text-[10px] font-black text-gray-600 hover:text-white uppercase tracking-[0.2em] sm:tracking-[0.3em] bg-white/[0.02] border border-white/[0.05] rounded-lg sm:rounded-xl transition-all">
                                    Load More Chronological Data
                                </button>
                            </Link>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
