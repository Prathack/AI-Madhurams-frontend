import { create } from "zustand";
import { generateTest, submitTest } from "@/lib/api";

export interface Question {
    uid: string;
    question: string;
    options: string[];
    answer: number;
    explanation?: string;
    topic?: string;
}

export interface Attempt {
    date: string;
    subject: string;
    score: number;
    total: number;
}

interface TestState {
    selectedClass: string;
    selectedSubject: string;
    selectedChapter: string; // chapter id or "all"
    selectedChapterName: string;
    selectedTopics: string[]; // topic ids or ["all"]
    isGenerating: boolean;
    questions: Question[];
    currentQuestionIndex: number;
    userAnswers: (number | null)[];

    // Actions
    setClass: (cls: string) => void;
    setSubject: (sub: string) => void;
    setChapter: (chapterId: string, chapterName: string) => void;
    setTopics: (topics: string[]) => void;
    setGenerating: (isGenerating: boolean) => void;
    setQuestions: (questions: Question[]) => void;
    setAnswer: (index: number, answer: number) => void;
    nextQuestion: () => void;
    prevQuestion: () => void;
    resetTest: () => void;
}

export const useTestStore = create<TestState>((set, get) => ({
    selectedClass: "10",
    selectedSubject: "Maths",
    selectedChapter: "all",
    selectedChapterName: "",
    selectedTopics: ["all"],
    isGenerating: false,
    questions: [],
    currentQuestionIndex: 0,
    userAnswers: [],

    setClass: (cls) => set({ selectedClass: cls }),
    setSubject: (sub) => set({ selectedSubject: sub }),
    setChapter: (chapterId, chapterName) => set({ selectedChapter: chapterId, selectedChapterName: chapterName }),
    setTopics: (topics) => set({ selectedTopics: topics }),

    setGenerating: async (isGenerating) => {
        set({ isGenerating });
        if (isGenerating) {
            try {
                const { selectedClass, selectedSubject, selectedChapter, selectedChapterName, selectedTopics } = get();
                const chapter = selectedChapter === "all" ? undefined : selectedChapterName;
                const topics = selectedTopics.includes("all") ? undefined : selectedTopics;
                const data = await generateTest(selectedClass, selectedSubject, chapter, topics);
                set({
                    questions: data.questions,
                    currentQuestionIndex: 0,
                    userAnswers: new Array(data.questions.length).fill(null),
                    isGenerating: false
                });
            } catch (error) {
                console.error("Failed to generate test:", error);
                set({ isGenerating: false });
            }
        }
    },

    setQuestions: (questions) => set({
        questions,
        currentQuestionIndex: 0,
        userAnswers: new Array(questions.length).fill(null)
    }),

    setAnswer: (index, answer) => set((state) => {
        const newAnswers = [...state.userAnswers];
        newAnswers[index] = answer;
        return { userAnswers: newAnswers };
    }),

    nextQuestion: () => set((state) => ({
        currentQuestionIndex: Math.min(state.currentQuestionIndex + 1, state.questions.length - 1)
    })),

    prevQuestion: () => set((state) => ({
        currentQuestionIndex: Math.max(state.currentQuestionIndex - 1, 0)
    })),

    resetTest: () => set({
        questions: [],
        currentQuestionIndex: 0,
        userAnswers: [],
        isGenerating: false,
        selectedChapter: "all",
        selectedChapterName: "",
        selectedTopics: ["all"],
    })
}));
