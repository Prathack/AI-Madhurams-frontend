"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useTestStore } from "@/store/testStore";
import { useRouter } from "next/navigation";
import { getSubjectCurriculum } from "@/lib/curriculumData";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Circle, Sparkles, Zap } from "lucide-react";
import { useState, useMemo } from "react";

export default function TopicSelection() {
    const router = useRouter();
    const { 
        selectedClass, 
        selectedSubject, 
        selectedChapter,
        selectedChapterName,
        setTopics, 
        setGenerating 
    } = useTestStore();

    const curriculumData = getSubjectCurriculum(selectedClass, selectedSubject);
    const chapter = curriculumData?.chapters.find(c => c.id === selectedChapter);
    const topics = chapter?.topics || [];

    const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>([]);

    const toggleTopic = (id: string) => {
        setSelectedTopicIds(prev => 
            prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
        );
    };

    const handleAllTopics = () => {
        setTopics(["all"]);
        setGenerating(true);
        router.push("/test/runner");
    };

    const handleGenerate = () => {
        if (selectedTopicIds.length === 0) return;
        
        // Map IDs to Names for the AI prompt
        const topicNames = topics
            .filter(t => selectedTopicIds.includes(t.id))
            .map(t => t.name);
            
        setTopics(topicNames);
        setGenerating(true);
        router.push("/test/runner");
    };

    return (
        <div className="w-full max-w-4xl mx-auto py-8 px-4">
            {/* Navigation Header */}
            <div className="flex items-center justify-between mb-8">
                <motion.button
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span>Back to Chapters</span>
                </motion.button>

                <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-widest">
                    <span>{selectedSubject}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-700" />
                    <span className="text-gray-400">{selectedChapterName}</span>
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-10 text-center md:text-left"
            >
                <h1 className="text-3xl md:text-5xl font-black mb-4 tracking-tight flex flex-col md:flex-row md:items-center gap-4">
                    Refine Your Focus
                    <span className="hidden md:inline-block w-12 h-[2px] bg-secondary/30" />
                </h1>
                <p className="text-gray-400 text-lg">Select specific topics or exercises to generate questions only for them.</p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Topic List */}
                <div className="lg:col-span-12">
                    <div className="grid grid-cols-1 gap-3">
                        {/* Quick Action: All Topics */}
                        <motion.button
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={handleAllTopics}
                            className="p-6 rounded-3xl border border-secondary/30 bg-secondary/5 hover:bg-secondary/10 transition-all text-left flex items-center justify-between group overflow-hidden relative"
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Sparkles className="w-20 h-20 rotate-12" />
                            </div>
                            <div className="relative z-10">
                                <h3 className="text-xl font-bold text-secondary mb-1">Master the Full Chapter</h3>
                                <p className="text-secondary/60 text-sm">Cover all {topics.length} topics from "{selectedChapterName}"</p>
                            </div>
                            <div className="relative z-10 p-4 rounded-2xl bg-secondary text-white shadow-lg shadow-secondary/20">
                                <Zap className="w-6 h-6" />
                            </div>
                        </motion.button>

                        <div className="my-4 h-px bg-white/5" />

                        {/* Individual Topics Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {topics.map((topic, idx) => {
                                const isSelected = selectedTopicIds.includes(topic.id);
                                return (
                                    <motion.button
                                        key={topic.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        onClick={() => toggleTopic(topic.id)}
                                        className={`flex items-center gap-4 p-5 rounded-2xl border transition-all text-left group ${
                                            isSelected 
                                            ? "bg-primary/20 border-primary/50 text-white shadow-lg shadow-primary/10" 
                                            : "bg-white/5 border-white/5 text-gray-400 hover:border-white/10 hover:bg-white/[0.08]"
                                        }`}
                                    >
                                        <div className={`p-2 rounded-xl transition-all ${
                                            isSelected ? "bg-primary text-white" : "bg-black/40 text-gray-600 group-hover:text-gray-400"
                                        }`}>
                                            {isSelected ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                                        </div>
                                        <span className="font-bold flex-1">{topic.name}</span>
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Sticky Action Button for Multi-select */}
                <AnimatePresence>
                    {selectedTopicIds.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 100 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 100 }}
                            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4"
                        >
                            <button
                                onClick={handleGenerate}
                                className="w-full p-5 rounded-3xl bg-white text-black font-black text-lg shadow-2xl flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition-all group"
                            >
                                Generate Test for {selectedTopicIds.length} {selectedTopicIds.length === 1 ? 'Topic' : 'Topics'}
                                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
