import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, onSnapshot, updateDoc, arrayUnion } from 'firebase/firestore';
import { motion } from 'motion/react';
import { db } from '../services/firebase';
import { useUser } from '../contexts/UserContext';
import { Card } from '../components/ui/Card';
import { Tag } from '../components/ui/Tag';
import { Button } from '../components/ui/Button';
import { MapPin, Users, BrainCircuit, CheckCircle2, MessageSquare, ArrowLeft } from 'lucide-react';

interface HelpRequest {
  id: string;
  title: string;
  description: string;
  category: string;
  urgency: string;
  status: 'Open' | 'Solved';
  tags: string[];
  authorId: string;
  authorName: string;
  location: string;
  helperIds: string[];
  aiSummary: string;
}

export default function RequestDetailPage() {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [request, setRequest] = useState<HelpRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!requestId) return;
    const unsubscribe = onSnapshot(doc(db, 'requests', requestId), (docSnap) => {
      if (docSnap.exists()) {
        setRequest({ id: docSnap.id, ...docSnap.data() } as HelpRequest);
      } else {
        navigate('/explore');
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [requestId, navigate]);

  const handleOfferHelp = async () => {
    if (!user || !request || request.helperIds.includes(user.uid)) return;
    try {
      await updateDoc(doc(db, 'requests', request.id), {
        helperIds: arrayUnion(user.uid)
      });
      // Optionally navigate to messages or show success
    } catch (error) {
      console.error('Failed to offer help:', error);
    }
  };

  const markAsSolved = async () => {
    if (!user || !request || request.authorId !== user.uid) return;
    try {
      await updateDoc(doc(db, 'requests', request.id), {
        status: 'Solved'
      });
    } catch (error) {
      console.error('Failed to mark as solved:', error);
    }
  };

  if (loading) return null;
  if (!request) return null;

  const isAuthor = user?.uid === request.authorId;
  const alreadyhelping = request.helperIds.includes(user?.uid || '');

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-[#f5f5f0]">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <Link to="/explore" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-emerald-600 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to explore
        </Link>

        {/* Header Block */}
        <div className="bg-[#141414] rounded-[40px] p-12 text-white relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div className="flex gap-2">
              <Tag variant="category" className="bg-white/10 text-emerald-400 border-none">{request.category}</Tag>
              <Tag variant={`urgency-${request.urgency.toLowerCase() as any}`} className="border-none opacity-90">{request.urgency}</Tag>
              {request.status === 'Solved' && <Tag variant="status" className="border-none font-bold">Solved</Tag>}
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-[1]">
              {request.title}
            </h1>
            <p className="text-gray-400 text-lg max-w-3xl border-l-2 border-emerald-500/30 pl-6 py-1 italic">
              {request.description}
            </p>
          </div>
          <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px]" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="p-8 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                      <BrainCircuit className="w-6 h-6" />
                   </div>
                   <h2 className="text-sm font-bold uppercase tracking-widest text-[#009383]">AI Summary</h2>
                </div>
                <div className="p-6 bg-[#f8fafc] rounded-3xl border border-emerald-50 italic text-sm text-gray-600 leading-relaxed">
                  {request.aiSummary || "The requester has not generated an AI summary for this request."}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-600">
                      <Users className="w-6 h-6" />
                   </div>
                   <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">Helper Activity</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {request.helperIds.length > 0 ? (
                    request.helperIds.map(hid => (
                      <div key={hid} className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-gray-50">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs">
                          {hid.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 leading-tight">Anonymous Helper</p>
                          <p className="text-[10px] text-gray-400 uppercase tracking-widest">Active Supporter</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-8 text-center text-gray-400 text-sm italic">
                      No helpers have offered support yet. Be the first!
                    </div>
                  )}
                </div>
              </div>
            </Card>

            <Card className="p-8 space-y-6 bg-[#141414] text-white">
              <h3 className="text-xl font-bold">Actions</h3>
              <div className="flex flex-wrap gap-4">
                {!isAuthor && (
                  <Button 
                    variant={alreadyhelping ? 'outline' : 'primary'} 
                    onClick={handleOfferHelp}
                    disabled={alreadyhelping || request.status === 'Solved'}
                    className={cn("px-8 py-4 rounded-2xl", alreadyhelping && "border-white/20 text-white")}
                  >
                    {alreadyhelping ? <><CheckCircle2 className="w-4 h-4 mr-2" /> Help Offered</> : <><MessageSquare className="w-4 h-4 mr-2" /> I can help</>}
                  </Button>
                )}
                {isAuthor && request.status === 'Open' && (
                  <Button variant="outline" onClick={markAsSolved} className="px-8 py-4 rounded-2xl border-emerald-500/50 text-emerald-400 hover:bg-emerald-500 hover:text-white">
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Mark as solved
                  </Button>
                )}
                {!isAuthor && alreadyhelping && (
                   <Link to="/messages">
                      <Button variant="outline" className="px-8 py-4 rounded-2xl border-white/10 text-white hover:bg-white/5">
                        <MessageSquare className="w-4 h-4 mr-2" /> Start Chat
                      </Button>
                   </Link>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="p-8 space-y-6">
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Requester</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-lg">
                    {request.authorName[0]}
                  </div>
                  <div>
                    <p className="font-bold text-lg">{request.authorName}</p>
                    <p className="text-xs text-emerald-600 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {request.location}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-50 space-y-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Skills Needed</p>
                <div className="flex flex-wrap gap-2">
                  {request.tags.map(tag => <Tag key={tag} className="bg-gray-50 text-gray-700">{tag}</Tag>)}
                </div>
              </div>

               <div className="pt-6 border-t border-gray-50 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Platform Reputation</p>
                <div className="flex items-center justify-between">
                   <span className="text-sm font-medium text-gray-600">Trust Score</span>
                   <span className="text-sm font-bold text-emerald-600">92%</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                   <div className="h-full bg-emerald-500 w-[92%]" />
                </div>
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
