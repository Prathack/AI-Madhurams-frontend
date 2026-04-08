"use client";

import { useEffect, useState } from "react";
import { 
  checkBackendHealth, 
  getHistory, 
  getLectures, 
  getChatHistory 
} from "@/lib/api";
import { GlassCard } from "@/components/ui/GlassCard";
import { motion } from "framer-motion";
import { CheckCircle, AlertCircle, Loader, Download, Copy } from "lucide-react";

interface DiagnosticResult {
  name: string;
  status: "loading" | "success" | "error";
  message: string;
  data?: any;
  error?: string;
}

export default function DebugPage() {
  const [diagnostics, setDiagnostics] = useState<DiagnosticResult[]>([
    { name: "Backend Health Check", status: "loading", message: "Checking..." },
    { name: "History Data", status: "loading", message: "Loading..." },
    { name: "Lectures Data", status: "loading", message: "Loading..." },
    { name: "Chat History", status: "loading", message: "Loading..." },
  ]);

  useEffect(() => {
    runDiagnostics();
  }, []);

  const runDiagnostics = async () => {
    const results: DiagnosticResult[] = [];

    // Test 1: Backend Health
    try {
      const health = await checkBackendHealth();
      results.push({
        name: "Backend Health Check",
        status: "success",
        message: `✓ Backend is running (${health.service})`,
        data: health,
      });
    } catch (error) {
      results.push({
        name: "Backend Health Check",
        status: "error",
        message: "✗ Backend not responding",
        error: error instanceof Error ? error.message : String(error),
      });
    }

    // Test 2: History Data
    try {
      const history = await getHistory();
      const count = Array.isArray(history) ? history.length : 0;
      results.push({
        name: "History Data",
        status: count > 0 ? "success" : "success",
        message: `✓ Loaded ${count} history entries`,
        data: history,
      });
    } catch (error) {
      results.push({
        name: "History Data",
        status: "error",
        message: "✗ Failed to load history",
        error: error instanceof Error ? error.message : String(error),
      });
    }

    // Test 3: Lectures Data
    try {
      const lectures = await getLectures();
      const totalFiles = Object.values(lectures).reduce(
        (sum: number, subject: any) =>
          sum + (subject.lectures?.length || 0) + (subject.notes?.length || 0),
        0
      );
      results.push({
        name: "Lectures Data",
        status: "success",
        message: `✓ Loaded lectures (${totalFiles} files)`,
        data: lectures,
      });
    } catch (error) {
      results.push({
        name: "Lectures Data",
        status: "error",
        message: "✗ Failed to load lectures",
        error: error instanceof Error ? error.message : String(error),
      });
    }

    // Test 4: Chat History
    try {
      const chatHistory = await getChatHistory();
      const historyData = chatHistory.history || [];
      results.push({
        name: "Chat History",
        status: "success",
        message: `✓ Loaded ${Array.isArray(historyData) ? historyData.length : 0} chat messages`,
        data: chatHistory,
      });
    } catch (error) {
      results.push({
        name: "Chat History",
        status: "error",
        message: "✗ Failed to load chat history",
        error: error instanceof Error ? error.message : String(error),
      });
    }

    setDiagnostics(results);
  };

  const exportDiagnostics = () => {
    const exportData = {
      timestamp: new Date().toISOString(),
      diagnostics: diagnostics,
      environment: {
        api_url: process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api",
      },
    };
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `diagnostics-${Date.now()}.json`;
    link.click();
  };

  const copyToClipboard = (data: any) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            🔧 Diagnostic Dashboard
          </h1>
          <p className="text-gray-400">
            Check backend connectivity and data loading status
          </p>
        </motion.div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={runDiagnostics}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
          >
            🔄 Refresh Tests
          </button>
          <button
            onClick={exportDiagnostics}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition flex items-center gap-2"
          >
            <Download size={18} />
            Export Report
          </button>
        </div>

        {/* Diagnostics Grid */}
        <div className="space-y-4">
          {diagnostics.map((diagnostic, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <GlassCard className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {diagnostic.status === "loading" && (
                      <Loader className="w-6 h-6 text-yellow-500 animate-spin" />
                    )}
                    {diagnostic.status === "success" && (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    )}
                    {diagnostic.status === "error" && (
                      <AlertCircle className="w-6 h-6 text-red-500" />
                    )}
                    <h3 className="text-lg font-bold text-white">
                      {diagnostic.name}
                    </h3>
                  </div>
                  {diagnostic.data && (
                    <button
                      onClick={() => copyToClipboard(diagnostic.data)}
                      className="p-2 hover:bg-slate-700 rounded transition"
                      title="Copy to clipboard"
                    >
                      <Copy size={18} className="text-gray-400" />
                    </button>
                  )}
                </div>

                <p
                  className={`text-sm mb-4 ${
                    diagnostic.status === "error"
                      ? "text-red-400"
                      : "text-gray-300"
                  }`}
                >
                  {diagnostic.message}
                </p>

                {diagnostic.error && (
                  <div className="bg-red-900/20 border border-red-600 rounded p-3 mb-4">
                    <p className="text-sm text-red-300 font-mono">
                      {diagnostic.error}
                    </p>
                  </div>
                )}

                {diagnostic.data && (
                  <div className="bg-slate-900/50 rounded p-4 overflow-x-auto">
                    <pre className="text-xs text-gray-300 font-mono">
                      {JSON.stringify(diagnostic.data, null, 2).slice(0, 500)}
                      {JSON.stringify(diagnostic.data, null, 2).length > 500 &&
                        "\n..."}
                    </pre>
                  </div>
                )}
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Troubleshooting Tips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12"
        >
          <GlassCard className="p-6 bg-blue-900/20 border border-blue-600">
            <h3 className="text-xl font-bold text-blue-300 mb-4">
              📋 Troubleshooting Tips
            </h3>
            <ul className="space-y-3 text-gray-300 text-sm">
              <li className="flex gap-2">
                <span className="text-blue-400">•</span>
                <span>
                  <strong>Backend not responding?</strong> Run{" "}
                  <code className="bg-slate-800 px-2 py-1 rounded">
                    python main.py
                  </code>{" "}
                  in the backend folder
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-blue-400">•</span>
                <span>
                  <strong>History data empty?</strong> Create and run tests to
                  populate history
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-blue-400">•</span>
                <span>
                  <strong>Lectures not showing?</strong> Add MP4/PDF files to{" "}
                  <code className="bg-slate-800 px-2 py-1 rounded">
                    data/lectures
                  </code>{" "}
                  directory
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-blue-400">•</span>
                <span>
                  Check browser console (F12) for detailed error messages
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-blue-400">•</span>
                <span>
                  Verify <code className="bg-slate-800 px-2 py-1 rounded">
                    .env
                  </code>{" "}
                  and{" "}
                  <code className="bg-slate-800 px-2 py-1 rounded">
                    .env.local
                  </code>{" "}
                  files are configured
                </span>
              </li>
            </ul>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}
