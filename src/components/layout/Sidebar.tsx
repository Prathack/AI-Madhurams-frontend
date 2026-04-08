"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Brain, FileText, LayoutDashboard, MessageSquare, Settings, Camera, Clock, Sparkles, Video, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Sparkles, label: "AI Friend", href: "/ai-friend" },
    { icon: Video, label: "Lectures", href: "/lectures" },
    { icon: FileText, label: "Take Test", href: "/test/setup" },
    { icon: Camera, label: "Photo Doubt", href: "/photo-doubt" },
    { icon: MessageSquare, label: "AI Chat", href: "/chat" },
    { icon: Brain, label: "Analytics", href: "/analytics" },
    { icon: Clock, label: "History", href: "/history" },
];

export function Sidebar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Close sidebar on route change
    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    const sidebarContent = (
        <>
            <div className="p-4 sm:p-6 lg:p-8 flex items-center gap-3 border-b border-white/5">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-primary flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.3)] flex-shrink-0">
                    <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <span className="text-lg sm:text-xl font-black tracking-tighter text-white hidden sm:inline">MadhuRams</span>
            </div>

            <nav className="flex-1 px-2 sm:px-4 py-3 sm:py-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href}>
                            <div className={cn(
                                "flex items-center gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl transition-all group relative overflow-hidden text-sm sm:text-base",
                                isActive ? "bg-primary text-white" : "text-gray-400 hover:text-white hover:bg-white/5"
                            )}>
                                {isActive && (
                                    <motion.div
                                        layoutId="sidebar-accent"
                                        className="absolute inset-0 bg-primary/20 pointer-events-none"
                                    />
                                )}
                                <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive ? "text-white" : "group-hover:text-primary transition-colors")} />
                                <span className="font-medium relative z-10">{item.label}</span>
                            </div>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-2 sm:p-4 space-y-1 border-t border-white/5">
                <Link href="/settings">
                    <div className="flex items-center gap-3 px-3 sm:px-4 py-2 sm:py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg sm:rounded-xl transition-all group text-sm sm:text-base">
                        <Settings className="w-5 h-5 group-hover:rotate-45 transition-transform flex-shrink-0" />
                        <span className="font-medium">Settings</span>
                    </div>
                </Link>
            </div>
        </>
    );

    return (
        <>
            {/* Mobile Menu Button - Hidden on md and up */}
            {isMounted && (
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed top-4 left-4 z-[51] md:hidden p-2 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 transition-colors border border-primary/30"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label="Toggle menu"
                >
                    {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </motion.button>
            )}

            {/* Background Overlay - Mobile only */}
            <AnimatePresence>
                {isOpen && isMounted && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 z-[40] md:hidden"
                        onClick={() => setIsOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar - Always visible on desktop, slide-in on mobile */}
            {/* Desktop sidebar - always visible */}
            <div className="hidden md:flex md:sticky md:top-0 md:h-screen md:w-64 bg-black/40 border-r border-white/5 backdrop-blur-xl flex-col z-50">
                {sidebarContent}
            </div>

            {/* Mobile sidebar - slides in/out */}
            <motion.aside
                animate={{ x: isOpen ? 0 : "-100%" }}
                transition={{ duration: 0.3, type: "tween" }}
                className="fixed md:hidden left-0 top-0 h-screen w-64 bg-black/40 border-r border-white/5 backdrop-blur-xl flex flex-col z-[41]"
            >
                {sidebarContent}
            </motion.aside>
        </>
    );
}
