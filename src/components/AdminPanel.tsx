import React, { useState, useEffect } from "react";
import { 
  Building, Briefcase, GraduationCap, MapPin, Search, Filter, 
  Trash2, Eye, Download, LogIn, LogOut, CheckCircle2, AlertTriangle, 
  Settings, UserCheck, UserX, Clock, Clipboard, FileText, ChevronRight, 
  DownloadCloud, LayoutDashboard, Database, RefreshCw, Send, Check, X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, 
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid 
} from "recharts";
import { JobApplication, DashboardStats, ApplicationStatus } from "../types";

// Constant arrays matching the form for filters
const POSITIONS = [
  "Software Engineer (Frontend)",
  "Software Engineer (Backend)",
  "Software Engineer (Full Stack)",
  "UI/UX Designer",
  "Product Manager",
  "Data Scientist",
  "QA Automation Engineer",
  "HR Specialist"
];

const COLORS = ["#3b82f6", "#6366f1", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6"];

export default function AdminPanel() {
  // Authentication State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Core Data sets
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  // Filter conditions
  const [searchPhrase, setSearchPhrase] = useState("");
  const [filterPosition, setFilterPosition] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterDate, setFilterDate] = useState("");

  // Detailed selected Candidate sidebar state
  const [selectedCandidate, setSelectedCandidate] = useState<JobApplication | null>(null);
  const [reviewNoteField, setReviewNoteField] = useState("");
  const [actionUpdating, setActionUpdating] = useState(false);

  // Initialize Auth from sessionStorage to allow seamless refresh inside developer portals
  useEffect(() => {
    const cachedToken = sessionStorage.getItem("talentflow_admin_token");
    if (cachedToken) {
      setIsAdminLoggedIn(true);
      fetchDashboardData();
    }
  }, []);

  // Fetch Candidates and Aggregated Metrics
  const fetchDashboardData = async () => {
    setDataLoading(true);
    try {
      // Formulate query params
      const qParams = new URLSearchParams();
      if (searchPhrase) qParams.append("search", searchPhrase);
      if (filterPosition) qParams.append("position", filterPosition);
      if (filterStatus) qParams.append("status", filterStatus);
      if (filterDate) qParams.append("date", filterDate);

      const applicationsRes = await fetch(`/api/applications?${qParams.toString()}`);
      const appsData = await applicationsRes.json();
      
      const statsRes = await fetch("/api/stats");
      const statsData = await statsRes.json();

      if (applicationsRes.ok) {
        setApplications(appsData);
      }
      if (statsRes.ok) {
        setDashboardStats(statsData);
      }
    } catch (err) {
      console.error("Failed to parse data payload: ", err);
    } finally {
      setDataLoading(false);
    }
  };

  // Re-run search/filter queries triggered by user parameters
  useEffect(() => {
    if (isAdminLoggedIn) {
      fetchDashboardData();
    }
  }, [searchPhrase, filterPosition, filterStatus, filterDate, isAdminLoggedIn]);

  // Handle Admin Authorization request
  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: adminUsername, password: adminPassword })
      });

      const responseJson = await res.json();
      
      if (res.ok && responseJson.success) {
        sessionStorage.setItem("talentflow_admin_token", responseJson.token);
        setIsAdminLoggedIn(true);
        setAdminPassword("");
        setAdminUsername("");
        // Load initial values immediately
        setTimeout(() => fetchDashboardData(), 100);
      } else {
        setAuthError(responseJson.error || "Incorrect login parameters. Try again.");
      }
    } catch (err) {
      setAuthError("Network communication blocked. Make sure server is alive.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Log Out admin
  const handleAdminSignOut = () => {
    sessionStorage.removeItem("talentflow_admin_token");
    setIsAdminLoggedIn(false);
    setApplications([]);
    setDashboardStats(null);
  };

  // Trigger candidate status update
  const handleModifyCandidateStatus = async (id: string, newStatus: ApplicationStatus) => {
    setActionUpdating(true);
    try {
      const res = await fetch(`/api/applications/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, notes: reviewNoteField.trim() || undefined })
      });
      if (res.ok) {
        const payload = await res.json();
        // Update local candidate detail card
        setSelectedCandidate(payload.updated);
        // Refresh overall dashboard datasets
        fetchDashboardData();
      }
    } catch (e) {
      console.error("Status modification failed.", e);
    } finally {
      setActionUpdating(false);
    }
  };

  // Trigger Screening Notes Save
  const handleSaveNotes = async () => {
    if (!selectedCandidate) return;
    setActionUpdating(true);
    try {
      const res = await fetch(`/api/applications/${selectedCandidate.id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: selectedCandidate.status, notes: reviewNoteField.trim() })
      });
      if (res.ok) {
        alert("Screening note comments saved successfully!");
        fetchDashboardData();
      }
    } catch (e) {
      console.error("Notes updating failed.", e);
    } finally {
      setActionUpdating(false);
    }
  };

  // Permanently delete/dismiss candidate
  const handleDismissCandidate = async (id: string) => {
    if (window.confirm("Permanently delete and delete this candidate record? Physical resumes and upload links will be destroyed completely.")) {
      try {
        const res = await fetch(`/api/applications/${id}`, { method: "DELETE" });
        if (res.ok) {
          setSelectedCandidate(null);
          fetchDashboardData();
        }
      } catch (e) {
        console.error("Failed to dismiss candidate: ", e);
      }
    }
  };

  // Trigger CSV export
  const handleTriggerExport = () => {
    window.open("/api/applications/export", "_blank");
  };

  // Recharts Format structures
  const positionStatsArray = dashboardStats?.positionStats
    ? Object.keys(dashboardStats.positionStats).map(key => ({
        name: key.length > 18 ? `${key.substring(0, 18)}...` : key,
        applicants: dashboardStats.positionStats[key]
      }))
    : [];

  const statusStatsArray = dashboardStats?.statusStats
    ? Object.keys(dashboardStats.statusStats).map(key => ({
        name: key,
        value: dashboardStats.statusStats[key]
      }))
    : [];

  // -------------------------------------------------------------
  // SECURE LOGIN CONTAINER FOR RECRUITERS
  // -------------------------------------------------------------
  if (!isAdminLoggedIn) {
    return (
      <div id="admin-login-screen" className="w-full max-w-md mx-auto px-4 py-12">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass-card rounded-3xl p-6 md:p-8 shadow-xl border border-slate-200/50 dark:border-slate-800/40"
        >
          <div className="text-center mb-6">
            <div className="mx-auto h-12 w-12 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
              <Database className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-display font-extrabold text-slate-800 dark:text-white">
              Recruiter Console Login
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Provide credentials to sync candidates register database
            </p>
          </div>

          {authError && (
            <div className="p-3 border border-red-500/20 bg-red-500/10 rounded-xl mb-4 text-xs font-semibold text-red-600 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="space-y-4">
            <div>
              <label htmlFor="adminName" className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 font-display">Username</label>
              <input
                type="text"
                id="adminName"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                placeholder="admin"
                className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label htmlFor="adminPass" className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 font-display">Security Password</label>
              <input
                type="password"
                id="adminPass"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••••••••"
                className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white"
                required
              />
            </div>

            <button
              type="submit"
              id="admin-login-submit"
              disabled={authLoading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm cursor-pointer disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/10"
            >
              {authLoading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Authenticate <LogIn className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Secure Hint Info (SaaS Style) */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60 text-[10px] sm:text-xs text-slate-400/85">
            <span className="font-extrabold text-blue-500 dark:text-blue-400">Sandbox Trial Credentials Check:</span>
            <div className="grid grid-cols-2 mt-1 gap-1 text-[11px] font-mono p-2 bg-slate-50/50 dark:bg-slate-950/40 rounded-xl leading-relaxed">
              <div>User: <span className="font-bold text-slate-700 dark:text-slate-300">admin</span></div>
              <div>Pass: <span className="font-bold text-slate-700 dark:text-slate-300">Admin@TalentFlow2026</span></div>
            </div>
            <p className="mt-2.5 text-[10px] leading-tight flex items-start gap-1">
              <span>●</span> Stored using secure SHA-256 HMAC cryptographic iterations matching local MySQL schema structures.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // PRIMARY SECURED RECRUITER DASHBOARD CONTAINER
  // -------------------------------------------------------------
  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-4" id="admin-secured-dashboard">
      
      {/* Upper Utilities Bar */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 pt-2 border-b border-slate-100 dark:border-slate-800/40 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <LayoutDashboard className="h-5 w-5 text-indigo-500 shrink-0" />
            <h1 className="text-xl md:text-2xl font-display font-extrabold text-slate-800 dark:text-white tracking-tight">
              Recruitment Analytics & Screening Core
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Internal recruiter administration node. Authenticated securely as <span className="text-blue-600 dark:text-blue-400 font-semibold">Chief HR Recruiter</span>
          </p>
        </div>

        <div className="flex gap-2.5 sm:self-center">
          <button
            id="refresh-data-btn"
            onClick={fetchDashboardData}
            className="p-2 border border-slate-200/50 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-slate-500 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 cursor-pointer text-xs flex items-center justify-center shadow-xs"
            title="Refresh database"
          >
            <RefreshCw className={`h-4.5 w-4.5 ${dataLoading ? "animate-spin" : ""}`} />
          </button>

          <button
            id="export-csv-btn"
            onClick={handleTriggerExport}
            className="py-2 px-3.5 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
          >
            <DownloadCloud className="h-4 w-4" /> Export CSV (Excel)
          </button>

          <button
            id="admin-logout-btn"
            onClick={handleAdminSignOut}
            className="py-2 px-3.5 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-600 rounded-xl font-semibold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <LogOut className="h-4 w-4" /> Exit Console
          </button>
        </div>
      </div>

      {/* METRIC CORE CARDS GRID (Selected / Rejected / Active count stats) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Total stats */}
        <motion.div 
          whileHover={{ y: -3 }}
          className="glass-card rounded-2xl p-4 flex items-center gap-4 border border-slate-200/50 dark:border-slate-800/40 shadow-sm"
        >
          <div className="h-10 w-10 shrink-0 rounded-xl bg-blue-500/15 flex items-center justify-center text-blue-500">
            <Clipboard className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 block uppercase tracking-wider font-display">Applications</span>
            <span className="text-xl md:text-2xl font-black font-mono text-slate-800 dark:text-white leading-none mt-0.5">
              {dashboardStats?.totalApplications ?? 0}
            </span>
          </div>
        </motion.div>

        {/* New applications stats */}
        <motion.div 
          whileHover={{ y: -3 }}
          className="glass-card rounded-2xl p-4 flex items-center gap-4 border border-slate-200/50 dark:border-slate-800/40 shadow-sm"
        >
          <div className="h-10 w-10 shrink-0 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-500">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 block uppercase tracking-wider font-display">New Screening</span>
            <span className="text-xl md:text-2xl font-black font-mono text-slate-800 dark:text-white leading-none mt-0.5">
              {dashboardStats?.newApplications ?? 0}
            </span>
          </div>
        </motion.div>

        {/* Selected candidates stats */}
        <motion.div 
          whileHover={{ y: -3 }}
          className="glass-card rounded-2xl p-4 flex items-center gap-4 border border-slate-200/50 dark:border-slate-800/40 shadow-sm"
        >
          <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-500">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 block uppercase tracking-wider font-display">Selected</span>
            <span className="text-xl md:text-2xl font-black font-mono text-slate-800 dark:text-white leading-none mt-0.5">
              {dashboardStats?.selectedCandidates ?? 0}
            </span>
          </div>
        </motion.div>

        {/* Rejected candidates stats */}
        <motion.div 
          whileHover={{ y: -3 }}
          className="glass-card rounded-2xl p-4 flex items-center gap-4 border border-slate-200/50 dark:border-slate-800/40 shadow-sm"
        >
          <div className="h-10 w-10 shrink-0 rounded-xl bg-rose-500/15 flex items-center justify-center text-rose-500">
            <UserX className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 block uppercase tracking-wider font-display">Rejected</span>
            <span className="text-xl md:text-2xl font-black font-mono text-slate-800 dark:text-white leading-none mt-0.5">
              {dashboardStats?.rejectedCandidates ?? 0}
            </span>
          </div>
        </motion.div>
      </div>

      {/* RECHARTS DATA VISUALIZATION GRAPH GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6 font-sans">
        
        {/* CHART 1: Area Chart - Submissions Timeline Flow */}
        <div className="glass-card rounded-2xl p-4 border border-slate-200/50 dark:border-slate-800/40 col-span-1 lg:col-span-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4 font-display">
            Weekly Recruitment Velocity Flow (Timeline)
          </h3>
          <div className="h-60 w-full text-xs">
            {dashboardStats?.timelineStats && dashboardStats.timelineStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboardStats.timelineStats} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.12)" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} stroke="rgba(148, 163, 184, 0.5)" />
                  <YAxis tickLine={false} axisLine={false} stroke="rgba(148, 163, 184, 0.5)" allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ 
                      background: "rgba(15, 23, 42, 0.85)", 
                      borderRadius: "8px", 
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "#fff"
                    }} 
                  />
                  <Area type="monotone" dataKey="count" name="Applications Submitted" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 font-mono">No submissions tracked on graph timeline</div>
            )}
          </div>
        </div>

        {/* CHART 2: Doughnut Pie Chart - Application Status Breakdown */}
        <div className="glass-card rounded-2xl p-4 border border-slate-200/50 dark:border-slate-800/40">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4 font-display">
            State Stage Pipelines
          </h3>
          <div className="h-60 w-full relative flex items-center justify-center">
            {statusStatsArray.some(stat => stat.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusStatsArray.filter(stat => stat.value > 0)}
                    cx="50%"
                    cy="45%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusStatsArray.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      background: "rgba(15, 23, 42, 0.85)", 
                      borderRadius: "8px", 
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "#fff"
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-400 font-mono text-xs">No records available for visual pipelines</div>
            )}

            {/* Custom overlay Legend inside of Pie Chart box */}
            <div className="absolute inset-x-0 bottom-1 flex flex-wrap justify-center gap-x-3 gap-y-1 px-1 text-[10px]">
              {statusStatsArray.map((item, idx) => (
                <div className="flex items-center gap-1.5" key={item.name}>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="text-slate-500 dark:text-slate-400 capitalize">{item.name} ({item.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CHART 3: Bar Chart - Open Position demand metrics */}
        <div className="glass-card rounded-2xl p-4 border border-slate-200/50 dark:border-slate-800/40 col-span-1 lg:col-span-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4 font-display">
            Applicants distributed by Positions Applied For
          </h3>
          <div className="h-56 w-full text-xs">
            {positionStatsArray.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={positionStatsArray} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.1)" />
                  <XAxis dataKey="name" stroke="rgba(148, 163, 184, 0.5)" tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(148, 163, 184, 0.5)" tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ 
                      background: "rgba(15, 23, 42, 0.85)", 
                      borderRadius: "8px", 
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "#fff"
                    }} 
                  />
                  <Bar dataKey="applicants" name="Candidates count" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={45}>
                    {positionStatsArray.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 font-mono">No positional statistics loaded</div>
            )}
          </div>
        </div>
      </div>

      {/* CORE DATABASE FILTERING UTILITY ROW */}
      <div className="glass-card rounded-2xl p-4 border border-slate-200/50 dark:border-slate-800/40 mb-6 flex flex-col gap-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 font-display flex items-center gap-1.5">
          <Filter className="h-4 w-4" /> Filters & Query Engine
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Keywork Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search candidate name, email, skills..."
              value={searchPhrase}
              onChange={(e) => setSearchPhrase(e.target.value)}
              className="glass-input pl-9 outline-hidden py-2.5 px-4 rounded-xl text-xs w-full text-slate-700 dark:text-slate-200"
            />
          </div>

          {/* Position Selector */}
          <select
            value={filterPosition}
            onChange={(e) => setFilterPosition(e.target.value)}
            className="glass-input outline-hidden py-2.5 px-4 rounded-xl text-xs w-full text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <option value="">By All Positions</option>
            {POSITIONS.map(p => (
              <option value={p} key={p}>{p}</option>
            ))}
          </select>

          {/* Status selector */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="glass-input outline-hidden py-2.5 px-4 rounded-xl text-xs w-full text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <option value="">By All Stages</option>
            <option value="New">New Applications</option>
            <option value="Under Review">Under Review</option>
            <option value="Interview Scheduled">Interview Scheduled</option>
            <option value="Selected">Selected</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* Date Selector */}
          <input
            type="date"
            placeholder="Submissions Date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="glass-input outline-hidden py-2.5 px-4 rounded-xl text-xs w-full text-slate-700 dark:text-slate-200 cursor-pointer"
          />
        </div>
      </div>

      {/* CORE CANDIDATE DIRECTORY WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Candidates Listings column (Table on Desktop, cardlist on mobile) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-card rounded-2xl overflow-hidden border border-slate-200/50 dark:border-slate-800/40">
            <div className="p-4 bg-slate-50/50 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 font-display uppercase tracking-widest">
                Active Listings ({applications.length} Candidates matched)
              </span>
              {dataLoading && <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />}
            </div>

            {applications.length === 0 ? (
              <div className="p-12 text-center text-slate-400 font-mono">
                No job applications matched the filter specifications.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-850 overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[500px]">
                  <thead>
                    <tr className="bg-slate-50/30 dark:bg-slate-900/20 text-[10px] text-slate-400 uppercase tracking-wider font-semibold font-display">
                      <th className="p-4">Name & Address</th>
                      <th className="p-4">Post details</th>
                      <th className="p-4">Submission Date</th>
                      <th className="p-4">Stage Status</th>
                      <th className="p-4 text-center">Action Panel</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {applications.map((cand) => (
                      <tr 
                        key={cand.id} 
                        className={`text-xs hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors cursor-pointer ${selectedCandidate?.id === cand.id ? "bg-blue-500/5 dark:bg-blue-500/10" : ""}`}
                        onClick={() => {
                          setSelectedCandidate(cand);
                          setReviewNoteField(cand.notes || "");
                        }}
                      >
                        <td className="p-4">
                          <div className="font-bold text-slate-800 dark:text-white capitalize">{cand.personalInfo.fullName}</div>
                          <div className="text-[10px] text-slate-400">{cand.personalInfo.email}</div>
                        </td>
                        <td className="p-4 font-medium text-slate-600 dark:text-slate-300">
                          {cand.applicationDetails.positionAppliedFor}
                        </td>
                        <td className="p-4 font-mono text-[10px] text-slate-400">
                          {new Date(cand.submissionDate).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric"
                          })}
                        </td>
                        <td className="p-4">
                          <span className={`inline-block py-0.5 px-2.5 text-[10px] uppercase font-bold tracking-wider rounded-full ${
                            cand.status === "New" ? "bg-cyan-500/10 text-cyan-600" :
                            cand.status === "Under Review" ? "bg-amber-500/10 text-amber-600" :
                            cand.status === "Interview Scheduled" ? "bg-indigo-500/10 text-indigo-600" :
                            cand.status === "Selected" ? "bg-emerald-500/10 text-emerald-600" :
                            "bg-rose-500/10 text-rose-600"
                          }`}>
                            {cand.status}
                          </span>
                        </td>
                        <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedCandidate(cand);
                                setReviewNoteField(cand.notes || "");
                              }}
                              className="p-1.5 border border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900/60 text-indigo-500 rounded-lg hover:border-indigo-400 transition-colors"
                              title="Review details"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDismissCandidate(cand.id)}
                              className="p-1.5 border border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900/60 text-red-500 rounded-lg hover:border-red-400 transition-colors"
                              title="Delete record"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Selected Candidate Detailed Inspection Workspace COLUMN */}
        <div className="lg:col-span-1">
          <AnimatePresence mode="wait">
            {selectedCandidate ? (
              <motion.div
                key={selectedCandidate.id}
                initial={{ transform: "scale(0.98)", opacity: 0 }}
                animate={{ transform: "scale(1)", opacity: 1 }}
                exit={{ transform: "scale(0.98)", opacity: 0 }}
                className="glass-card rounded-2xl border border-slate-200/50 dark:border-slate-800/40 divide-y divide-slate-100 dark:divide-slate-850 p-5 overflow-hidden"
              >
                {/* Header Information panel */}
                <div className="pb-4 flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-black text-slate-800 dark:text-white font-display mb-0.5 uppercase tracking-wide">
                      Selected Bio-Data Profile
                    </h3>
                    <p className="text-[10px] text-slate-400">Inspecting Application database node</p>
                  </div>
                  <button 
                    onClick={() => setSelectedCandidate(null)}
                    className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Candidate avatar and position applied badge */}
                <div className="py-4 flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full overflow-hidden shrink-0 border border-slate-200/60 dark:border-slate-800 bg-slate-100 flex items-center justify-center">
                    {selectedCandidate.documentsInfo?.photoPath ? (
                      <img 
                        src={selectedCandidate.documentsInfo.photoPath} 
                        alt="Photo Profile Thumbnail"
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          // Fallsafe to icon representation on upload error
                          (e.target as any).src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop";
                        }}
                      />
                    ) : (
                      <UserCheck className="h-6 w-6 text-slate-400" />
                    )}
                  </div>
                  <div className="overflow-hidden">
                    <span className="text-xs uppercase tracking-widest font-mono text-blue-500 block leading-none font-bold mb-1">
                      #{selectedCandidate.id.substring(0,8)}
                    </span>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white capitalize truncate">{selectedCandidate.personalInfo.fullName}</h4>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{selectedCandidate.personalInfo.city}, {selectedCandidate.personalInfo.state}</p>
                  </div>
                </div>

                {/* Status Update Action Bar */}
                <div className="py-4 space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-display">Update Stage Status</span>
                  
                  <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                    <button
                      onClick={() => handleModifyCandidateStatus(selectedCandidate.id, "Under Review")}
                      disabled={actionUpdating}
                      className="py-1.5 px-2 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 text-amber-600 rounded-lg font-bold cursor-pointer transition-colors"
                    >
                      Under Review
                    </button>
                    <button
                      onClick={() => handleModifyCandidateStatus(selectedCandidate.id, "Interview Scheduled")}
                      disabled={actionUpdating}
                      className="py-1.5 px-2 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 text-indigo-600 rounded-lg font-bold cursor-pointer transition-colors"
                    >
                      Interview Invite
                    </button>
                    <button
                      onClick={() => handleModifyCandidateStatus(selectedCandidate.id, "Selected")}
                      disabled={actionUpdating}
                      className="py-1.5 px-2 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/25 text-emerald-600 rounded-lg font-bold cursor-pointer transition-colors"
                    >
                      Select Role
                    </button>
                    <button
                      onClick={() => handleModifyCandidateStatus(selectedCandidate.id, "Rejected")}
                      disabled={actionUpdating}
                      className="py-1.5 px-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/25 text-rose-600 rounded-lg font-bold cursor-pointer transition-colors"
                    >
                      Reject Profile
                    </button>
                  </div>
                </div>

                {/* Candidate academic qualification stats */}
                <div className="py-4 text-xs space-y-2 leading-relaxed">
                  <div className="flex gap-2 text-[11px]"><span className="text-slate-400 font-medium shrink-0 w-20">Qualification:</span> <span className="font-bold text-slate-700 dark:text-slate-200">{selectedCandidate.educationInfo.highestQualification}</span></div>
                  <div className="flex gap-2 text-[11px]"><span className="text-slate-400 font-medium shrink-0 w-20">University:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.educationInfo.university} (Class of '{selectedCandidate.educationInfo.passingYear})</span></div>
                  <div className="flex gap-2 text-[11px]"><span className="text-slate-400 font-medium shrink-0 w-20">GPA Score:</span> <span className="font-bold text-emerald-600 dark:text-emerald-400">{selectedCandidate.educationInfo.cgpaPercentage}</span></div>
                </div>

                {/* Professional details */}
                <div className="py-4 text-xs space-y-2 leading-relaxed">
                  <div className="flex gap-2 text-[11px]">
                    <span className="text-slate-400 font-medium shrink-0 w-20">Experienced:</span> 
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      {selectedCandidate.experienceInfo.isExperienced 
                        ? `Yes (${selectedCandidate.experienceInfo.experienceYears} Years)` 
                        : "No (Fresher Entry)"}
                    </span>
                  </div>
                  {selectedCandidate.experienceInfo.isExperienced && (
                    <>
                      <div className="flex gap-2 text-[11px]"><span className="text-slate-400 font-medium shrink-0 w-20">Designation:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.experienceInfo.designation}</span></div>
                      <div className="flex gap-2 text-[11px]"><span className="text-slate-400 font-medium shrink-0 w-20">Old Company:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.experienceInfo.companyName}</span></div>
                    </>
                  )}
                  <div className="flex gap-2 text-[11px]"><span className="text-slate-400 font-medium shrink-0 w-20">Compensation:</span> <span className="text-slate-700 dark:text-slate-200 font-semibold">{selectedCandidate.applicationDetails.expectedSalary}</span></div>
                  <div className="flex gap-2 text-[11px]"><span className="text-slate-400 font-medium shrink-0 w-20">Notice Period:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.applicationDetails.noticePeriod}</span></div>
                </div>

                {/* Candidate technical and soft skill strings */}
                <div className="py-4 space-y-2 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Technical Toolkits</span>
                    <p className="text-slate-700 dark:text-slate-300 font-medium text-[11px] leading-tight">{selectedCandidate.skillsInfo.technicalSkills}</p>
                  </div>
                  <div className="pt-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Soft Skills</span>
                    <p className="text-slate-700 dark:text-slate-300 font-medium text-[11px] leading-tight">{selectedCandidate.skillsInfo.softSkills}</p>
                  </div>
                </div>

                {/* Resume Download panel file anchors */}
                <div className="py-4 flex gap-3">
                  <a
                    href={selectedCandidate.documentsInfo.resumePath === "resume-mock.pdf" ? "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" : selectedCandidate.documentsInfo.resumePath}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 px-3 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-center font-bold text-[11px] rounded-xl flex items-center justify-center gap-1.5 transition-all"
                  >
                    <FileText className="h-4 w-4 shrink-0" /> View Resume PDF
                  </a>
                  {selectedCandidate.documentsInfo.resumePath !== "resume-mock.pdf" && (
                    <a
                      href={selectedCandidate.documentsInfo.resumePath}
                      download={selectedCandidate.documentsInfo.resumeName}
                      className="p-2 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-300 rounded-xl hover:bg-slate-100 transition-colors flex items-center justify-center"
                      title="Download original file"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  )}
                </div>

                {/* Screen Feedback & Recruiter Notes input area */}
                <div className="py-4 space-y-2">
                  <label htmlFor="screeningNotes" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-display">Notes & Review Comments</label>
                  <textarea
                    id="screeningNotes"
                    placeholder="Enter screening feedback, test score notes, or meeting links..."
                    value={reviewNoteField}
                    onChange={(e) => setReviewNoteField(e.target.value)}
                    rows={2}
                    className="glass-input text-[11px] w-full outline-hidden p-2.5 rounded-xl text-slate-800 dark:text-white resize-none"
                  />
                  <button
                    onClick={handleSaveNotes}
                    className="w-full py-1.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold text-[10px] rounded-lg tracking-wide border border-transparent dark:border-slate-800/80 cursor-pointer flex items-center justify-center gap-1 transition-all"
                  >
                    <Send className="h-3 w-3" /> Save Screening Feedbacks
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="glass-card rounded-2xl p-8 text-center text-slate-400/80 border border-slate-200/50 dark:border-slate-800/40">
                <Clipboard className="h-10 w-10 mx-auto text-slate-350/80 mb-2" />
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest font-display">Inspection workspace empty</h4>
                <p className="text-[10px] text-slate-450 mt-1">Select any candidate item in the lists to manage status logs, reviews, screening notes, and files downloads.</p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
