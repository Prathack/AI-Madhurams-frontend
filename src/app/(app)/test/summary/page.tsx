"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { QuestionCard } from "@/components/test/QuestionCard";
import { useTestStore } from "@/store/testStore";
import { motion } from "framer-motion";
import { ArrowRight, BarChart2, Brain, CheckCircle, XCircle, RotateCcw, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { submitTest } from "@/lib/api";

export default function TestSummary() {
    const router = useRouter();
    const { questions, userAnswers, resetTest, selectedClass, selectedSubject } = useTestStore();
    const [score, setScore] = useState(0);
    const [accuracy, setAccuracy] = useState(0);
    const [weakTopics, setWeakTopics] = useState<string[]>([]);
    const [aiSummary, setAiSummary] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const submittedRef = useRef(false);

    useEffect(() => {
        if (questions.length === 0) {
            router.push("/dashboard");
            return;
        }

        if (submittedRef.current) return;
        submittedRef.current = true;

        let correct = 0;
        const topicStats: Record<string, { total: number; correct: number; wrong: number }> = {};

        questions.forEach((q, idx) => {
            const isCorrect = userAnswers[idx] === q.answer;
            if (isCorrect) correct++;

            const topic = q.topic || "Unknown";
            if (!topicStats[topic]) topicStats[topic] = { total: 0, correct: 0, wrong: 0 };
            topicStats[topic].total++;
            if (isCorrect) topicStats[topic].correct++;
            else topicStats[topic].wrong++;
        });

        const calculatedAccuracy = Math.round((correct / questions.length) * 100);
        setScore(correct);
        setAccuracy(calculatedAccuracy);

        // Identify weak topics (< 50% accuracy)
        const weak = Object.entries(topicStats)
            .filter(([_, stats]) => (stats.correct / stats.total) < 0.5)
            .map(([topic]) => topic);
        const avg = Object.entries(topicStats)
            .filter(([_, stats]) => (stats.correct / stats.total) >= 0.5 && (stats.correct / stats.total) < 0.8)
            .map(([topic]) => topic);
        const strong = Object.entries(topicStats)
            .filter(([_, stats]) => (stats.correct / stats.total) >= 0.8)
            .map(([topic]) => topic);

        setWeakTopics(weak);

        // Submit to backend
        const performSubmission = async () => {
            setIsSubmitting(true);
            try {
                const submissionData = {
                    questions: questions,
                    answers: userAnswers,
                    cls: selectedClass,
                    subject: selectedSubject,
                    accuracy: calculatedAccuracy,
                    weak_topics: weak,
                    avg_topics: avg,
                    strong_topics: strong,
                    level: "Intermediate" // Hardcoded for now or derived from history
                };

                const response = await submitTest(submissionData);
                setAiSummary(response.summary);
            } catch (error) {
                console.error("Failed to submit test:", error);
                setAiSummary("Failed to generate AI report. Please check your connection.");
            } finally {
                setIsSubmitting(false);
            }
        };

        performSubmission();

    }, [questions, userAnswers, router, selectedClass, selectedSubject]);

    return (
        <div className="w-full max-w-4xl mx-auto pb-12 sm:pb-16 lg:pb-20">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center mb-8 sm:mb-10 lg:mb-12 px-2 sm:px-4"
            >
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Test Complete!</h1>
                <div className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary via-white to-secondary inline-block mb-3 sm:mb-4">
                    {accuracy}%
                </div>
                <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-400">
                    You answered <span className="text-white font-bold">{score}</span> out of <span className="text-white font-bold">{questions.length}</span> correctly.
                </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-10 lg:mb-12 px-2 sm:px-4">
                {/* Analytics Card */}
                <GlassCard glow className="bg-primary/5 border-primary/20 p-5 sm:p-6">
                    <h3 className="text-lg sm:text-xl font-bold mb-4 flex items-center gap-2">
                        <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" /> AI Insights
                    </h3>
                    {isSubmitting ? (
                        <div className="flex flex-col items-center justify-center py-6 sm:py-8">
                            <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 text-primary animate-spin mb-3 sm:mb-4" />
                            <p className="text-xs sm:text-sm text-gray-400">Analyzing performance...</p>
                        </div>
                    ) : aiSummary ? (
                        <div className="prose prose-invert prose-sm max-w-none text-gray-300 text-xs sm:text-sm">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {aiSummary}
                            </ReactMarkdown>
                        </div>
                    ) : (
                        <div className="space-y-3 sm:space-y-4">
                            <p className="text-xs sm:text-sm text-gray-300">Your weak areas detected:</p>
                            <div className="flex flex-wrap gap-2">
                                {weakTopics.length > 0 ? weakTopics.map(t => (
                                    <span key={t} className="px-2 sm:px-3 py-1 rounded-full bg-red-500/20 text-red-200 text-xs sm:text-sm border border-red-500/30">
                                        {t}
                                    </span>
                                )) : (
                                    <span className="text-green-400 font-bold text-sm">None! Great job!</span>
                                )}
                            </div>
                            <p className="text-xs sm:text-sm text-gray-400 mt-3 sm:mt-4">Take another test to improve further.</p>
                        </div>
                    )}
                </GlassCard>

                {/* Action Card */}
                <GlassCard className="flex flex-col justify-center gap-3 sm:gap-4 p-5 sm:p-6">
                    <button
                        onClick={() => { resetTest(); router.push("/test/setup"); }}
                        className="w-full py-3 sm:py-4 rounded-lg sm:rounded-xl bg-white text-black font-bold text-sm sm:text-base flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                    >
                        <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" /> Take Another Test
                    </button>
                    <Link href="/analytics" className="w-full">
                        <button className="w-full py-3 sm:py-4 rounded-lg sm:rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors">
                            <BarChart2 className="w-4 h-4 sm:w-5 sm:h-5" /> View Analytics
                        </button>
                    </Link>
                </GlassCard>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold mb-6 px-2 sm:px-4">Detailed Review</h2>
            <div className="space-y-6 sm:space-y-8 px-2 sm:px-4">
                {questions.map((q, idx) => (
                    <div key={q.uid || idx} className="relative">
                        <div className="absolute -left-8 sm:-left-12 top-0 text-gray-500 font-mono text-xs sm:text-sm">
                            Q{idx + 1}
                        </div>
                        <QuestionCard
                            question={q}
                            questionIndex={idx}
                            totalQuestions={questions.length}
                            selectedOption={userAnswers[idx]}
                            onOptionSelect={() => { }}
                            showResult={true}
                        />

                        {/* Explanation */}
                        {q.explanation && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                className="mt-3 sm:mt-4 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-200 text-xs sm:text-sm ml-0 md:ml-4"
                            >
                                <span className="font-bold block mb-2 flex items-center gap-2">
                                    <Brain className="w-4 h-4 text-primary flex-shrink-0" /> AI Explanation
                                </span>
                                <div className="prose prose-invert prose-sm max-w-none text-xs sm:text-sm">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {q.explanation}
                                    </ReactMarkdown>
                                </div>
                            </motion.div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
