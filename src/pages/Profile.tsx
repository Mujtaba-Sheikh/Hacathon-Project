import React from 'react';
import { motion } from 'motion/react';
import { useUser } from '../contexts/UserContext';
import { Card } from '../components/ui/Card';
import { Tag } from '../components/ui/Tag';
import { Button } from '../components/ui/Button';
import { User, MapPin, Mail, Award, ShieldCheck, Github, LogOut, Settings } from 'lucide-react';
import { auth } from '../services/firebase';
import { useNavigate, Link } from 'react-router-dom';

export default function ProfilePage() {
  const { profile, user } = useUser();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
  };

  if (!profile) return null;

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-[#f5f5f0]">
      <div className="max-w-4xl mx-auto space-y-10">
        
        {/* Profile Card */}
        <Card className="p-12 relative overflow-hidden border-none shadow-2xl shadow-emerald-900/5">
           <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
              <div className="w-32 h-32 md:w-48 md:h-48 rounded-[48px] bg-emerald-500 flex items-center justify-center text-white text-7xl font-bold shadow-2xl shadow-emerald-500/20">
                 {profile.name[0]}
              </div>
              
              <div className="flex-1 text-center md:text-left space-y-4">
                 <div className="space-y-1">
                    <div className="flex flex-col md:flex-row items-center gap-3">
                       <h1 className="text-4xl font-bold tracking-tight text-gray-900">{profile.name}</h1>
                       <div className="flex gap-1">
                          {profile.badges.map(b => (
                            <span key={b} className="bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-tighter px-2 py-0.5 rounded-md flex items-center gap-1">
                               <Award className="w-3 h-3" /> {b}
                            </span>
                          ))}
                       </div>
                    </div>
                    <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-gray-500 font-medium">
                       <p className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {profile.location}</p>
                       <p className="flex items-center gap-1.5"><Mail className="w-4 h-4" /> {profile.email}</p>
                    </div>
                 </div>

                 <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
                    {profile.roles.map(role => (
                       <Tag key={role} variant="category">{role.replace('_', ' ')}</Tag>
                    ))}
                 </div>
              </div>

              <div className="flex flex-col gap-3">
                 <Button variant="outline" className="rounded-2xl px-6 py-3 text-xs w-full">
                    <Settings className="w-4 h-4 mr-2" /> Edit Profile
                 </Button>
                 <Button variant="ghost" onClick={handleLogout} className="rounded-2xl px-6 py-3 text-xs w-full text-red-500 hover:bg-red-50 hover:text-red-600">
                    <LogOut className="w-4 h-4 mr-2" /> Sign Out
                 </Button>
              </div>
           </div>
           {/* Background Mesh */}
           <div className="absolute top-0 right-0 w-full h-full opacity-5 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-emerald-500 via-transparent to-transparent pointer-events-none" />
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           
           {/* Reputation & Stats */}
           <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 px-2">Trust & Impact Graph</h3>
              <Card className="p-8 space-y-8">
                 <div className="space-y-4">
                    <div className="flex justify-between items-end">
                       <p className="text-sm font-bold text-gray-900 uppercase tracking-widest">Platform Trust Score</p>
                       <p className="text-3xl font-black text-emerald-600">{profile.trustScore}%</p>
                    </div>
                    <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                       <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${profile.trustScore}%` }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          className="h-full bg-emerald-500 rounded-full" 
                       />
                    </div>
                    <p className="text-xs text-gray-400 italic font-medium">Verified by {profile.contributions} community contributions.</p>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 bg-gray-50 rounded-3xl space-y-1">
                       <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Contributions</p>
                       <p className="text-3xl font-bold text-gray-900">{profile.contributions}</p>
                    </div>
                    <div className="p-6 bg-gray-50 rounded-3xl space-y-1">
                       <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Helper Rank</p>
                       <p className="text-3xl font-bold text-gray-900">#42</p>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <div className="flex items-center gap-2">
                       <ShieldCheck className="w-5 h-5 text-emerald-600" />
                       <p className="text-xs font-bold uppercase tracking-widest text-[#141414]">Verified Skills</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                       {profile.skills.map(s => <Tag key={s} variant="skill" className="bg-white border-gray-100 shadow-sm">{s}</Tag>)}
                    </div>
                 </div>
              </Card>
           </div>

           {/* Interests & Bio */}
           <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 px-2">Interests & Experience</h3>
              <Card className="p-8 space-y-6 h-full flex flex-col">
                 <div className="flex-1 space-y-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Bio Narrative</p>
                    <p className="text-gray-700 text-sm leading-relaxed italic border-l-2 border-emerald-500 pl-6">
                       {profile.interests.join('. ')}
                    </p>
                 </div>

                 <div className="pt-8 space-y-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Public Links</p>
                    <div className="flex gap-3">
                       <Button variant="outline" size="icon" className="rounded-xl w-12 h-12">
                          <Github className="w-5 h-5" />
                       </Button>
                       <Button variant="outline" className="rounded-xl flex-1 justify-start px-6 h-12 text-xs font-bold uppercase tracking-widest">
                          View portfolio
                       </Button>
                    </div>
                 </div>
              </Card>
           </div>

        </div>

        {/* Impact History (Simplified for Demo) */}
        <div className="space-y-6">
           <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 px-2">Contribution History</h3>
           <Card className="p-12 text-center border-2 border-dashed border-gray-200 bg-transparent shadow-none hover:bg-white hover:border-emerald-100 transition-all group">
              <div className="mb-6 mx-auto w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
                 <Award className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-gray-900">Your verified impact will appear here.</h4>
              <p className="text-gray-400 text-sm max-w-sm mx-auto mt-2">
                 HelpHub AI tracks every time you mark a community request as solved or offer support that is accepted.
              </p>
              <div className="pt-8">
                 <Link to="/explore">
                    <Button variant="outline" className="px-8 py-4 rounded-2xl border-gray-100">Find someone to help</Button>
                 </Link>
              </div>
           </Card>
        </div>

      </div>
    </div>
  );
}
