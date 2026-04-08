"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { QuestionCard } from "@/components/test/QuestionCard";
import { useTestStore, Question } from "@/store/testStore";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, Flag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const MOCK_QUESTIONS: Question[] = [
    {
        uid: "q1",
        question: "What is the primary function of the mitochondria?",
        options: ["Protein synthesis", "Energy production (ATP)", "Photosynthesis", "Cell division"],
        answer: 1,
        topic: "Biology - Cell Structure",
        explanation: "Mitochondria are often referred to as the powerhouse of the cell because they generate most of the cell's supply of adenosine triphosphate (ATP), used as a source of chemical energy."
    },
    {
        uid: "q2",
        question: "If a car accelerates from 0 to 60 m/s in 5 seconds, what is its average acceleration?",
        options: ["10 m/s²", "12 m/s²", "15 m/s²", "300 m/s²"],
        answer: 1,
        topic: "Physics - Kinematics",
        explanation: "Acceleration = Change in Velocity / Time. (60 - 0) / 5 = 12 m/s²."
    },
    {
        uid: "q3",
        question: "Solve for x: 2x + 5 = 15",
        options: ["x = 5", "x = 10", "x = 2", "x = 7.5"],
        answer: 0,
        topic: "Mathematics - Algebra",
        explanation: "2x = 10 -> x = 5"
    }
];

export default function TestRunner() {
    const router = useRouter();
    const {
        questions,
        currentQuestionIndex,
        userAnswers,
        isGenerating,
        setQuestions,
        setGenerating,
        setAnswer,
        nextQuestion,
        prevQuestion
    } = useTestStore();

    const [timeLeft, setTimeLeft] = useState(600); // 10 minutes

    useEffect(() => {
        if (!isGenerating && questions.length === 0) {
            router.push("/test/setup");
        }
    }, [isGenerating, questions, router]);

    useEffect(() => {
        if (questions.length > 0) {
            const timer = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 0) {
                        clearInterval(timer);
                        handleSubmit();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [questions]);

    const handleSubmit = () => {
        router.push("/test/summary");
    };

    if (isGenerating || questions.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] sm:min-h-[60vh] px-4">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                    <Loader2 className="w-12 h-12 sm:w-16 sm:h-16 text-primary mb-4 sm:mb-6" />
                </motion.div>
                <h2 className="text-xl sm:text-2xl font-bold mb-2">Generating AI Test...</h2>
                <p className="text-xs sm:text-sm text-gray-400 text-center">Analyzing your weak topics and creating unique questions.</p>
            </div>
        );
    }

    const currentQuestion = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    const isLastQuestion = currentQuestionIndex === questions.length - 1;

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="w-full pb-24 sm:pb-20 md:pb-16 lg:pb-12">
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2 sm:gap-4 mb-6 sm:mb-8 sticky top-0 bg-background/80 backdrop-blur-md z-20 py-3 sm:py-4 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 border-b border-white/5">
                <button onClick={() => router.push('/dashboard')} className="p-1.5 sm:p-2 hover:bg-white/5 rounded-lg sm:rounded-full flex-shrink-0">
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>

                <div className="flex-1 mx-2 sm:mx-4 lg:mx-8">
                    <div className="h-1.5 sm:h-2 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-primary"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                </div>

                <div className={`font-mono font-bold px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border text-xs sm:text-sm flex-shrink-0 ${timeLeft < 60 ? 'border-red-500 text-red-500 animate-pulse' : 'border-white/10'}`}>
                    {formatTime(timeLeft)}
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-2 sm:px-4">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentQuestion.uid}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        transition={{ duration: 0.3 }}
                    >
                        <QuestionCard
                            question={currentQuestion}
                            questionIndex={currentQuestionIndex}
                            totalQuestions={questions.length}
                            selectedOption={userAnswers[currentQuestionIndex]}
                            onOptionSelect={(idx) => setAnswer(currentQuestionIndex, idx)}
                        />
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Navigation Footer */}
            <div className="fixed bottom-0 left-0 right-0 p-3 sm:p-4 lg:p-6 bg-background/80 backdrop-blur-xl border-t border-white/5 flex items-center justify-between gap-2 sm:gap-4 z-30">
                <button
                    onClick={prevQuestion}
                    disabled={currentQuestionIndex === 0}
                    className="px-3 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 sm:gap-2 text-xs sm:text-base font-medium"
                >
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" /> 
                    <span className="hidden sm:inline">Previous</span>
                </button>

                {isLastQuestion ? (
                    <button
                        onClick={handleSubmit}
                        className="px-4 sm:px-8 py-2 sm:py-3 rounded-lg sm:rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90 font-bold text-xs sm:text-base shadow-lg shadow-primary/25 flex items-center gap-1 sm:gap-2"
                    >
                        <span className="hidden sm:inline">Submit Test</span>
                        <span className="sm:hidden">Submit</span>
                        <Flag className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                ) : (
                    <button
                        onClick={nextQuestion}
                        className="px-4 sm:px-8 py-2 sm:py-3 rounded-lg sm:rounded-xl bg-white text-black hover:bg-gray-200 font-bold text-xs sm:text-base flex items-center gap-1 sm:gap-2"
                    >
                        <span className="hidden sm:inline">Next Question</span>
                        <span className="sm:hidden">Next</span>
                        <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                )}
            </div>
        </div>
    );
}
