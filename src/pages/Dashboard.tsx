import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useUser } from '../contexts/UserContext';
import { Card } from '../components/ui/Card';
import { Tag } from '../components/ui/Tag';
import { Button } from '../components/ui/Button';
import { BrainCircuit, TrendingUp, Users, CheckCircle2, Star, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { user, profile } = useUser();
  const [stats, setStats] = useState({
    activeRequests: 0,
    myContributions: 0,
    impactScore: 0,
  });
  const [recentNotifications, setRecentNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    // Simulate fetching dashboard stats
    // In a real app, these would be real aggregate queries or counter docs
    setStats({
      activeRequests: 12,
      myContributions: profile?.contributions || 0,
      impactScore: (profile?.trustScore || 85) * 1.2,
    });

    // Mock recent activity for the UI feel
    setRecentNotifications([
      { id: 1, type: 'status_change', content: 'Your request "React help" was marked as solved!', time: '2h ago' },
      { id: 2, type: 'new_match', content: 'Hassan Ali offered to help with your project.', time: '5h ago' },
      { id: 3, type: 'reputation_boost', content: 'You earned the "Community Pillar" badge!', time: '1d ago' },
    ]);
  }, [user, profile]);

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-[#f5f5f0]">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">User Dashboard</p>
            <h1 className="text-5xl font-bold tracking-tight text-gray-900 border-l-4 border-emerald-500 pl-6 py-1">
              Welcome back, {profile?.name || 'Explorer'}.
            </h1>
            <p className="text-gray-500 text-lg ml-6">Tracking your community pulse and reputation growth.</p>
          </div>
          <Link to="/requests/create">
            <Button className="px-8 py-5 rounded-3xl text-lg shadow-xl shadow-emerald-500/10">
              New Help Request
            </Button>
          </Link>
        </div>

        {/* Top Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <Card className="p-8 border-gray-100 flex justify-between items-center group hover:bg-[#141414] hover:text-white transition-all duration-500">
              <div className="space-y-1">
                 <p className="text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-gray-500">Active Signals</p>
                 <p className="text-5xl font-bold tracking-tight">{stats.activeRequests}</p>
                 <p className="text-xs text-gray-500 group-hover:text-emerald-400">Open community requests</p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-white/10 group-hover:text-white">
                 <TrendingUp className="w-8 h-8" />
              </div>
           </Card>

           <Card className="p-8 border-gray-100 flex justify-between items-center group hover:bg-[#141414] hover:text-white transition-all duration-500">
              <div className="space-y-1">
                 <p className="text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-gray-500">Contribution Count</p>
                 <p className="text-5xl font-bold tracking-tight">{stats.myContributions}</p>
                 <p className="text-xs text-gray-500 group-hover:text-emerald-400">Validated supports provided</p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-white/10 group-hover:text-white">
                 <CheckCircle2 className="w-8 h-8" />
              </div>
           </Card>

           <Card className="p-8 border-gray-100 flex justify-between items-center group hover:bg-[#141414] hover:text-white transition-all duration-500">
              <div className="space-y-1">
                 <p className="text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-gray-500">Impact Score</p>
                 <p className="text-5xl font-bold tracking-tight">{Math.floor(stats.impactScore)}</p>
                 <p className="text-xs text-gray-500 group-hover:text-emerald-400">Reputation metric (Top 10%)</p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 group-hover:bg-white/10 group-hover:text-white">
                 <Star className="w-8 h-8" />
              </div>
           </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* AI Pulse Sidebar */}
          <div className="lg:col-span-5 space-y-10">
             <Card className="bg-[#141414] text-white p-10 space-y-8 rounded-[48px] relative overflow-hidden">
                <div className="relative z-10 space-y-6">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white">
                         <BrainCircuit className="w-6 h-6" />
                      </div>
                      <h2 className="text-xl font-bold">The Community Pulse</h2>
                   </div>
                   
                   <div className="space-y-6">
                      <div className="space-y-2">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">AI Demand Analysis</p>
                        <p className="text-gray-300 text-sm leading-relaxed italic">
                          "Currently seeing a surge in <b>React</b> and <b>UI/UX</b> requests within Batch 17. Mentors with JavaScript debugging skills are in highest demand this evening."
                        </p>
                      </div>

                      <div className="space-y-4">
                         <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Trending Topics</p>
                         <div className="flex flex-wrap gap-2">
                            {['React Hooks', 'Tailwind CSS', 'Firebase Rules', 'Portfolio Review', 'Next.js'].map(t => (
                              <Tag key={t} className="bg-white/5 border border-white/10 text-gray-300 rounded-lg">{t}</Tag>
                            ))}
                         </div>
                      </div>

                      <div className="pt-6 border-t border-white/5 flex items-center gap-4">
                         <div className="flex -space-x-3">
                           {[1,2,3,4].map(i => (
                             <div key={i} className="w-10 h-10 rounded-full border-2 border-[#141414] bg-emerald-700 flex items-center justify-center font-bold text-xs">
                               {String.fromCharCode(64 + i)}
                             </div>
                           ))}
                         </div>
                         <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">4 Top Mentors Online</p>
                      </div>
                   </div>
                </div>
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-[60px]" />
             </Card>

             <div className="space-y-4 px-2">
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">Recent Signals</h3>
                <div className="space-y-3">
                   {recentNotifications.map(n => (
                     <div key={n.id} className="p-5 bg-white rounded-[24px] border border-gray-100 flex items-start gap-4 shadow-sm">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2 shrink-0" />
                        <div className="flex-1">
                           <p className="text-sm font-medium text-gray-900 leading-snug">{n.content}</p>
                           <p className="text-[10px] font-bold text-gray-400 uppercase mt-1">{n.time}</p>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>

          {/* Main View - Simplified My Requests for demo */}
          <div className="lg:col-span-7 space-y-8">
             <div className="flex justify-between items-end px-2">
                <div className="space-y-1">
                   <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Your Activity</h2>
                   <p className="text-sm text-gray-500 italic">Manage your open requests and helper offers.</p>
                </div>
                <Link to="/profile" className="text-xs font-bold text-emerald-600 hover:underline uppercase tracking-widest">Full reputation history</Link>
             </div>

             <div className="space-y-4">
                <Card className="p-8 border-gray-100 hover:border-emerald-200 transition-colors">
                   <div className="flex justify-between items-start mb-4">
                      <Tag variant="category">Programming</Tag>
                      <Tag variant="urgency-high">High Urgency</Tag>
                   </div>
                   <h3 className="text-xl font-bold text-gray-900 group-hover:text-emerald-700">Need help with TypeScript Generic types in React components</h3>
                   <p className="text-sm text-gray-500 mt-2 line-clamp-2 italic">I am struggling to pass a generic type to a reusable table component. Any mentor who has experience with advanced TS would be great...</p>
                   
                   <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-50">
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                           <Users className="w-4 h-4 text-gray-400" />
                           <span className="text-xs font-bold text-gray-500">3 Helpers signal</span>
                        </div>
                        <div className="flex items-center gap-2">
                           <CheckCircle2 className="w-4 h-4 text-gray-400" />
                           <span className="text-xs font-bold text-gray-500">In Progress</span>
                        </div>
                      </div>
                      <Link to="/messages">
                        <Button variant="outline" size="sm" className="rounded-xl px-4 py-2 text-xs">
                          Go to context chat
                        </Button>
                      </Link>
                   </div>
                </Card>

                <div className="p-10 border-2 border-dashed border-gray-200 rounded-[32px] text-center space-y-4">
                   <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto text-gray-300">
                      <Users className="w-6 h-6" />
                   </div>
                   <p className="text-sm text-gray-400 italic font-medium">Additional community activities will populate here as you interact.</p>
                   <Link to="/explore">
                    <Button variant="ghost" size="sm" className="text-xs font-bold uppercase tracking-widest text-[#141414]">View community feed</Button>
                   </Link>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
