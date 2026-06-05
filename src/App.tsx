import { useState } from "react";
import { 
  Building, Briefcase, GraduationCap, MapPin, Search, Filter, 
  Settings, Clipboard, Sliders, Layers, Sparkles, Database, FileSpreadsheet, ArrowRight, CheckCircle2 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import BackgroundParticles from "./components/BackgroundParticles";
import ThemeToggle from "./components/ThemeToggle";
import CandidateForm from "./components/CandidateForm";
import AdminPanel from "./components/AdminPanel";

type ActivePage = "home" | "apply" | "admin";

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>("home");

  return (
    <div className="min-h-screen text-slate-800 dark:text-slate-100 font-sans animated-bg relative overflow-x-hidden flex flex-col">
      {/* 1. Interactive Fluid Particle Background System */}
      <BackgroundParticles />

      {/* 2. Glassmorphic Navigation Header bar */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/20 dark:border-slate-800/30 shadow-xs backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo Badge */}
          <div 
            onClick={() => setActivePage("home")}
            className="flex items-center gap-2 cursor-pointer select-none group"
            id="brand-logo"
          >
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/10 group-hover:scale-105 transition-all">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display font-black text-lg tracking-tight bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-300 bg-clip-text text-transparent">
                TalentFlow
              </span>
              <span className="text-[9px] uppercase tracking-widest text-slate-400 font-mono block leading-none font-bold">
                Enterprise Recruitment
              </span>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActivePage("home")}
              className={`text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                activePage === "home" 
                  ? "text-blue-600 dark:text-blue-400 bg-blue-500/10" 
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Overview
            </button>
            <button
              id="nav-apply-btn"
              onClick={() => setActivePage("apply")}
              className={`text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                activePage === "apply" 
                  ? "text-blue-600 dark:text-blue-400 bg-blue-500/10" 
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Apply Online
            </button>
            <button
              id="nav-admin-btn"
              onClick={() => setActivePage("admin")}
              className={`text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                activePage === "admin" 
                  ? "text-blue-600 dark:text-blue-400 bg-blue-500/10" 
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              HR Login
            </button>

            {/* Dark & Light Toggle switch */}
            <div className="border-l border-slate-300/40 dark:border-slate-800/40 pl-3">
              <ThemeToggle />
            </div>
          </div>

        </div>
      </header>

      {/* 3. Main Views router space wrapper with subtle motion transitions */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 z-10 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          
          {/* A. LANDING OVERVIEW VIEW */}
          {activePage === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-12 max-w-5xl mx-auto w-full text-center"
              id="homepage-overview"
            >
              {/* Hero Banner Grid block */}
              <div className="space-y-5 py-6">
                
                {/* Floating Micro Label */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 border border-indigo-500/15 bg-indigo-500/5 text-indigo-600 dark:text-indigo-400 rounded-full text-[10px] uppercase font-mono font-bold mx-auto shadow-xs">
                  <Sparkles className="h-3.5 w-3.5 animate-pulse" /> Fusing Talent with Unlimited Scale
                </div>

                <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold tracking-tight text-slate-800 dark:text-white leading-none max-w-4xl mx-auto">
                  Acquire Premium Talent. <br/>
                  <span className="bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-300 bg-clip-text text-transparent">Scale Infinite Growth.</span>
                </h1>

                <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
                  Welcome to the multi-million dollar recruiting funnel of <strong>TalentFlow</strong>. Integrate custom educational milestones, specialized skill matrices, and verify human profiles instantly.
                </p>

                {/* Primary landing Action prompts */}
                <div className="flex flex-wrap justify-center items-center gap-4 pt-4">
                  <button
                    id="hero-apply-cta"
                    onClick={() => setActivePage("apply")}
                    className="py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm cursor-pointer shadow-md shadow-blue-500/15 transition-all hover:scale-[1.01] active:scale-[0.98] flex items-center gap-2"
                  >
                    Submit Job Application <ArrowRight className="h-4.5 w-4.5" />
                  </button>

                  <button
                    id="hero-admin-cta"
                    onClick={() => setActivePage("admin")}
                    className="py-3.5 px-6 rounded-xl border border-slate-200/50 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 font-semibold text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/80 transition-all flex items-center gap-2"
                  >
                    Recruiter Console <Database className="h-4.5 w-4.5" />
                  </button>
                </div>

              </div>

              {/* Startup Metrics visual widgets block */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-4">
                <div className="glass-card rounded-2xl p-4 text-center border border-slate-200/40 dark:border-slate-800/30">
                  <span className="text-2xl font-black font-mono tracking-tight text-blue-600 dark:text-blue-450">12+</span>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider mt-1">Open Positions</span>
                </div>
                <div className="glass-card rounded-2xl p-4 text-center border border-slate-200/40 dark:border-slate-800/30">
                  <span className="text-2xl font-black font-mono tracking-tight text-indigo-600 dark:text-indigo-405">300+</span>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider mt-1">SaaS Customers</span>
                </div>
                <div className="glass-card rounded-2xl p-4 text-center border border-slate-200/40 dark:border-slate-800/30">
                  <span className="text-2xl font-black font-mono tracking-tight text-emerald-600 dark:text-emerald-450">&lt;10 Days</span>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider mt-1">Average Response</span>
                </div>
                <div className="glass-card rounded-2xl p-4 text-center border border-slate-200/40 dark:border-slate-800/30">
                  <span className="text-2xl font-black font-mono tracking-tight text-purple-600 dark:text-purple-450">98%</span>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider mt-1">Retention Index</span>
                </div>
              </div>

              {/* Steps overview explaining Form Wizard capabilities */}
              <div className="glass-card rounded-3xl p-6 md:p-8 max-w-4xl mx-auto border border-white/20 dark:border-slate-800/30 text-left">
                <h3 className="text-lg font-bold font-display text-slate-800 dark:text-white mb-6 uppercase tracking-wider">
                  Our High-Fidelity Candidate Tunnel
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Step item */}
                  <div className="space-y-2">
                    <div className="h-8 w-8 rounded-lg bg-blue-500/10 dark:bg-blue-500/25 border border-blue-500/20 text-blue-500 flex items-center justify-center font-bold text-xs">01</div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 font-display">Section Profiler</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                      Verify personal identification, residency fields, highest qualification level, passing score, and company experience.
                    </p>
                  </div>

                  {/* Step item */}
                  <div className="space-y-2">
                    <div className="h-8 w-8 rounded-lg bg-indigo-500/10 dark:bg-indigo-500/25 border border-indigo-500/20 text-indigo-500 flex items-center justify-center font-bold text-xs">02</div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 font-display">Sanitized uploads</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                      Drag-and-drop secure resume PDFs and profile avatar files. Double preview files dynamically inside our fast, modern layout.
                    </p>
                  </div>

                  {/* Step item */}
                  <div className="space-y-2">
                    <div className="h-8 w-8 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/25 border border-emerald-500/20 text-emerald-500 flex items-center justify-center font-bold text-xs">03</div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 font-display">Recruiter screening</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                      HR managers utilize interactive Recharts metrics, search and sort keywords, log screening notes, and save statuses in the database.
                    </p>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* B. MULTI-STEP CANDIDATE REGISTRATION WIZARD ROUTE */}
          {activePage === "apply" && (
            <motion.div
              key="apply"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.25 }}
              className="w-full"
            >
              <CandidateForm onBackToHome={() => setActivePage("home")} />
            </motion.div>
          )}

          {/* C. SECURED INTUITIVE ADMIN PANEL ROUTE */}
          {activePage === "admin" && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.25 }}
              className="w-full"
            >
              <AdminPanel />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* 4. Glass Footer credit tags */}
      <footer className="py-6 mt-12 bg-white/20 dark:bg-slate-950/25 border-t border-slate-200/50 dark:border-slate-800/40 text-center font-sans tracking-wide">
        <div className="max-w-7xl mx-auto px-4 text-[10px] md:text-xs text-slate-500 dark:text-slate-400 flex flex-col md:flex-row justify-between items-center gap-3">
          <span>
            Powered by <strong>TalentFlow SaaS Core</strong> © 2026. Secured using end-to-end multi-step parameters validation.
          </span>
          <div className="flex gap-4">
            <span className="text-slate-400 hover:text-slate-650 dark:hover:text-slate-250 hover:underline cursor-pointer">SaaS Terms</span>
            <span className="text-slate-400 hover:text-slate-650 dark:hover:text-slate-250 hover:underline cursor-pointer">Security Audits</span>
            <span className="text-slate-400 hover:text-slate-650 dark:hover:text-slate-250 hover:underline cursor-pointer">GDPR Privacy Compliant</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
