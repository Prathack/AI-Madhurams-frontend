"use client";

import { cn } from "@/lib/utils";
import { Question } from "@/store/testStore";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X } from "lucide-react";

interface QuestionCardProps {
    question: Question;
    questionIndex: number;
    totalQuestions: number;
    selectedOption: number | null;
    onOptionSelect: (index: number) => void;
    showResult?: boolean;
}

export function QuestionCard({
    question,
    questionIndex,
    totalQuestions,
    selectedOption,
    onOptionSelect,
    showResult = false,
}: QuestionCardProps) {
    return (
        <div className="w-full max-w-3xl mx-auto px-2 sm:px-4">
            {/* Header */}
            <div className="flex justify-between items-center gap-2 sm:gap-4 mb-6 sm:mb-8 flex-wrap">
                <span className="text-xs sm:text-sm font-light text-gray-400">
                    Question {questionIndex + 1} / {totalQuestions}
                </span>
                <span className="bg-primary/10 text-primary px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider">
                    {question.topic || "General"}
                </span>
            </div>

            {/* Question Text */}
            <motion.div
                key={question.uid}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="mb-6 sm:mb-8"
            >
                <h2 className="text-lg sm:text-xl md:text-2xl font-medium leading-relaxed">
                    {question.question}
                </h2>
            </motion.div>

            {/* Options */}
            <div className="space-y-2 sm:space-y-3">
                <AnimatePresence mode="wait">
                    {question.options.map((option, idx) => {
                        const isSelected = selectedOption === idx;
                        const isCorrect = showResult && idx === question.answer;
                        const isWrong = showResult && isSelected && idx !== question.answer;

                        let stateClass = "border-white/10 hover:bg-white/5";
                        if (showResult) {
                            if (isCorrect) stateClass = "bg-green-500/20 border-green-500 text-green-200";
                            else if (isWrong) stateClass = "bg-red-500/20 border-red-500 text-red-200";
                            else stateClass = "opacity-50 border-transparent";
                        } else if (isSelected) {
                            stateClass = "bg-primary/20 border-primary text-primary shadow-[0_0_15px_rgba(139,92,246,0.3)]";
                        }

                        return (
                            <motion.button
                                key={idx}
                                onClick={() => !showResult && onOptionSelect(idx)}
                                className={cn(
                                    "w-full text-left p-3 sm:p-5 rounded-lg sm:rounded-xl border transition-all duration-200 relative overflow-hidden group",
                                    stateClass
                                )}
                                whileTap={!showResult ? { scale: 0.98 } : {}}
                            >
                                <div className="flex items-center gap-3 sm:gap-4 relative z-10">
                                    <div className={cn(
                                        "w-6 h-6 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center text-xs sm:text-sm font-bold transition-colors flex-shrink-0",
                                        isSelected || isCorrect ? "border-current bg-current text-background" : "border-white/20 text-gray-400 group-hover:border-white/40"
                                    )}>
                                        {String.fromCharCode(65 + idx)}
                                    </div>
                                    <span className="flex-1 text-sm sm:text-base md:text-lg">{option}</span>

                                    {showResult && isCorrect && <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 flex-shrink-0" />}
                                    {showResult && isWrong && <X className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 flex-shrink-0" />}
                                </div>
                            </motion.button>
                        );
                    })}
                </AnimatePresence>
            </div>
        </div>
    );
}
