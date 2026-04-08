"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Zap, Brain } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-background overflow-hidden relative">
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-20 pointer-events-none" />

      {/* Hero Blob */}
      <div className="absolute top-1/4 left-1/4 w-40 h-40 sm:w-64 sm:h-64 lg:w-96 lg:h-96 bg-primary/20 rounded-full blur-[80px] sm:blur-[100px] animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-40 h-40 sm:w-64 sm:h-64 lg:w-96 lg:h-96 bg-secondary/20 rounded-full blur-[80px] sm:blur-[100px] animate-pulse-slow delay-1000" />

      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 flex flex-col items-center justify-center min-h-screen text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full max-w-4xl"
        >
          <span className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/5 border border-white/10 text-xs sm:text-sm text-primary mb-4 sm:mb-6 backdrop-blur-md">
            <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" /> AI-Powered Learning Revolution
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold mb-4 sm:mb-6 tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/40">
            Learn Beyond <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl">
              Gravity.
            </span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-400 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed px-2">
            The world's most advanced AI test platform. Experience personalized assessments, instant doubt solving, and analytics from the future.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-12 sm:mb-16 lg:mb-20 px-2">
            <Link href="/dashboard" className="w-full sm:w-auto">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 rounded-full bg-white text-black font-bold text-sm sm:text-base lg:text-lg flex items-center justify-center gap-2 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_-10px_rgba(255,255,255,0.5)] transition-shadow"
              >
                Start Learning <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* Floating Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full max-w-6xl px-2">
          <GlassCard glow className="bg-white/5 border-white/10" transition={{ delay: 0.2 }}>
            <Zap className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-400 mb-3 sm:mb-4" />
            <h3 className="text-lg sm:text-xl font-bold mb-2">Instant Doubt Solving</h3>
            <p className="text-sm sm:text-base text-gray-400">Snap a photo or type a question. Get step-by-step AI explanations instantly.</p>
          </GlassCard>

          <GlassCard glow className="bg-white/5 border-white/10" transition={{ delay: 0.4 }}>
            <Brain className="w-8 h-8 sm:w-10 sm:h-10 text-primary mb-3 sm:mb-4" />
            <h3 className="text-lg sm:text-xl font-bold mb-2">Adaptive Tests</h3>
            <p className="text-sm sm:text-base text-gray-400">Questions evolve with your mastery. AI detects weak spots and challenges you.</p>
          </GlassCard>

          <GlassCard glow className="bg-white/5 border-white/10" transition={{ delay: 0.6 }}>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-green-400 to-emerald-600 flex items-center justify-center font-bold text-black mb-3 sm:mb-4 text-xs sm:text-sm">A+</div>
            <h3 className="text-lg sm:text-xl font-bold mb-2">Predicted Success</h3>
            <p className="text-sm sm:text-base text-gray-400">Advanced analytics predict your exam scores and suggest improvements.</p>
          </GlassCard>
        </div>
      </div>
    </main>
  );
}
