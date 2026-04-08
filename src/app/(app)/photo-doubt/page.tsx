"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { solvePhotoDoubt } from "@/lib/api";
import { motion } from "framer-motion";
import { Camera, Image as ImageIcon, Loader2, Upload } from "lucide-react";
import { useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function PhotoDoubt() {
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [solution, setSolution] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImage(file);
            setPreview(URL.createObjectURL(file));
            setSolution(null);
        }
    };

    const handleSolve = async () => {
        if (!image) return;

        setLoading(true);
        try {
            const data = await solvePhotoDoubt(image);
            setSolution(data.answer);
        } catch (error) {
            console.error(error);
            setSolution("Failed to solve doubt. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto pb-12 sm:pb-16 lg:pb-20">
            <header className="mb-6 sm:mb-8">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-3 flex items-center gap-2 sm:gap-3">
                    <Camera className="w-6 h-6 sm:w-8 sm:h-8 text-primary flex-shrink-0" /> Photo Doubt Solver
                </h1>
                <p className="text-xs sm:text-sm md:text-base text-gray-400">Upload a picture of your question (Maths, Physics, Chem, Bio) and get an instant AI solution.</p>
            </header>

            <div className="flex flex-col gap-6 sm:gap-8">
                {/* Upload Section */}
                <div className="space-y-4 sm:space-y-6">
                    <GlassCard className="border-dashed border-2 border-primary/30 min-h-[200px] sm:min-h-[300px] flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors relative overflow-hidden"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/*"
                            onChange={handleFileChange}
                        />

                        {preview ? (
                            <div className="w-full h-full flex items-center justify-center p-3 sm:p-4">
                                <img src={preview} alt="Upload" className="max-h-[250px] sm:max-h-[400px] w-auto object-contain rounded-lg shadow-lg" />
                            </div>
                        ) : (
                            <div className="text-center p-4 sm:p-6">
                                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-primary">
                                    <Upload className="w-6 h-6 sm:w-8 sm:h-8" />
                                </div>
                                <p className="font-bold text-base sm:text-lg">Click to Upload</p>
                                <p className="text-xs sm:text-sm text-gray-400">JPG, PNG supported</p>
                            </div>
                        )}
                    </GlassCard>

                    <button
                        onClick={handleSolve}
                        disabled={!image || loading}
                        className="w-full py-3 sm:py-4 rounded-lg sm:rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-sm sm:text-base lg:text-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
                    >
                        {loading ? <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" /> : <ImageIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
                        {loading ? "Analyzing..." : "Solve Question"}
                    </button>
                </div>

                {/* Solution Section */}
                <div className="relative">
                    {solution && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <GlassCard className="bg-primary/5 border-primary/20 min-h-[100px] p-4 sm:p-6">
                                <h3 className="font-bold text-primary mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                                    <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" style={{ animationDuration: '3s' }} /> AI Solution
                                </h3>
                                <div className="prose prose-invert prose-sm max-w-none">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {solution}
                                    </ReactMarkdown>
                                </div>
                            </GlassCard>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
}
