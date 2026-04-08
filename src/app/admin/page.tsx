"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Activity,
    Upload,
    Settings,
    LogOut,
    Terminal as TerminalIcon,
    Zap,
    ChevronRight,
    Video,
    BookOpen,
    X,
    ShieldCheck,
    RefreshCcw,
    AlertCircle,
    CheckCircle2,
    Database,
    Cpu,
    Atom,
    FlaskConical,
    Hexagon,
    Dna
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BACKEND_ORIGIN } from "@/lib/api";
import "./admin.css";

// --- Types ---
type ResourceType = "lecture" | "note";

interface LogEntry {
    id: string;
    timestamp: string;
    message: string;
    type: "system" | "user" | "success" | "error";
}

interface AdminAnalytics {
    subjectPopularity: Record<string, number>;
    recentActivity: Record<string, number>;
    stats: {
        totalTests: number;
        totalSessions: number;
        avgAccuracy: number;
        uptime: string;
    };
}

interface AppStats {
    totalStudents: number;
    totalTests: number;
    activeSessions: number;
    storageUsed: string;
    systemUptime: string;
    popularSubject: string;
    avgAccuracy: number;
}

const SUBJECTS = ["Physics", "Chemistry", "Maths", "Biology"];

const HudCorner = ({ className }: { className: string }) => (
    <div className={cn("hud-corner", className)} />
);

