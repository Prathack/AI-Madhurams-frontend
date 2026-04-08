"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { useTestStore } from "@/store/testStore";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, GraduationCap, Laptop, BookText, Languages, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const classes = ["8", "9", "10", "11", "12"];
const subjects = [
    { name: "Maths", icon: GraduationCap, color: "text-primary" },
    { name: "Physics", icon: Laptop, color: "text-blue-400" },
    { name: "Chemistry", icon: BookOpen, color: "text-yellow-400" },
    { name: "Biology", icon: BookOpen, color: "text-green-400" },
    { name: "English", icon: BookText, color: "text-indigo-400" },
    { name: "Hindi", icon: Languages, color: "text-orange-400" },
];

export default function TestSetup() {
    const router = useRouter();
    const { setClass, setSubject, setChapter, setTopics, setGenerating } = useTestStore();
    const [selectedClass, setSelectedClass] = useState("10");

    const handleQuickStart = (subjectName: string) => {
        setClass(selectedClass);
        setSubject(subjectName);
        setChapter("all", "All Chapters");
        setTopics(["all"]);
        setGenerating(true);
        router.push("/test/runner");
    };

    const handleSubjectSelect = (subjectName: string) => {
        setClass(selectedClass);
        setSubject(subjectName);
        router.push("/test/chapter-select");
    };

    return (
        <div className="w-full max-w-2xl lg:max-w-5xl mx-auto px-4 py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-3xl md:text-4xl font-black mb-2 tracking-tight">Generate Your Test</h1>
                <p className="text-sm md:text-lg text-gray-400">Select class and subject to begin your personalized AI assessment.</p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Class Selection */}
                <div className="lg:col-span-4">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
                        <span className="w-10 h-10 rounded-2xl bg-primary/20 flex items-center justify-center text-primary font-black shadow-lg shadow-primary/10">1</span>
                        Class
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3">
                        {classes.map((cls) => (
                            <motion.button
                                key={cls}
                                whileHover={{ scale: 1.02, translateY: -2 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setSelectedClass(cls)}
                                className={`p-4 rounded-2xl border transition-all text-center relative overflow-hidden group ${selectedClass === cls
                                        ? "bg-primary text-white border-primary shadow-xl shadow-primary/20"
                                        : "bg-white/5 border-white/10 hover:bg-white/10 text-gray-400 hover:border-white/20"
                                    }`}
                            >
                                <div className="text-3xl font-black mb-1">{cls}</div>
                                <div className="text-[10px] uppercase tracking-widest font-bold opacity-60">th Grade</div>
                                {selectedClass === cls && (
                                    <motion.div layoutId="activeClass" className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />
                                )}
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Subject Selection */}
                <div className="lg:col-span-8">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
                        <span className="w-10 h-10 rounded-2xl bg-secondary/20 flex items-center justify-center text-secondary font-black shadow-lg shadow-secondary/10">2</span>
                        Subject & Level
                    </h2>
                    <div className="grid grid-cols-1 gap-4">
                        {subjects.map((sub) => (
                            <div
                                key={sub.name}
                                className="group flex flex-col sm:flex-row items-stretch sm:items-center gap-4 p-2 rounded-3xl border border-white/5 bg-white/5 hover:bg-white/[0.08] transition-all hover:border-white/10"
                            >
                                <button
                                    onClick={() => handleSubjectSelect(sub.name)}
                                    className="flex-1 flex items-center gap-4 p-3 text-left"
                                >
                                    <div className={`p-4 rounded-2xl bg-black/40 ${sub.color} shadow-inner`}>
                                        <sub.icon className="w-6 h-6 sm:w-8 sm:h-8" />
                                    </div>
                                    <div>
                                        <div className="font-black text-lg sm:text-xl group-hover:text-white transition-colors">{sub.name}</div>
                                        <div className="text-xs text-gray-400">Personalized Chapters & Topics</div>
                                    </div>
                                </button>
                                
                                <div className="flex items-center gap-2 pr-4 pl-4 sm:pl-0 pb-4 sm:pb-0">
                                    <button
                                        onClick={() => handleQuickStart(sub.name)}
                                        className="whitespace-nowrap px-6 py-3 rounded-2xl bg-white/10 hover:bg-white text-white hover:text-black font-bold text-sm transition-all flex items-center gap-2 group/btn border border-white/10"
                                    >
                                        All Chapters
                                        <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                    <button 
                                        onClick={() => handleSubjectSelect(sub.name)}
                                        className="p-3 rounded-2xl hover:bg-white/10 transition-colors"
                                    >
                                        <ChevronRight className="w-6 h-6 text-gray-500" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
