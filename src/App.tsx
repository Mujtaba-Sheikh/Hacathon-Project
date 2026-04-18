import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useEffect, useState } from 'react';
import { User } from 'firebase/auth'; // Added User import
import { useUser } from './contexts/UserContext';
import AuthPage from './pages/Auth';
import OnboardingPage from './pages/Onboarding';
import CreateRequestPage from './pages/CreateRequest';
import ExplorePage from './pages/Explore';
import RequestDetailPage from './pages/RequestDetail';
import MessagesPage from './pages/Messages';
import LeaderboardPage from './pages/Leaderboard';
import DashboardPage from './pages/Dashboard';
import ProfilePage from './pages/Profile';

// Pages - We will build these core by core
const Home = () => (
  <div className="min-h-screen py-20 px-6">
    <div className="max-w-7xl mx-auto space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">SMIT Grand Coding Night 2026</p>
          <h1 className="text-6xl md:text-8xl font-bold tracking-tight text-gray-900 leading-[0.9]">
            Find help faster.<br />
            Become help that <br />
            <span className="text-emerald-600 italic">matters.</span>
          </h1>
          <p className="max-w-xl text-lg text-gray-500 leading-relaxed">
            HelpHub AI is a community-powered support network for students, mentors, creators, and builders. 
            Ask for help, offer help, track impact, and let AI surface smarter matches across the platform.
          </p>
          <div className="flex gap-4 pt-4">
            <Link to="/auth">
              <button className="bg-[#009383] text-white px-8 py-4 rounded-full font-semibold hover:bg-[#007b6e] transition-all active:scale-95 shadow-lg shadow-emerald-500/20">
                Join the platform
              </button>
            </Link>
            <Link to="/explore">
              <button className="bg-white border border-gray-200 text-gray-900 px-8 py-4 rounded-full font-semibold hover:bg-gray-50 transition-all active:scale-95">
                Explore feed
              </button>
            </Link>
          </div>
        </div>
        
        <div className="w-full md:w-[400px] bg-[#141414] rounded-[32px] p-8 text-white space-y-8">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">Live product feel</p>
          </div>
          <h2 className="text-4xl font-bold leading-tight">More than a form. More like an ecosystem.</h2>
          <p className="text-gray-400 text-sm">A polished multi-page experience inspired by modern product platforms, with AI snapshots and dynamic signals built directly into the UI.</p>
          
          <div className="space-y-4 pt-4">
            {[
              { title: "AI request intelligence", desc: "Auto-categorization, urgency detection, and smart suggestions." },
              { title: "Community trust graph", desc: "Badges, helper rankings, and contribution history." },
              { title: "100% Real-time", desc: "Live community signals and instant messaging." }
            ].map((item, i) => (
              <div key={i} className="p-4 bg-white/5 rounded-2xl border border-white/10">
                <p className="font-semibold text-sm mb-1">{item.title}</p>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Community Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Members", value: "384+", sub: "Students, mentors, and helpers in the loop." },
          { label: "Requests", value: "72+", sub: "Support posts shared across learning journeys." },
          { label: "Solved", value: "69+", sub: "Problems resolved through fast community action." }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[32px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-100 italic transition-transform hover:-translate-y-1">
             <p className="text-xs uppercase tracking-widest text-gray-400 font-bold mb-4">{stat.label}</p>
             <p className="text-5xl font-bold text-gray-900 mb-2">{stat.value}</p>
             <p className="text-sm text-gray-500 not-italic">{stat.sub}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const Navbar = ({ user }: { user: User | null }) => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-6 pointer-events-none">
      <div className="max-w-7xl mx-auto flex justify-between items-center pointer-events-auto">
        <Link to="/" className="flex items-center gap-2 bg-white/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/50 shadow-sm transition-transform hover:scale-105">
          <div className="w-8 h-8 rounded-lg bg-[#009383] flex items-center justify-center text-white font-bold text-lg">H</div>
          <span className="font-bold text-gray-900 tracking-tight">HelpHub AI</span>
        </Link>
        
        <div className="flex items-center gap-2 bg-white/80 backdrop-blur-md px-2 py-2 rounded-full border border-white/50 shadow-sm">
          {!user ? (
            <>
              <Link to="/" className={cn("px-4 py-1.5 rounded-full text-sm font-medium transition-all", isActive("/") ? "bg-[#e0f2f1] text-[#00796b]" : "text-gray-500 hover:text-gray-900")}>Home</Link>
              <Link to="/explore" className={cn("px-4 py-1.5 rounded-full text-sm font-medium transition-all", isActive("/explore") ? "bg-[#e0f2f1] text-[#00796b]" : "text-gray-500 hover:text-gray-900")}>Explore</Link>
              <Link to="/leaderboard" className={cn("px-4 py-1.5 rounded-full text-sm font-medium transition-all", isActive("/leaderboard") ? "bg-[#e0f2f1] text-[#00796b]" : "text-gray-500 hover:text-gray-900")}>Leaderboard</Link>
              <Link to="/auth">
                <button className="bg-[#009383] text-white px-5 py-1.5 rounded-full text-sm font-semibold hover:bg-[#007b6e] transition-all shadow-md shadow-emerald-500/10">Join the platform</button>
              </Link>
            </>
          ) : (
            <>
              <Link to="/dashboard" className={cn("px-4 py-1.5 rounded-full text-sm font-medium transition-all", isActive("/dashboard") ? "bg-[#e0f2f1] text-[#00796b]" : "text-gray-500 hover:text-gray-900")}>Dashboard</Link>
              <Link to="/explore" className={cn("px-4 py-1.5 rounded-full text-sm font-medium transition-all", isActive("/explore") ? "bg-[#e0f2f1] text-[#00796b]" : "text-gray-500 hover:text-gray-900")}>Explore</Link>
              <Link to="/requests/create" className={cn("px-4 py-1.5 rounded-full text-sm font-medium transition-all", isActive("/requests/create") ? "bg-[#e0f2f1] text-[#00796b]" : "text-gray-500 hover:text-gray-900")}>Create Request</Link>
              <Link to="/messages" className={cn("px-4 py-1.5 rounded-full text-sm font-medium transition-all", isActive("/messages") ? "bg-[#e0f2f1] text-[#00796b]" : "text-gray-500 hover:text-gray-900")}>Messages</Link>
              <Link to="/profile">
                <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-[#00796b] font-bold text-xs ring-2 ring-transparent hover:ring-emerald-400 transition-all cursor-pointer">
                  {user.displayName?.[0] || 'U'}
                </div>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const Placeholder = ({ title }: { title: string }) => (
  <div className="min-h-screen pt-32 px-6 flex flex-col items-center justify-center text-center">
    <h1 className="text-4xl font-bold text-gray-900 mb-4">{title}</h1>
    <p className="text-gray-500">This feature is coming in the next build core.</p>
    <Link to="/" className="mt-8 text-[#009383] font-semibold hover:underline">Go back home</Link>
  </div>
);

export default function App() {
  const { user, loading } = useUser();

  if (loading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-[#f5f5f0]">
      <motion.div 
        animate={{ scale: [1, 1.1, 1], rotate: [0, 90, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="w-12 h-12 rounded-2xl bg-[#009383] shadow-xl shadow-emerald-500/20"
      />
    </div>
  );

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#f5f5f0] text-gray-900 font-sans selection:bg-emerald-100 selection:text-emerald-900">
        <Navbar user={user} />
        
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <Home />
              </motion.div>
            } />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/requests/:requestId" element={<RequestDetailPage />} />
            <Route path="/requests/create" element={<CreateRequestPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Routes>
        </AnimatePresence>

        {/* Global background decoration */}
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/50 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-50/50 rounded-full blur-[120px]" />
        </div>
      </div>
    </BrowserRouter>
  );
}

// Utility to merge classes
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