export default function AdminDashboard() {
    const API_BASE = `${BACKEND_ORIGIN}/api`;
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [adminKey, setAdminKey] = useState("");
    const [loginError, setLoginError] = useState<string | null>(null);
    const [activeView, setActiveView] = useState<"overview" | "management" | "analytics" | "terminal">("overview");
    const [lectures, setLectures] = useState<Record<string, { lectures: string[], notes: string[] }>>({});
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [selectedSubject, setSelectedSubject] = useState(SUBJECTS[0]);
    const [resourceType, setResourceType] = useState<ResourceType>("lecture");
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [editingResource, setEditingResource] = useState<{ sub: string, name: string, type: ResourceType } | null>(null);
    const [newName, setNewName] = useState("");
    const [stats, setStats] = useState<AppStats>({
        totalStudents: 0,
        totalTests: 0,
        activeSessions: 0,
        storageUsed: "4.2 GB",
        systemUptime: "99.99%",
        popularSubject: "Physics",
        avgAccuracy: 0
    });
    const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const thumbInputRef = useRef<HTMLInputElement>(null);
    const terminalRef = useRef<HTMLDivElement>(null);
    const [uploadingThumb, setUploadingThumb] = useState<string | null>(null);
    const [thumbCache, setThumbCache] = useState<Record<string, number>>({});
    const [selectedFileForThumb, setSelectedFileForThumb] = useState<{ sub: string, file: string } | null>(null);

    useEffect(() => {
        const key = localStorage.getItem("admin_key");
        if (key) {
            setAdminKey(key);
            setIsLoggedIn(true);
        }
        fetchData();
        fetchSecondaryData();
    }, []);

    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [logs]);

    const fetchData = async () => {
        try {
            const res = await fetch(`${API_BASE}/lectures`);
            const data = await res.json();
            setLectures(data);
            addLog("Registry data synchronized with core", "success");
        } catch (err) {
            addLog("Failed to sync with registry", "error");
        }
    };

    const fetchSecondaryData = async () => {
        try {
            const currentKey = adminKey || localStorage.getItem("admin_key");

            const [historyRes, sessionsRes, analyticsRes] = await Promise.all([
                fetch(`${API_BASE}/history`),
                fetch(`${API_BASE}/sessions`),
                currentKey
                    ? fetch(`${API_BASE}/admin/analytics?admin_key=${currentKey}`)
                    : Promise.resolve(null)
            ]);

            const history = await historyRes.json();
            const sessions = await sessionsRes.json();

            let analyticsData: AdminAnalytics | null = null;
            if (analyticsRes && analyticsRes.ok) {
                analyticsData = await analyticsRes.json();
                setAnalytics(analyticsData);
            }

            // Calculate some basic stats
            const subjectCounts = history.reduce((acc: any, h: any) => {
                acc[h.subject] = (acc[h.subject] || 0) + 1;
                return acc;
            }, {});

            const popular = Object.entries(subjectCounts).sort((a: any, b: any) => b[1] - a[1])[0]?.[0] || "Physics";

            setStats(prev => ({
                ...prev,
                totalTests: analyticsData?.stats?.totalTests || history.length,
                activeSessions: analyticsData?.stats?.totalSessions || sessions.length,
                totalStudents: new Set(history.map((h: any) => h.student_id || 'test_user')).size,
                popularSubject: popular,
                avgAccuracy: analyticsData?.stats?.avgAccuracy || 0,
                systemUptime: analyticsData?.stats?.uptime || "99.9%"
            }));

            if (analyticsData) {
                addLog("Analytics stream updated", "system");
            }
        } catch (err) {
            console.error("Failed to fetch secondary data", err);
        }
    };

    const addLog = (message: string, type: LogEntry["type"] = "system") => {
        const newLog: LogEntry = {
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toLocaleTimeString(),
            message,
            type
        };
        setLogs(prev => [...prev.slice(-49), newLog]);
    };

    const handleLogin = async () => {
        try {
            setLoginError(null);
            const res = await fetch(`${API_BASE}/auth/login?admin_key=${adminKey}`, { method: "POST" });
            if (res.ok) {
                localStorage.setItem("admin_key", adminKey);
                setIsLoggedIn(true);
                addLog("Admin authenticated", "success");
                fetchSecondaryData();
            } else {
                setLoginError("Invalid terminal key. Access denied.");
            }
        } catch (err) {
            setLoginError("Failed to reach core mainframe. Network unstable.");
            addLog("Authentication bridge failure", "error");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("admin_key");
        setIsLoggedIn(false);
        addLog("Admin session terminated", "user");
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFile) return;

        setIsUploading(true);
        setUploadProgress(0);
        addLog(`Initiating upload: ${selectedFile.name}`, "user");

        const formData = new FormData();
        formData.append("file", selectedFile);

        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${API_BASE}/admin/upload?sub=${encodeURIComponent(selectedSubject)}&admin_key=${encodeURIComponent(adminKey)}&type=${encodeURIComponent(resourceType)}`);

        xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
                const percent = Math.round((e.loaded / e.total) * 100);
                setUploadProgress(percent);
            }
        };

        xhr.onload = () => {
            if (xhr.status === 200) {
                addLog(`Resource successfully deployed: ${selectedFile.name}`, "success");
                setSelectedFile(null);
                fetchData();
            } else {
                addLog(`Deployment failed: ${xhr.statusText}`, "error");
            }
            setIsUploading(false);
        };

        xhr.onerror = () => {
            addLog("Transmission error occurred", "error");
            setIsUploading(false);
        };

        xhr.send(formData);
    };

    const handleThumbnailUpload = async (sub: string, filename: string, file: File) => {
        setUploadingThumb(filename);
        addLog(`Updating thumbnail for: ${filename}`, "user");

        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await fetch(`${API_BASE}/admin/upload-thumbnail?filename=${encodeURIComponent(filename)}&admin_key=${encodeURIComponent(adminKey)}`, {
                method: "POST",
                body: formData
            });

            if (res.ok) {
                addLog(`Thumbnail updated: ${filename}`, "success");
                // Small delay to ensure browser doesn't grab old version from some internal cache
                setTimeout(() => {
                    setThumbCache(prev => ({ ...prev, [filename]: Date.now() }));
                }, 100);
            } else {
                addLog("Thumbnail upload rejected", "error");
            }
        } catch (err) {
            addLog("Thumbnail sync failure", "error");
        } finally {
            setUploadingThumb(null);
        }
    };

    const handleDelete = async (sub: string, filename: string, type: ResourceType) => {
        if (!confirm(`Are you sure you want to purge ${filename}?`)) return;

        try {
            const res = await fetch(`${API_BASE}/admin/delete-lecture?sub=${encodeURIComponent(sub)}&filename=${encodeURIComponent(filename)}&admin_key=${encodeURIComponent(adminKey)}&type=${encodeURIComponent(type)}`, {
                method: "DELETE"
            });

            if (res.ok) {
                addLog(`Resource purged: ${filename}`, "success");
                fetchData();
            } else {
                addLog("Purge request rejected", "error");
            }
        } catch (err) {
            addLog("Critical failure during purge", "error");
        }
    };

    const handleRename = async (sub: string, oldName: string, type: ResourceType) => {
        if (!newName) return;

        try {
            const res = await fetch(`${API_BASE}/admin/rename-lecture?sub=${encodeURIComponent(sub)}&old_filename=${encodeURIComponent(oldName)}&new_filename=${encodeURIComponent(newName)}&admin_key=${encodeURIComponent(adminKey)}&type=${encodeURIComponent(type)}`, {
                method: "PATCH"
            });

            if (res.ok) {
                addLog(`Identifier updated: ${oldName} -> ${newName}`, "success");
                setEditingResource(null);
                setNewName("");
                fetchData();
            } else {
                addLog("Rename operation failed", "error");
            }
        } catch (err) {
            addLog("Rename process interrupted", "error");
        }
    };

    if (!isLoggedIn) {
        return (
            <div className="admin-container flex items-center justify-center">
                <div className="mesh-background" />
                <div className="orb orb-1" />
                <div className="orb orb-2" />

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card p-12 w-full max-w-md relative z-10 border-white/10"
                >
                    <div className="text-center mb-10">
                        <div className="inline-block p-4 rounded-2xl bg-primary/20 mb-6">
                            <ShieldCheck className="w-10 h-10 text-primary" />
                        </div>
                        <h1 className="text-3xl font-black uppercase tracking-tighter text-white">Security <span className="text-primary">Gate</span></h1>
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-2">Authorization Required</p>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Admin Access Key</label>
                            <input
                                type="password"
                                value={adminKey}
                                onChange={(e) => setAdminKey(e.target.value)}
                                className={cn("glow-input", loginError && "border-red-500/50 ring-red-500/20")}
                                placeholder="••••••••••••"
                                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                            />
                            {loginError && (
                                <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mt-2 flex items-center gap-1.5 justify-center">
                                    <AlertCircle className="w-3 h-3" /> {loginError}
                                </p>
                            )}
                        </div>
                        <button onClick={handleLogin} className="nexus-btn w-full flex items-center justify-center gap-3">
                            Authenticate <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="admin-container flex min-h-screen">
            <div className="orb orb-1" />
            <div className="orb orb-2" />

            {/* Cinematic Overlay Details */}
            <div className="fixed inset-0 pointer-events-none z-50">
                <div className="absolute top-10 left-10 text-[8px] font-mono text-primary/30 rotate-90 origin-left">
                    SYSTEM_CORE_INIT // {new Date().toISOString()}
                </div>
                <div className="absolute bottom-10 right-10 text-[8px] font-mono text-primary/30">
                    LATENCY: 24MS // SIGNAL: OPTIMAL
                </div>
            </div>

            {/* Futuristic Sidebar */}
            <aside className="sidebar">
                <div className="flex items-center gap-4 mb-12 p-2 relative">
                    <div className="relative group">
                        <div className="absolute inset-0 bg-primary blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-2xl relative z-10">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                    </div>
                    <div className="relative z-10">
                        <h2 className="text-lg font-black uppercase tracking-tighter text-white">OBSIDIAN <span className="text-primary">HUD</span></h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                            <span className="text-[8px] font-black text-green-500 uppercase tracking-[0.2em]">Live Sync</span>
                        </div>
                    </div>
                </div>

                <nav className="space-y-2 flex-1">
                    {[
                        { id: "overview", label: "Command Center", icon: Activity },
                        { id: "management", label: "Registry Hub", icon: Database },
                        { id: "analytics", label: "Data Insight", icon: Zap },
                        { id: "terminal", label: "System Logs", icon: TerminalIcon },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveView(item.id as any)}
                            className={cn(
                                "w-full flex items-center gap-4 px-5 py-4 rounded-xl transition-all duration-300 group relative overflow-hidden",
                                activeView === item.id
                                    ? "bg-primary/15 text-primary"
                                    : "text-gray-500 hover:text-white hover:bg-white/5"
                            )}
                        >
                            {activeView === item.id && (
                                <motion.div
                                    layoutId="nav-active"
                                    className="absolute left-0 top-0 bottom-0 w-1 bg-primary"
                                />
                            )}
                            <item.icon className={cn(
                                "w-5 h-5 transition-transform group-hover:scale-110",
                                activeView === item.id && "animate-pulse"
                            )} />
                            <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="mt-auto pt-8 border-t border-white/5 space-y-6">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Signal Integrity</span>
                            <span className="text-[8px] font-black text-primary uppercase">98%</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-primary w-[98%]" />
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2 text-red-400 hover:text-red-300 transition-colors group w-full"
                    >
                        <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Disconnect</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="main-content flex flex-col gap-8">
                <header className="flex justify-between items-end">
                    <div>
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">
                            <span>System</span>
                            <ChevronRight className="w-3 h-3" />
                            <span className="text-secondary">{activeView}</span>
                        </div>
                        <h1 className="text-4xl font-black uppercase tracking-tighter text-white">
                            {activeView === "overview" && <>Command <span className="text-primary">Center</span></>}
                            {activeView === "management" && <>Registry <span className="text-accent">Hub</span></>}
                            {activeView === "analytics" && <>Data <span className="text-secondary">Insight</span></>}
                            {activeView === "terminal" && <>System <span className="text-primary">Logs</span></>}
                        </h1>
                    </div>

                    <div className="flex gap-10">
                        <div className="text-right">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Live Agents</p>
                            <p className="text-xl font-black text-white">{stats.activeSessions}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Popular Subject</p>
                            <p className="text-xl font-black text-primary">{stats.popularSubject}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Latency</p>
                            <p className="text-xl font-black text-green-500">24ms</p>
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-12 gap-8 flex-1">
                    <div className="col-span-12 lg:col-span-8 space-y-8">
                        <AnimatePresence mode="wait">
                            {activeView === "overview" && (
                                <motion.div
                                    key="overview"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="space-y-8"
                                >
                                    {/* Core Stats */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                        {[
                                            { label: "Core Artifacts", value: Object.values(lectures).reduce((acc, sub) => acc + sub.lectures.length + sub.notes.length, 0), icon: Database, color: "text-primary", bg: "bg-primary/20" },
                                            { label: "Neural Nodes", value: stats.totalStudents, icon: ShieldCheck, color: "text-secondary", bg: "bg-secondary/20" },
                                            { label: "Active Probes", value: stats.totalTests, icon: Zap, color: "text-accent", bg: "bg-accent/20" },
                                        ].map((stat, idx) => (
                                            <div key={idx} className="glass-card p-6 flex items-center gap-5 group hover:translate-y-[-3px] transition-all">
                                                <HudCorner className="hud-tl opacity-10" />
                                                <HudCorner className="hud-br opacity-10" />
                                                <div className={cn("p-4 rounded-2xl", stat.bg, stat.color)}>
                                                    <stat.icon className="w-6 h-6 group-hover:scale-110 transition-transform duration-500" />
                                                </div>
                                                <div>
                                                    <h3 className="text-[11px] font-black text-gray-300 uppercase tracking-[0.15em] mb-1">{stat.label}</h3>
                                                    <p className="text-2xl font-black text-white tracking-tighter">{stat.value}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Deployment Panel */}
                                    <div className="glass-card p-8 lg:p-10 relative overflow-hidden group">
                                        <HudCorner className="hud-tl opacity-10" />
                                        <HudCorner className="hud-br opacity-10" />
                                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                            <Upload className="w-24 h-24 text-white" />
                                        </div>

                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 relative z-10">
                                            <div>
                                                <h2 className="text-2xl font-black uppercase text-white tracking-tighter">Deployment <span className="text-primary">Bay</span></h2>
                                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Synchronize data fragments</p>
                                            </div>
                                            <div className="type-toggle-container">
                                                {(["lecture", "note"] as const).map(type => (
                                                    <button
                                                        key={type}
                                                        onClick={() => setResourceType(type)}
                                                        className={cn(
                                                            "type-toggle-btn",
                                                            resourceType === type && "active"
                                                        )}
                                                    >
                                                        {type}S
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <form onSubmit={handleUpload} className="space-y-8 relative z-10">
                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                                <div className="space-y-4">
                                                    <label className="text-[11px] font-black text-gray-300 uppercase tracking-widest ml-1 flex items-center gap-2">
                                                        <Cpu className="w-3 h-3 text-primary" /> Target Subject HUB
                                                    </label>
                                                    <div className="subject-grid">
                                                        {[
                                                            { id: "Physics", icon: Atom },
                                                            { id: "Chemistry", icon: FlaskConical },
                                                            { id: "Maths", icon: Hexagon },
                                                            { id: "Biology", icon: Dna },
                                                        ].map((sub) => (
                                                            <div
                                                                key={sub.id}
                                                                onClick={() => setSelectedSubject(sub.id)}
                                                                className={cn(
                                                                    "subject-toggle-card",
                                                                    selectedSubject === sub.id && "active"
                                                                )}
                                                            >
                                                                <div className="icon-container">
                                                                    <sub.icon className="w-6 h-6" />
                                                                </div>
                                                                <span className="subject-label">{sub.id}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="space-y-4">
                                                    <label className="text-[11px] font-black text-gray-300 uppercase tracking-widest ml-1 flex items-center gap-2">
                                                        <Database className="w-3 h-3 text-secondary" /> Asset Category
                                                    </label>
                                                    <div className="glow-input flex items-center justify-between opacity-50 bg-white/5 pointer-events-none border-dashed">
                                                        <span className="text-[10px] font-bold tracking-widest">{resourceType.toUpperCase()} FRAGMENT</span>
                                                        {resourceType === "lecture" ? <Video className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                                                    </div>

                                                    <div className="p-6 rounded-2xl bg-white/5 border border-white/5 mt-4">
                                                        <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest leading-relaxed">
                                                            // SECURE_ENTRY: Ensure the data fragment matches the target hub frequency for successful synchronization.
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div
                                                onClick={() => fileInputRef.current?.click()}
                                                className={cn(
                                                    "drop-zone h-72 border-2 gap-5",
                                                    selectedFile ? "border-primary/40 bg-primary/5" : "border-white/5"
                                                )}
                                            >
                                                <input
                                                    type="file"
                                                    ref={fileInputRef}
                                                    hidden
                                                    onChange={(e) => e.target.files?.[0] && setSelectedFile(e.target.files[0])}
                                                    accept={resourceType === "lecture" ? "video/*" : ".pdf,.doc,.docx,.txt"}
                                                />
                                                {selectedFile ? (
                                                    <div className="text-center space-y-4">
                                                        <div className="px-4 py-1.5 bg-primary text-[9px] font-black rounded-lg uppercase inline-block animate-bounce">Ready for Injection</div>
                                                        <p className="text-2xl font-black text-white uppercase tracking-tight max-w-md mx-auto truncate">{selectedFile.name}</p>
                                                        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Size Hash: {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                                                    </div>
                                                ) : (
                                                    <div className="text-center space-y-4">
                                                        <div className="text-5xl group-hover:scale-110 transition-transform duration-500">📦</div>
                                                        <h3 className="text-white font-black uppercase text-lg tracking-tight">Data Intake Ready</h3>
                                                        <p className="text-gray-500 text-[10px] uppercase font-bold tracking-[3px]">Drop {resourceType === "lecture" ? "Video" : "Document"} or Click</p>
                                                    </div>
                                                )}
                                            </div>

                                            {isUploading && (
                                                <div className="space-y-4">
                                                    <div className="flex justify-between items-end">
                                                        <div className="flex items-center gap-2">
                                                            <RefreshCcw className="w-3 h-3 text-primary animate-spin" />
                                                            <span className="text-[9px] font-black uppercase text-primary tracking-widest">Injection in Progress</span>
                                                        </div>
                                                        <span className="text-xl font-black text-white">{uploadProgress}%</span>
                                                    </div>
                                                    <div className="h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                                        <motion.div
                                                            className="h-full bg-gradient-to-r from-primary via-secondary to-accent"
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${uploadProgress}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            <button
                                                type="submit"
                                                disabled={!selectedFile || isUploading}
                                                className="deployment-btn"
                                            >
                                                {isUploading ? (
                                                    <>Processing Sync <RefreshCcw className="w-6 h-6 animate-spin" /></>
                                                ) : (
                                                    <>Initiate Core Sync <Zap className="w-6 h-6 fill-white" /></>
                                                )}
                                            </button>
                                        </form>
                                    </div>
                                </motion.div>
                            )}

                            {activeView === "management" && (
                                <motion.div
                                    key="management"
                                    initial={{ opacity: 0, scale: 1.05 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="space-y-8"
                                >
                                    <div className="flex justify-between items-center bg-white/5 p-6 rounded-3xl border border-white/5">
                                        <div>
                                            <h2 className="text-2xl font-black uppercase text-white tracking-tight">Registry <span className="text-accent">Manager</span></h2>
                                            <p className="text-xs text-gray-500 font-medium">Coordinate and optimize active data fragments</p>
                                        </div>
                                        <button
                                            onClick={fetchData}
                                            className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all border border-white/5 group"
                                        >
                                            <RefreshCcw className="w-5 h-5 text-accent group-hover:rotate-180 transition-transform duration-700" />
                                        </button>
                                    </div>

                                    <div className="mgmt-grid">
                                        {Object.entries(lectures).length > 0 ? Object.entries(lectures).map(([sub, data]) => (
                                            <React.Fragment key={sub}>
                                                {[...data.lectures.map(f => ({ f, t: 'lecture' as ResourceType })), ...data.notes.map(f => ({ f, t: 'note' as ResourceType }))].map(({ f: file, t: type }) => (
                                                    <motion.div
                                                        key={`${sub}-${file}`}
                                                        layout
                                                        className={cn(
                                                            "glass-card resource-card p-6 space-y-5 border-white/5",
                                                            editingResource?.name === file && "border-primary/50 bg-primary/5 shadow-2xl shadow-primary/10"
                                                        )}
                                                    >
                                                        <div className="flex justify-between items-start relative z-10">
                                                            <div className={cn(
                                                                "px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border",
                                                                type === "lecture"
                                                                    ? "bg-primary/20 text-primary border-primary/20"
                                                                    : "bg-secondary/20 text-secondary border-secondary/20"
                                                            )}>
                                                                {type}
                                                            </div>
                                                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{sub}</span>
                                                        </div>

                                                        {type === "lecture" && (
                                                            <div className="relative h-32 w-full rounded-xl overflow-hidden bg-black/40 border border-white/5 mb-2 group/thumb">
                                                                <img
                                                                    key={`thumb-${file}-${thumbCache[file] || 'initial'}`}
                                                                    src={`${API_BASE}/admin/thumbnail?filename=${encodeURIComponent(file)}&t=${thumbCache[file] || '0'}`}
                                                                    alt={file}
                                                                    className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-500"
                                                                    onError={(e) => {
                                                                        (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop";
                                                                    }}
                                                                />
                                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity">
                                                                    <div className="flex flex-col items-center gap-2">
                                                                        <button
                                                                            onClick={() => {
                                                                                setSelectedFileForThumb({ sub, file });
                                                                                thumbInputRef.current?.click();
                                                                            }}
                                                                            disabled={uploadingThumb === file}
                                                                            className="p-2 rounded-full bg-primary/20 hover:bg-primary/40 text-primary transition-all border border-primary/20"
                                                                        >
                                                                            {uploadingThumb === file ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                                                                        </button>
                                                                        <span className="text-[8px] font-black uppercase text-white tracking-widest">Change Frame</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {editingResource?.name === file ? (
                                                            <div className="space-y-4">
                                                                <input
                                                                    autoFocus
                                                                    className="w-full bg-black/60 border border-primary/50 rounded-xl p-3 text-white font-black uppercase text-xs focus:ring-2 ring-primary/20 outline-none"
                                                                    value={newName}
                                                                    onChange={(e) => setNewName(e.target.value)}
                                                                />
                                                                <div className="flex gap-2">
                                                                    <button onClick={() => handleRename(sub, file, type)} className="flex-1 py-3 rounded-xl bg-primary text-white text-[9px] font-black uppercase tracking-widest">Confirm</button>
                                                                    <button onClick={() => setEditingResource(null)} className="flex-1 py-3 rounded-xl bg-white/10 text-white/50 text-[9px] font-black uppercase tracking-widest">Abort</button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <h3 className="text-white font-black uppercase text-sm tracking-tight leading-tight line-clamp-2 min-h-[2.5rem] group-hover:text-primary transition-colors cursor-default">{file}</h3>
                                                                <div className="flex gap-3 pt-2">
                                                                    <button
                                                                        onClick={() => {
                                                                            setEditingResource({ sub, name: file, type });
                                                                            setNewName(file.includes('.') ? file.split('.').slice(0, -1).join('.') : file);
                                                                        }}
                                                                        className="flex-1 py-2.5 rounded-xl bg-white/5 text-[9px] font-black uppercase tracking-widest hover:bg-white/10 transition-all border border-white/5"
                                                                    >
                                                                        Edit
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDelete(sub, file, type)}
                                                                        className="flex-1 py-2.5 rounded-xl bg-red-500/10 text-red-500 text-[9px] font-black uppercase tracking-widest hover:bg-red-500/20 transition-all border border-red-500/10"
                                                                    >
                                                                        Purge
                                                                    </button>
                                                                </div>
                                                            </>
                                                        )}
                                                    </motion.div>
                                                ))}
                                            </React.Fragment>
                                        )) : (
                                            <div className="col-span-full py-32 text-center glass-card border-dashed">
                                                <Database className="w-16 h-16 text-gray-800 mx-auto mb-6" />
                                                <p className="text-gray-500 font-black uppercase tracking-[5px] text-sm">Registry Synchronizing...</p>
                                            </div>
                                        )}
                                    </div>

                                    <input
                                        type="file"
                                        ref={thumbInputRef}
                                        hidden
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file && selectedFileForThumb) {
                                                handleThumbnailUpload(selectedFileForThumb.sub, selectedFileForThumb.file, file);
                                            }
                                            e.target.value = "";
                                        }}
                                    />
                                </motion.div>
                            )}

                            {activeView === "analytics" && (
                                <motion.div
                                    key="analytics"
                                    initial={{ opacity: 0, x: 50 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -50 }}
                                    className="space-y-8"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="glass-card p-8 border-white/5">
                                            <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-6">Subject Popularity (Total)</h3>
                                            <div className="space-y-6">
                                                {SUBJECTS.map((sub, i) => {
                                                    const count = analytics?.subjectPopularity[sub] || 0;
                                                    const total = Object.values(analytics?.subjectPopularity || {}).reduce((a, b) => a + b, 0) || 1;
                                                    const percent = Math.round((count / total) * 100);

                                                    return (
                                                        <div key={sub} className="space-y-2">
                                                            <div className="flex justify-between text-[10px] font-black uppercase">
                                                                <span className="text-white">{sub}</span>
                                                                <span className="text-gray-500">{percent}% ({count})</span>
                                                            </div>
                                                            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                                <motion.div
                                                                    initial={{ width: 0 }}
                                                                    animate={{ width: `${percent}%` }}
                                                                    transition={{ delay: i * 0.1, duration: 1 }}
                                                                    className={cn(
                                                                        "h-full rounded-full",
                                                                        sub === "Physics" ? "bg-primary" : sub === "Chemistry" ? "bg-secondary" : sub === "Maths" ? "bg-accent" : "bg-gray-500"
                                                                    )}
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="glass-card p-8 border-white/5 flex flex-col justify-center items-center text-center">
                                            <div className="mb-6 relative">
                                                <div className="w-32 h-32 rounded-full border-4 border-primary/20 flex items-center justify-center">
                                                    <span className="text-4xl font-black text-white">{stats.avgAccuracy}%</span>
                                                </div>
                                                <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin" style={{ animationDuration: '3s' }} />
                                            </div>
                                            <h3 className="text-xs font-black text-white uppercase tracking-widest mb-2">Average Accuracy</h3>
                                            <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Global student performance</p>
                                        </div>
                                    </div>

                                    <div className="glass-card p-8 border-white/5">
                                        <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-8 text-center">App Infrastructure Health</h3>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                                            {[
                                                { label: "Memory Pool", value: "6.2 GB", icon: Activity },
                                                { label: "Storage Load", value: stats.storageUsed, icon: Database },
                                                { label: "Uptime Pulse", value: stats.systemUptime, icon: ShieldCheck },
                                                { label: "Sync Latency", value: "14ms", icon: RefreshCcw },
                                            ].map((item, idx) => (
                                                <div key={idx} className="text-center group">
                                                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/10 transition-all duration-500">
                                                        <item.icon className="w-5 h-5 text-gray-500 group-hover:text-primary transition-colors" />
                                                    </div>
                                                    <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">{item.label}</p>
                                                    <p className="text-sm font-black text-white">{item.value}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Integrated Terminal (Visible on right for larger screens) */}
                    <div className="col-span-12 lg:col-span-4 flex flex-col h-full min-h-[600px]">
                        <div className="glass-card flex-1 flex flex-col p-8 border-white/5 bg-black/40 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-30" />

                            <div className="flex items-center justify-between mb-8 relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                                    <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-[5px]">Core_Output</h2>
                                </div>
                                <TerminalIcon className="w-4 h-4 text-gray-600" />
                            </div>

                            <div
                                ref={terminalRef}
                                className="terminal-lines flex-1 custom-scrollbar relative z-10"
                            >
                                {logs.length === 0 && (
                                    <div className="line system animate-pulse tracking-widest uppercase text-[9px]">&gt; Establishing secure connection to mainframe...</div>
                                )}
                                {logs.map(log => (
                                    <div key={log.id} className={cn("line relative pl-3", log.type)}>
                                        <div className={cn("absolute left-0 top-1/2 -translate-y-1/2 w-1 h-3 rounded-full opacity-50",
                                            log.type === "success" ? "bg-green-500" :
                                                log.type === "error" ? "bg-red-500" :
                                                    log.type === "user" ? "bg-primary" : "bg-gray-500"
                                        )} />
                                        <span className="opacity-20 text-[10px] mr-2">[{log.timestamp}]</span>
                                        <span className="tracking-tighter">{log.message}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 pt-6 border-t border-white/5 text-[8px] font-black text-gray-700 uppercase tracking-widest text-center relative z-10">
                                Virtual Command Interface v4.0.2
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
