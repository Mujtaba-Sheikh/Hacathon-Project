import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../services/firebase';
import { useUser } from '../contexts/UserContext';
import { Card } from '../components/ui/Card';
import { Tag } from '../components/ui/Tag';
import { Trophy, ShieldCheck, Flame, Star, TrendingUp } from 'lucide-react';

interface LeaderboardUser {
  id: string;
  name: string;
  trustScore: number;
  contributions: number;
  badges: string[];
  roles: string[];
}

export default function LeaderboardPage() {
  const { user } = useUser();
  const [topUsers, setTopUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'users'),
      orderBy('trustScore', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as LeaderboardUser[];
      setTopUsers(data);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-[#f5f5f0]">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Header Block */}
        <div className="bg-[#141414] rounded-[48px] p-16 text-white relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center border border-orange-500/30">
                 <Trophy className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400">Community Graph / Top Mentors</p>
            </div>
            <h1 className="text-7xl font-bold tracking-tight leading-[0.85] max-w-4xl">
              Honoring those who build <br />
              the <span className="text-emerald-500 italic">trust ecosystem.</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl">
              Our trust graph is powered by contribution history, solved requests, and community peer-review. 
              Top helpers unlock premium platform signals.
            </p>
          </div>
          <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/5 rounded-full blur-[140px]" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Stats & Insights Sidebar */}
          <div className="lg:col-span-4 space-y-8">
             <div className="space-y-6 sticky top-32">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">Trust Metrics</p>
                  <h2 className="text-4xl font-bold text-gray-900 leading-tight">How trust works at HelpHub.</h2>
                </div>

                <div className="space-y-4">
                  {[
                    { icon: ShieldCheck, title: "Verified contributions", desc: "Trust points are awarded only after the requester marks a task as solved." },
                    { icon: Flame, title: "Daily streaks", desc: "Mentors who contribute daily receive a momentum multiplier on their profile." },
                    { icon: TrendingUp, title: "Evolving reputation", desc: "Long-form impact is tracked to create a professional community graph." }
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4 p-6 bg-white rounded-3xl border border-gray-100 shadow-sm transition-transform hover:scale-[1.02]">
                       <div className="w-12 h-12 shrink-0 rounded-2xl bg-gray-50 flex items-center justify-center text-[#141414]">
                          <item.icon className="w-6 h-6" />
                       </div>
                       <div className="space-y-1">
                          <p className="font-bold text-gray-900">{item.title}</p>
                          <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                       </div>
                    </div>
                  ))}
                </div>
             </div>
          </div>

          {/* Leaderboard Table */}
          <div className="lg:col-span-8">
             <Card className="p-10 border-gray-100 overflow-hidden">
                <div className="flex justify-between items-center border-b border-gray-50 pb-8 mb-8">
                   <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Top Community Contributors</p>
                   <p className="text-xs font-bold uppercase tracking-widest text-emerald-500">Live Rankings</p>
                </div>

                <div className="space-y-3">
                   <AnimatePresence mode="popLayout">
                    {topUsers.map((user, i) => (
                      <motion.div
                        key={user.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="group flex flex-col md:flex-row items-center md:justify-between py-6 px-4 hover:bg-gray-50 rounded-3xl border border-transparent hover:border-gray-100 transition-all gap-6"
                      >
                         <div className="flex items-center gap-6 flex-1 w-full md:w-auto">
                            <div className={cn(
                              "w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xl shrink-0 transition-transform group-hover:scale-110",
                              i === 0 ? "bg-amber-100 text-amber-700 ring-2 ring-amber-500/20" :
                              i === 1 ? "bg-slate-100 text-slate-700" :
                              i === 2 ? "bg-orange-50 text-orange-700" :
                              "bg-gray-50 text-gray-400"
                            )}>
                               {i + 1}
                            </div>
                            
                            <div className="flex items-center gap-4">
                               <div className="w-14 h-14 rounded-2xl bg-emerald-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-emerald-500/20">
                                  {user.name[0]}
                               </div>
                               <div className="space-y-0.5">
                                  <div className="flex items-center gap-2">
                                     <h3 className="font-bold text-lg text-gray-900 leading-tight">{user.name}</h3>
                                     {i === 0 && <Star className="w-4 h-4 text-amber-500 fill-amber-500" />}
                                  </div>
                                  <div className="flex flex-wrap gap-1.5 pt-1">
                                     {user.badges.slice(0, 2).map(b => (
                                       <span key={b} className="text-[10px] font-bold uppercase tracking-tighter bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">{b}</span>
                                     ))}
                                  </div>
                               </div>
                            </div>
                         </div>

                         <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-end">
                            <div className="text-center md:text-right space-y-0.5 min-w-[100px]">
                               <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Contributions</p>
                               <p className="text-2xl font-bold text-gray-900">{user.contributions}</p>
                            </div>
                            <div className="text-center md:text-right space-y-0.5 min-w-[80px]">
                               <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">Trust Score</p>
                               <p className="text-2xl font-bold text-emerald-500">{user.trustScore}%</p>
                            </div>
                         </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {topUsers.length === 0 && !loading && (
                    <div className="py-20 text-center text-gray-400 italic">
                      The leaderboard is empty. Start contributing to see your name here!
                    </div>
                  )}
                </div>
             </Card>
          </div>

        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
