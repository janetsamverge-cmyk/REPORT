/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  PlusCircle, 
  History, 
  Send, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  LayoutDashboard,
  User,
  Calendar,
  MessageSquare,
  Zap,
  ArrowRight
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [userName, setUserName] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName || !message) return;

    setIsSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userName, message }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus({ type: "success", message: data.message });
        setMessage("");
      } else {
        setStatus({ type: "error", message: data.message || "Failed to send message" });
      }
    } catch (err) {
      setStatus({ type: "error", message: "Failed to connect to server" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-violet-600/10 blur-[120px] rounded-full" />
      </div>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 sm:p-24 overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-xl space-y-8"
        >
          <div className="space-y-2 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-4">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-black" />
              </div>
              <h1 className="text-xl font-bold tracking-tight">SAMVERGE <span className="text-indigo-400">LogOut</span></h1>
            </div>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">
              Tell us what you did <span className="text-indigo-400">today</span>.
            </h2>
            <p className="text-zinc-500 text-lg">Send your daily achievement directly to the supervisor.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4 bg-zinc-900/50 backdrop-blur-xl border border-white/5 p-6 rounded-3xl shadow-2xl shadow-black/50">
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500 group-focus-within:text-white transition-colors" />
                <input 
                  type="text" 
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full bg-transparent border-none py-2 pl-12 pr-4 focus:ring-0 text-lg font-medium placeholder:text-zinc-700 outline-none"
                />
              </div>
              
              <div className="h-px bg-white/5" />

              <div className="relative group">
                <textarea 
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What's your update for today?"
                  rows={8}
                  className="w-full bg-transparent border-none py-2 px-0 focus:ring-0 text-lg leading-relaxed placeholder:text-zinc-700 resize-none min-h-[200px] outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-500">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  Direct Forwarding
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting || !userName || !message}
                  className="bg-white text-black h-12 px-6 rounded-2xl flex items-center gap-2 font-bold hover:bg-indigo-400 hover:text-white transition-all active:scale-95 disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-black"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <span>Send Log</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {status && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }} 
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={cn(
                    "p-4 rounded-2xl flex items-center gap-3 border text-sm font-medium",
                    status.type === "success" ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-red-500/10 border-red-500/20 text-red-400"
                  )}
                >
                  {status.type === "success" ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
                  <p>{status.message}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </motion.div>
      </main>

      <footer className="relative z-10 py-10 text-center">
        <p className="text-zinc-600 text-xs font-bold uppercase tracking-widest leading-loose">
          SAMVERGE Confidential • {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
