"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { getHistory } from "@/lib/api";

export default function Analytics() {
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        overallAccuracy: 0,
        strongestSubject: "N/A",
        weakestSubject: "N/A",
        subjectPerformance: [] as { subject: string; score: number; color: string }[],
        recentTest: null as any
    });

    useEffect(() => {
        async function fetchData() {
            try {
                const data = await getHistory();
                setHistory(data);
                processData(data);
            } catch (error) {
                console.error("Failed to fetch history", error);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    const processData = (data: any[]) => {
        if (!data || data.length === 0) return;

        // Overall Accuracy
        const totalAccuracy = data.reduce((acc, curr) => acc + (curr.accuracy || 0), 0);
        const overallAccuracy = Math.round(totalAccuracy / data.length);

        // Subject Performance
        const subjectStats: Record<string, { total: number; count: number }> = {};
        data.forEach(item => {
            if (!subjectStats[item.subject]) subjectStats[item.subject] = { total: 0, count: 0 };
            subjectStats[item.subject].total += (item.accuracy || 0);
            subjectStats[item.subject].count += 1;
        });

        const subjectPerformance = Object.entries(subjectStats).map(([subject, stat]) => ({
            subject,
            score: Math.round(stat.total / stat.count),
            color: getSubjectColor(subject)
        })).sort((a, b) => b.score - a.score);

        // Strongest & Weakest
        const strongestSubject = subjectPerformance.length > 0 ? subjectPerformance[0].subject : "N/A";
        // Weakest is the last one
        const weakestSubject = subjectPerformance.length > 0 ? subjectPerformance[subjectPerformance.length - 1].subject : "N/A";

        // Recent Test (Last one by date)
        const sortedHistory = [...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const recentTest = sortedHistory[0];

        setStats({
            overallAccuracy,
            strongestSubject,
            weakestSubject,
            subjectPerformance,
            recentTest
        });
    };

    const getSubjectColor = (subject: string) => {
        switch (subject.toLowerCase()) {
            case 'maths': return 'bg-blue-500';
            case 'physics': return 'bg-purple-500';
            case 'chemistry': return 'bg-yellow-500';
            case 'biology': return 'bg-green-500';
            default: return 'bg-gray-500';
        }
    };

    if (loading) return <div className="flex justify-center items-center h-full text-primary"><BarChart3 className="animate-spin w-6 h-6 sm:w-8 sm:h-8" /></div>;

    return (
        <div className="space-y-6 sm:space-y-8 pb-12 sm:pb-16 lg:pb-20">
            <header>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-3">Performance Analytics</h1>
                <p className="text-xs sm:text-sm md:text-base text-gray-400">Deep dive into your learning progress and AI predictions.</p>
            </header>

            {/* Main Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <GlassCard glow className="bg-primary/10 border-primary/20 p-4 sm:p-6">
                    <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                        <div className="p-2 rounded-lg bg-primary/20 text-primary flex-shrink-0">
                            <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                        <div>
                            <p className="text-xs sm:text-sm text-gray-400">Overall Accuracy</p>
                            <p className="text-xl sm:text-2xl font-bold">{stats.overallAccuracy}%</p>
                        </div>
                    </div>
                    <div className="w-full bg-black/20 h-2 rounded-full overflow-hidden">
                        <div className="bg-primary h-full transition-all duration-1000" style={{ width: `${stats.overallAccuracy}%` }} />
                    </div>
                </GlassCard>

                <GlassCard className="bg-green-500/5 border-green-500/10 p-4 sm:p-6">
                    <div className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-3">
                        <div className="p-2 rounded-lg bg-green-500/20 text-green-500 flex-shrink-0">
                            <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                        <div>
                            <p className="text-xs sm:text-sm text-gray-400">Strongest Subject</p>
                            <p className="text-xl sm:text-2xl font-bold">{stats.strongestSubject}</p>
                        </div>
                    </div>
                    <p className="text-xs sm:text-sm text-green-400">Keep up the good work!</p>
                </GlassCard>

                <GlassCard className="bg-red-500/5 border-red-500/10">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-2 rounded-lg bg-red-500/20 text-red-500">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Needs Focus</p>
                            <p className="text-2xl font-bold">{stats.weakestSubject}</p>
                        </div>
                    </div>
                    <p className="text-sm text-red-400">Time to revise basics.</p>
                </GlassCard>
            </div>

            {/* Recent Test Analysis (Requested by User) */}
            {stats.recentTest && (
                <section>
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <div className="w-2 h-6 bg-primary rounded-full" /> Last Test Performance
                    </h2>
                    <GlassCard className="p-6">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                            <div>
                                <h3 className="text-lg font-bold">Class {stats.recentTest.class} {stats.recentTest.subject}</h3>
                                <p className="text-sm text-gray-400">{new Date(stats.recentTest.date).toLocaleDateString()} at {new Date(stats.recentTest.date).toLocaleTimeString()}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-3xl font-bold text-primary">{stats.recentTest.accuracy ? stats.recentTest.accuracy.toFixed(0) : 0}%</p>
                                <p className="text-xs text-gray-400 uppercase">Score</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-center">
                            <div className="p-3 rounded-xl bg-white/5">
                                <p className="text-2xl font-bold">{stats.recentTest.question_uids?.length || 0}</p>
                                <p className="text-xs text-gray-400">Questions</p>
                            </div>
                            <div className="p-3 rounded-xl bg-red-500/10 text-red-400">
                                <p className="text-2xl font-bold">
                                    {Math.round((stats.recentTest.question_uids?.length || 0) * (1 - (stats.recentTest.accuracy || 0) / 100))}
                                </p>
                                <p className="text-xs">Wrong Answers</p>
                            </div>
                            <div className="p-3 rounded-xl bg-green-500/10 text-green-400">
                                <p className="text-2xl font-bold">
                                    {Math.round((stats.recentTest.question_uids?.length || 0) * ((stats.recentTest.accuracy || 0) / 100))}
                                </p>
                                <p className="text-xs">Correct Answers</p>
                            </div>
                            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
                                <p className="text-2xl font-bold">{stats.recentTest.weak?.length || 0}</p>
                                <p className="text-xs">Weak Topics</p>
                            </div>
                        </div>
                    </GlassCard>
                </section>
            )}

            {/* Subject Performance Chart */}
            <section>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-primary" /> Subject Proficiency
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <GlassCard className="space-y-6">
                        {stats.subjectPerformance.length > 0 ? stats.subjectPerformance.map((item, idx) => (
                            <div key={item.subject}>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="font-medium text-gray-300">{item.subject}</span>
                                    <span className="font-bold text-white">{item.score}%</span>
                                </div>
                                <div className="h-4 bg-black/40 rounded-full overflow-hidden relative">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${item.score}%` }}
                                        transition={{ duration: 1, delay: idx * 0.1 }}
                                        className={`h-full rounded-full ${item.color} shadow-[0_0_10px_rgba(255,255,255,0.2)]`}
                                    />
                                </div>
                            </div>
                        )) : <p className="text-gray-500 text-center py-10">No data available yet.</p>}
                    </GlassCard>

                    {/* AI Recommendations */}
                    <GlassCard>
                        <h3 className="text-lg font-bold mb-4">AI Recommendations</h3>
                        <ul className="space-y-4">
                            {stats.recentTest && stats.recentTest.weak?.slice(0, 3).map((topic: string, i: number) => (
                                <li key={i} className="flex gap-4 items-start p-3 hover:bg-white/5 rounded-xl transition-colors">
                                    <div className="w-2 h-2 rounded-full bg-red-500 mt-2" />
                                    <div>
                                        <p className="font-bold text-sm">Review {topic}</p>
                                        <p className="text-xs text-gray-400 mt-1">You struggled with this topic in your last {stats.recentTest.subject} test.</p>
                                    </div>
                                </li>
                            ))}
                            {!stats.recentTest && <li className="text-gray-500">Complete a test to get recommendations.</li>}
                        </ul>
                    </GlassCard>
                </div>
            </section>
        </div>
    );
}
