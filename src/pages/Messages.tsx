import React, { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, where, limit } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../services/firebase';
import { useUser } from '../contexts/UserContext';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Send, User as UserIcon, MessageCircle, Clock } from 'lucide-react';
import { formatTime } from '../lib/utils';

interface ChatMessage {
  id: string;
  text: string;
  senderId: string;
  createdAt: any;
}

export default function MessagesPage() {
  const { user, profile } = useUser();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'global_messages'),
      orderBy('createdAt', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ChatMessage[];
      setMessages(data);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    try {
      await addDoc(collection(db, 'global_messages'), {
        text: newMessage,
        senderId: user.uid,
        senderName: profile?.name || 'Anonymous',
        createdAt: serverTimestamp(),
      });
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-10 px-6 bg-[#f5f5f0]">
      <div className="max-w-6xl mx-auto h-[calc(100vh-200px)] grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Conversations List */}
        <div className="hidden lg:block lg:col-span-4 space-y-6">
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">Interaction / Messaging</p>
            <h1 className="text-4xl font-bold text-gray-900 leading-none">Keep support moving.</h1>
          </div>

          <div className="space-y-3">
             <Card className="p-4 border-emerald-500 bg-emerald-50/20 cursor-pointer">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-[#141414] text-white flex items-center justify-center font-bold">#</div>
                   <div>
                     <p className="font-bold text-sm">Community Lounge</p>
                     <p className="text-xs text-emerald-600 font-medium tracking-tight">Active communication channel</p>
                   </div>
                </div>
             </Card>
             <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest pt-4 px-2">Matches</p>
             <div className="p-8 text-center bg-white/40 border border-dashed border-gray-200 rounded-[32px] text-gray-400 text-xs italic">
                Direct chat with mentors will appear here after a match.
             </div>
          </div>
        </div>

        {/* Chat Window */}
        <div className="lg:col-span-8 flex flex-col h-full bg-white rounded-[40px] shadow-2xl shadow-emerald-900/5 border border-white overflow-hidden">
          
          <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-white/80 backdrop-blur-md">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#141414] text-white flex items-center justify-center">
                   <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                   <h3 className="font-bold text-gray-900">Community Lounge</h3>
                   <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Live conversation stream</p>
                   </div>
                </div>
             </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrolling-touch">
            {messages.map((msg, i) => {
              const isMe = msg.senderId === user?.uid;
              return (
                <motion.div 
                  key={msg.id}
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className={cn("flex flex-col", isMe ? "items-end" : "items-start")}
                >
                  <div className={cn(
                    "max-w-[80%] rounded-3xl p-4 text-sm leading-relaxed shadow-sm",
                    isMe ? "bg-[#141414] text-white rounded-tr-none" : "bg-gray-50 text-gray-900 rounded-tl-none border border-gray-100"
                  )}>
                    {msg.text}
                  </div>
                  <div className="flex items-center gap-2 mt-2 px-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                       {isMe ? 'You' : 'Community Member'} • {msg.createdAt ? formatTime(msg.createdAt.toDate()) : '...'}
                    </p>
                  </div>
                </motion.div>
              );
            })}
            <div ref={scrollRef} />
          </div>

          <div className="p-6 bg-gray-50/50 border-t border-gray-100">
             <form onSubmit={handleSendMessage} className="relative">
                <Input 
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  placeholder="Share support details, ask for files, or suggest next steps..."
                  className="pr-16 py-4 rounded-3xl border-none shadow-sm h-16"
                />
                <button 
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-emerald-500 text-white rounded-2xl flex items-center justify-center hover:bg-emerald-600 transition-all active:scale-90 disabled:opacity-50"
                >
                   <Send className="w-5 h-5" />
                </button>
             </form>
          </div>

        </div>

      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
