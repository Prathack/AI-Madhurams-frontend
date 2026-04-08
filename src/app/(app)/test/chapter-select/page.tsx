"use client";

import { motion } from "framer-motion";
import { useTestStore } from "@/store/testStore";
import { useRouter } from "next/navigation";
import { getSubjectCurriculum } from "@/lib/curriculumData";
import { ArrowLeft, ArrowRight, BookOpen, Layers, Zap } from "lucide-react";

export default function ChapterSelection() {
    const router = useRouter();
    const { 
        selectedClass, 
        selectedSubject, 
        setChapter, 
        setTopics, 
        setGenerating 
    } = useTestStore();

    const curriculumData = getSubjectCurriculum(selectedClass, selectedSubject);
    const chapters = curriculumData?.chapters || [];

    const handleAllChapters = () => {
        setChapter("all", "All Chapters");
        setTopics(["all"]);
        setGenerating(true);
        router.push("/test/runner");
    };

    const handleChapterSelect = (chapterId: string, chapterName: string) => {
        setChapter(chapterId, chapterName);
        router.push("/test/topic-select");
    };

    const handleChapterQuickStart = (chapterId: string, chapterName: string) => {
        setChapter(chapterId, chapterName);
        setTopics(["all"]);
        setGenerating(true);
        router.push("/test/runner");
    };

    return (
        <div className="w-full max-w-4xl mx-auto py-8 px-4">
            {/* Breadcrumb / Back button */}
            <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => router.back()}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span>Back to Subjects</span>
            </motion.button>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-10"
            >
                <div className="flex flex-wrap items-center gap-3 text-sm mb-4">
                    <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-primary font-bold">Class {selectedClass}</span>
                    <span className="text-gray-600">/</span>
                    <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-secondary font-bold">{selectedSubject}</span>
                </div>
                <h1 className="text-3xl md:text-5xl font-black mb-4 tracking-tight">Select Chapter</h1>
                <p className="text-gray-400">Choose a specific chapter to focus on, or test yourself on everything.</p>
            </motion.div>

            <div className="grid grid-cols-1 gap-6">
                {/* Special "All Chapters" Card */}
                <motion.button
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.01, translateY: -4 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={handleAllChapters}
                    className="relative p-8 rounded-[2.5rem] bg-gradient-to-br from-primary/20 via-primary/5 to-transparent border border-primary/30 text-left overflow-hidden group mb-4"
                >
                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Layers className="w-32 h-32 rotate-12" />
                    </div>
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-4 border border-primary/20">
                                <Zap className="w-3 h-3" />
                                Comprehensive Test
                            </div>
                            <h2 className="text-3xl font-black mb-2">Complete {selectedSubject}</h2>
                            <p className="text-gray-400 max-w-md">The AI will generate questions mixed from all chapters in the {selectedSubject} curriculum.</p>
                        </div>
                        <div className="px-8 py-4 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/30 flex items-center gap-3 self-start md:self-center">
                            Start All Chapters
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </div>
                    </div>
                </motion.button>

                {/* Individual Chapter Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {chapters.map((chapter, idx) => (
                        <motion.div
                            key={chapter.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="group relative flex flex-col rounded-3xl border border-white/5 bg-white/5 hover:bg-white/[0.08] transition-all hover:border-white/10 overflow-hidden"
                        >
                            <button
                                onClick={() => handleChapterSelect(chapter.id, chapter.name)}
                                className="flex-1 p-6 text-left"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="w-12 h-12 rounded-2xl bg-black/40 flex items-center justify-center text-gray-400 group-hover:text-white transition-colors border border-white/5">
                                        <BookOpen className="w-6 h-6" />
                                    </div>
                                    <span className="text-4xl font-black opacity-10 group-hover:opacity-20 transition-opacity">0{chapter.number}</span>
                                </div>
                                <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{chapter.name}</h3>
                                <div className="text-sm text-gray-500">{chapter.topics.length} Key Topics to Cover</div>
                            </button>
                            
                            <div className="p-4 bg-black/20 mt-auto flex items-center gap-2">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleChapterQuickStart(chapter.id, chapter.name);
                                    }}
                                    className="flex-1 py-3 px-4 rounded-xl bg-white/5 hover:bg-white hover:text-black text-white text-sm font-bold transition-all flex items-center justify-center gap-2 group/btn"
                                >
                                    Full Chapter
                                    <Zap className="w-3 h-3" />
                                </button>
                                <button
                                    onClick={() => handleChapterSelect(chapter.id, chapter.name)}
                                    className="p-3 rounded-xl bg-white/5 hover:bg-primary/20 text-gray-400 hover:text-primary transition-colors"
                                >
                                    <ArrowRight className="w-5 h-5" />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
