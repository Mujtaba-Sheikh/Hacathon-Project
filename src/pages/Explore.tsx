import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, orderBy, onSnapshot, where } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '../services/firebase';
import { Card } from '../components/ui/Card';
import { Tag } from '../components/ui/Tag';
import { Button } from '../components/ui/Button';
import { Search, Filter, MapPin, Users, ChevronRight, Clock } from 'lucide-react';
import { formatDate } from '../lib/utils';

interface HelpRequest {
  id: string;
  title: string;
  description: string;
  category: string;
  urgency: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'Solved';
  tags: string[];
  authorName: string;
  location: string;
  helperIds: string[];
  createdAt: any;
}

export default function ExplorePage() {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [urgencyFilter, setUrgencyFilter] = useState('All');

  useEffect(() => {
    const q = query(
      collection(db, 'requests'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as HelpRequest[];
      setRequests(data);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const filteredRequests = requests.filter(req => {
    const catMatch = categoryFilter === 'All' || req.category === categoryFilter;
    const urgMatch = urgencyFilter === 'All' || req.urgency === urgencyFilter;
    return catMatch && urgMatch;
  });

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-[#f5f5f0]">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header Section */}
        <div className="bg-[#141414] rounded-[48px] p-16 text-white relative overflow-hidden group">
          <div className="relative z-10 space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400">Explore / Feed</p>
            <h1 className="text-7xl font-bold tracking-tight leading-[0.85] max-w-4xl transition-transform duration-700 group-hover:scale-[1.01]">
              Browse help requests with filterable community context.
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl">
              Filter by category, urgency, skills, and location to surface the best matches. 
              Real-time updates ensure you never miss a chance to help.
            </p>
          </div>
          {/* Decorative background elements */}
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-[100px]" />
          <div className="absolute bottom-[-10%] left-[10%] w-[30%] h-[30%] bg-blue-500/10 rounded-full blur-[120px]" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Filters Sidebar */}
          <div className="lg:col-span-3 space-y-8">
            <div className="sticky top-32 space-y-8">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">Filters</p>
                <h2 className="text-4xl font-bold text-gray-900">Refine the feed</h2>
              </div>

               <div className="space-y-6">
                <div className="space-y-4">
                   <p className="text-xs font-bold uppercase tracking-widest text-gray-500">Category</p>
                   <select 
                     value={categoryFilter}
                     onChange={(e) => setCategoryFilter(e.target.value)}
                     className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 cursor-pointer appearance-none shadow-sm"
                   >
                     {['All', 'Web Development', 'Design', 'Career', 'Programming'].map(cat => (
                       <option key={cat} value={cat}>{cat}</option>
                     ))}
                   </select>
                </div>

                <div className="space-y-4">
                   <p className="text-xs font-bold uppercase tracking-widest text-gray-500">Urgency</p>
                   <div className="flex flex-wrap gap-2">
                     {['All', 'Low', 'Medium', 'High'].map(urg => (
                       <button
                         key={urg}
                         onClick={() => setUrgencyFilter(urg)}
                         className={cn(
                           "px-4 py-2 rounded-full text-xs font-semibold border transition-all",
                           urgencyFilter === urg 
                            ? "bg-[#141414] text-white border-[#141414]" 
                            : "bg-white text-gray-500 border-gray-100 hover:border-gray-300"
                         )}
                       >
                         {urg}
                       </button>
                     ))}
                   </div>
                </div>
              </div>

              <div className="p-6 bg-white rounded-3xl border border-gray-100 space-y-4">
                 <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Feed Status</p>
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <p className="text-sm font-medium text-gray-700">Real-time active</p>
                 </div>
                 <p className="text-xs text-gray-400 leading-relaxed">Showing {filteredRequests.length} matching requests from the community.</p>
              </div>
            </div>
          </div>

          {/* Requests Feed */}
          <div className="lg:col-span-9">
            <div className="space-y-6">
              <AnimatePresence mode="popLayout">
                {filteredRequests.map((req, i) => (
                  <motion.div
                    key={req.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link to={`/requests/${req.id}`}>
                      <Card className="p-8 hover:shadow-xl hover:-translate-y-1 transition-all group border-gray-100 relative overflow-hidden">
                        <div className="flex flex-col md:flex-row justify-between gap-6">
                          <div className="space-y-4 flex-1">
                            <div className="flex flex-wrap gap-2">
                              <Tag variant="category">{req.category}</Tag>
                              <Tag variant={`urgency-${req.urgency.toLowerCase() as any}`}>{req.urgency}</Tag>
                              {req.status === 'Solved' && <Tag variant="status">Solved</Tag>}
                            </div>
                            
                            <h3 className="text-2xl font-bold text-gray-900 leading-tight group-hover:text-emerald-700 transition-colors">{req.title}</h3>
                            <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed">{req.description}</p>
                            
                            <div className="flex flex-wrap gap-1.5 pt-2">
                              {req.tags.slice(0, 3).map(tag => (
                                <Tag key={tag} className="bg-gray-50 text-gray-500 border border-gray-100">{tag}</Tag>
                              ))}
                              {req.tags.length > 3 && <span className="text-[10px] text-gray-400 font-bold self-center">+{req.tags.length - 3}</span>}
                            </div>
                          </div>

                          <div className="md:w-64 space-y-6 flex flex-col justify-between items-end border-l border-gray-50 pl-6">
                            <div className="text-right space-y-1 w-full">
                              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Requester</p>
                              <p className="font-bold text-gray-900">{req.authorName}</p>
                              <p className="text-xs text-gray-500 flex items-center justify-end gap-1">
                                <MapPin className="w-3 h-3" /> {req.location}
                              </p>
                            </div>

                            <div className="flex items-center justify-between w-full">
                               <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400">
                                 <Users className="w-3.5 h-3.5" />
                                 {req.helperIds.length} interested
                               </div>
                               <button className="bg-gray-50 text-gray-900 px-4 py-2 rounded-full text-xs font-bold group-hover:bg-[#141414] group-hover:text-white transition-all flex items-center gap-2">
                                 Details <ChevronRight className="w-3 h-3" />
                               </button>
                            </div>
                          </div>
                        </div>
                        {/* Status bar */}
                        <div className="absolute top-0 left-0 bottom-0 w-1 bg-emerald-500/20 group-hover:bg-emerald-500 transition-colors" />
                      </Card>
                    </Link>
                  </motion.div>
                ))}
                
                {filteredRequests.length === 0 && !loading && (
                  <div className="py-20 text-center space-y-4">
                    <p className="text-4xl font-bold text-gray-300">No requests found</p>
                    <p className="text-gray-400">Try adjusting your filters or create a new request.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
