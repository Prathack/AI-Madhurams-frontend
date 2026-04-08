"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { motion, AnimatePresence } from "framer-motion";
import {
    Video, Play, Pause, RotateCcw, RotateCw, Volume2,
    Maximize, X, ChevronRight, BookOpen, Clock, Zap
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { BACKEND_ORIGIN, getLectures } from "@/lib/api";
import { cn } from "@/lib/utils";

const SUBJECTS = ["Physics", "Chemistry", "Maths", "Biology"];

export default function LecturesPage() {
    const [lectures, setLectures] = useState<Record<string, { lectures: { title: string, video_url?: string, thumbnail_url?: string, created_at?: string }[], notes: { content: string, created_at?: string }[] }>>({});
    const [selectedSubject, setSelectedSubject] = useState("Physics");
    const [activeTab, setActiveTab] = useState<"lectures" | "notes">("lectures");
    const [activeVideo, setActiveVideo] = useState<string | null>(null);
    const [showControls, setShowControls] = useState(true);
    const [loading, setLoading] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isFullscreen, setIsFullscreen] = useState(false);

    const videoRef = useRef<HTMLVideoElement>(null);
    const playerContainerRef = useRef<HTMLDivElement>(null);
    const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
    }, []);

    useEffect(() => {
        if (!activeVideo) return;

        const resetTimeout = () => {
            setShowControls(true);
            if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
            controlsTimeoutRef.current = setTimeout(() => {
                if (isPlaying) setShowControls(false);
            }, 3000);
        };

        const container = playerContainerRef.current;
        if (container) {
            container.addEventListener('mousemove', resetTimeout);
            container.addEventListener('touchstart', resetTimeout);
            container.addEventListener('mousedown', resetTimeout);
        }

        // Initial timeout
        resetTimeout();

        return () => {
            if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
            if (container) {
                container.removeEventListener('mousemove', resetTimeout);
                container.removeEventListener('touchstart', resetTimeout);
                container.removeEventListener('mousedown', resetTimeout);
            }
        };
    }, [activeVideo, isPlaying]);

    useEffect(() => {
        async function fetchLectures() {
            try {
                const data = await getLectures();
                setLectures(data);
            } catch (error) {
                console.error("Failed to fetch lectures:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchLectures();
    }, []);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            const current = videoRef.current.currentTime;
            const dur = videoRef.current.duration;
            setCurrentTime(current);
            setProgress((current / dur) * 100);
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
        }
    };

    const skip = (seconds: number) => {
        if (videoRef.current) {
            videoRef.current.currentTime += seconds;
        }
    };

    const formatTime = (time: number) => {
        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseFloat(e.target.value);
        if (videoRef.current) {
            const newTime = (value / 100) * duration;
            videoRef.current.currentTime = newTime;
            setProgress(value);
        }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseFloat(e.target.value);
        if (videoRef.current) {
            videoRef.current.volume = value;
            setVolume(value);
        }
    };

    const toggleFullscreen = () => {
        if (!playerContainerRef.current) return;

        if (!document.fullscreenElement) {
            playerContainerRef.current.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable full-screen mode: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-[80vh] gap-4">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <p className="text-primary font-bold animate-pulse tracking-widest uppercase text-xs">Loading Resources...</p>
        </div>
    );

    const subjectData = lectures[selectedSubject] || { lectures: [], notes: [] };
    const currentItems = activeTab === "lectures" ? subjectData.lectures : subjectData.notes;

    return (
        <div className="pb-20 space-y-8 max-w-7xl mx-auto px-4">
            {/* Header */}
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
            >
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
                <h1 className="text-5xl font-black tracking-tight text-white mb-2">
                    Learning <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">Sanctuary</span>
                </h1>
                <p className="text-gray-400 text-lg">Master your subjects with premium video lectures and study notes.</p>
            </motion.header>

            {/* Subject Selector */}
            <div className="flex flex-wrap gap-4">
                {SUBJECTS.map((sub) => (
                    <button
                        key={sub}
                        onClick={() => {
                            setSelectedSubject(sub);
                            setActiveTab("lectures"); // Reset to lectures on subject change
                        }}
                        className={cn(
                            "px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all border",
                            selectedSubject === sub
                                ? "bg-primary border-primary text-white shadow-[0_0_20px_rgba(139,92,246,0.3)]"
                                : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white"
                        )}
                    >
                        {sub}
                    </button>
                ))}
            </div>

            {/* Sub-Navigation (Tabs) */}
            <div className="flex gap-2 p-1.5 bg-white/[0.03] rounded-2xl border border-white/10 w-fit backdrop-blur-md">
                <button
                    onClick={() => setActiveTab("lectures")}
                    className={cn(
                        "px-6 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center gap-3",
                        activeTab === "lectures"
                            ? "bg-primary text-white shadow-[0_0_20px_rgba(139,92,246,0.2)]"
                            : "text-gray-500 hover:text-gray-300 hover:bg-white/5"
                    )}
                >
                    <div className="flex items-center gap-2">
                        <Video className="w-3.5 h-3.5" />
                        <span>Video Lectures</span>
                    </div>
                    <span className={cn(
                        "px-2 py-0.5 rounded-md text-[9px] font-black",
                        activeTab === "lectures" ? "bg-white/20 text-white" : "bg-white/5 text-gray-500"
                    )}>
                        {subjectData.lectures.length}
                    </span>
                </button>
                <button
                    onClick={() => setActiveTab("notes")}
                    className={cn(
                        "px-6 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center gap-3",
                        activeTab === "notes"
                            ? "bg-secondary text-white shadow-[0_0_20px_rgba(236,72,153,0.2)]"
                            : "text-gray-500 hover:text-gray-300 hover:bg-white/5"
                    )}
                >
                    <div className="flex items-center gap-2">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Study Notes</span>
                    </div>
                    <span className={cn(
                        "px-2 py-0.5 rounded-md text-[9px] font-black",
                        activeTab === "notes" ? "bg-white/20 text-white" : "bg-white/5 text-gray-500"
                    )}>
                        {subjectData.notes.length}
                    </span>
                </button>
            </div>

            {/* Resource Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {currentItems.length > 0 ? (
                    currentItems.map((item, idx) => {
                        // Handle both old string format and new object format
                        const title = typeof item === 'string' ? item : item.title;
                        const videoUrl = typeof item === 'string' ? null : item.video_url;
                        const thumbnailUrl = typeof item === 'string' ? null : item.thumbnail_url;
                        const content = typeof item === 'string' ? null : item.content;
                        
                        return (
                            <motion.div
                                key={typeof item === 'string' ? item : item.title}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.05 }}
                            >
                                <GlassCard
                                    whileHover={{ scale: 1.02, y: -5 }}
                                    className="group cursor-pointer overflow-hidden p-0 bg-white/[0.02] border-white/10"
                                    onClick={() => {
                                        if (activeTab === "lectures") {
                                            setActiveVideo(videoUrl || `${BACKEND_ORIGIN}/lectures/${selectedSubject}/${title}`);
                                        } else {
                                            window.open(content || `${BACKEND_ORIGIN}/notes/${selectedSubject}/${title}`, '_blank');
                                        }
                                    }}
                                >
                                    <div className="aspect-video bg-black/40 flex items-center justify-center relative group">
                                        {activeTab === "lectures" ? (
                                            <div className="absolute inset-0">
                                                <img
                                                    src={thumbnailUrl || `${BACKEND_ORIGIN}/api/admin/thumbnail?filename=${encodeURIComponent(title)}&t=${Date.now()}`}
                                                    alt={title}
                                                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop";
                                                    }}
                                                />
                                            </div>
                                        ) : (
                                            <BookOpen className="w-12 h-12 text-white/20 group-hover:text-secondary transition-colors" />
                                        )}
                                        <div className={cn(
                                            "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center",
                                            activeTab === "lectures" ? "bg-primary/20" : "bg-secondary/20"
                                        )}>
                                            <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center scale-75 group-hover:scale-100 transition-transform">
                                                {activeTab === "lectures" ? (
                                                    <Play className="w-8 h-8 text-white fill-white" />
                                                ) : (
                                                    <ChevronRight className="w-8 h-8 text-white" />
                                                )}
                                            </div>
                                        </div>
                                        <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/60 rounded-md text-[10px] text-white/80 font-bold backdrop-blur-sm border border-white/10 uppercase">
                                            {activeTab === "lectures" ? "Video" : "Note"} {idx + 1}
                                        </div>
                                    </div>
                                    <div className="p-6 space-y-3">
                                        <div className="flex justify-between items-start">
                                            <h3 className="text-white font-black text-lg group-hover:text-primary transition-colors line-clamp-1 uppercase tracking-tight">
                                                {title.replace(/\.[^/.]+$/, "")}
                                            </h3>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-bold uppercase text-nowrap">
                                                <Zap className="w-3 h-3 text-primary" /> Core Resource
                                            </div>
                                            <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-bold uppercase text-nowrap">
                                                <Clock className="w-3 h-3 text-secondary" /> {activeTab === "lectures" ? "Premium Video" : "PDF Guide"}
                                            </div>
                                        </div>
                                    </div>
                                </GlassCard>
                            </motion.div>
                    );
                })
                ) : (
                    <div className="col-span-full py-20">
                        <GlassCard className="text-center space-y-4 py-20 border-dashed border-2 border-white/10 bg-transparent opacity-40">
                            <BookOpen className="w-16 h-16 mx-auto text-gray-700" />
                            <p className="text-gray-500 font-black uppercase tracking-widest text-sm">
                                {activeTab === "lectures" ? "Library" : "Vault"} is currently empty for {selectedSubject}.
                            </p>
                            <p className="text-[10px] text-gray-600 tracking-tighter max-w-xs mx-auto">
                                New data fragments will be uploaded once available in the system repository.
                            </p>
                        </GlassCard>
                    </div>
                )}
            </div>

            {/* Video Player Overlay */}
            <AnimatePresence>
                {activeVideo && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 md:p-8"
                    >
                        <motion.div
                            ref={playerContainerRef}
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="w-full max-w-6xl aspect-video bg-black rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_0_80px_rgba(139,92,246,0.3)] relative group/player"
                        >
                            {/* Video Element */}
                            <video
                                ref={videoRef}
                                src={activeVideo}
                                className="w-full h-full object-contain"
                                onTimeUpdate={handleTimeUpdate}
                                onLoadedMetadata={handleLoadedMetadata}
                                onEnded={() => setIsPlaying(false)}
                                onClick={togglePlay}
                            />

                            {/* Controls Overlay */}
                            <div className={cn(
                                "absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 flex flex-col justify-between p-8 transition-opacity duration-500",
                                showControls ? "opacity-100" : "opacity-0 cursor-none"
                            )}>
                                {/* Top Bar */}
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md">
                                            <Video className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <p className="text-white font-black uppercase tracking-widest text-sm">{selectedSubject}</p>
                                            <p className="text-xs text-gray-400 font-medium tracking-tight">Watching Lecture Segment</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setActiveVideo(null)}
                                        className="p-4 rounded-full bg-white/10 border border-white/10 text-white hover:bg-white/20 transition-all active:scale-90"
                                    >
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                {/* Bottom Controls */}
                                <div className="space-y-6">
                                    {/* Seek Bar */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-[10px] text-white font-black uppercase tracking-widest px-1">
                                            <span>{formatTime(currentTime)}</span>
                                            <span>{formatTime(duration)}</span>
                                        </div>
                                        <div className="relative h-2 group/seek">
                                            <input
                                                type="range"
                                                min="0"
                                                max="100"
                                                step="0.1"
                                                value={progress}
                                                onChange={handleProgressChange}
                                                className="absolute inset-0 w-full h-full appearance-none bg-white/10 rounded-full cursor-pointer z-10 accent-primary"
                                            />
                                            <div
                                                className="absolute inset-y-0 left-0 bg-primary rounded-full"
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Buttons */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-6">
                                            <button onClick={() => skip(-10)} className="text-white/60 hover:text-white transition-colors active:scale-90">
                                                <RotateCcw className="w-8 h-8" />
                                            </button>
                                            <button
                                                onClick={togglePlay}
                                                className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center hover:scale-110 active:scale-90 transition-all shadow-[0_0_30px_rgba(139,92,246,0.6)]"
                                            >
                                                {isPlaying ? <Pause className="w-8 h-8 fill-white" /> : <Play className="w-8 h-8 fill-white ml-1" />}
                                            </button>
                                            <button onClick={() => skip(10)} className="text-white/60 hover:text-white transition-colors active:scale-90">
                                                <RotateCw className="w-8 h-8" />
                                            </button>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-2 group/vol">
                                                <button
                                                    onClick={() => handleVolumeChange({ target: { value: volume === 0 ? "1" : "0" } } as any)}
                                                    className="text-white/60 hover:text-white transition-colors"
                                                >
                                                    <Volume2 className="w-6 h-6" />
                                                </button>
                                                <div className="w-0 group-hover/vol:w-24 overflow-hidden transition-all duration-300 flex items-center">
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="1"
                                                        step="0.01"
                                                        value={volume}
                                                        onChange={handleVolumeChange}
                                                        className="w-20 h-1 appearance-none bg-white/20 rounded-full cursor-pointer accent-white"
                                                    />
                                                </div>
                                            </div>
                                            <button onClick={toggleFullscreen} className="text-white/60 hover:text-white transition-colors active:scale-90">
                                                <Maximize className="w-6 h-6" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
