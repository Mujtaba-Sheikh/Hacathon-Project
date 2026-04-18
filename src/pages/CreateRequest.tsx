import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useUser } from '../contexts/UserContext';
import { generateAiSummary, detectUrgency } from '../services/gemini';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Tag } from '../components/ui/Tag';
import { Sparkles, Send, BrainCircuit, AlertCircle } from 'lucide-react';

export default function CreateRequestPage() {
  const navigate = useNavigate();
  const { user, profile } = useUser();
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Web Development',
    urgency: 'Low' as 'Low' | 'Medium' | 'High',
    tags: '',
  });

  const [aiAnalysis, setAiAnalysis] = useState<{
    summary?: string;
    urgency?: string;
    suggestedTags?: string[];
  }>({});

  const handleAiAnalyze = async () => {
    if (!formData.title || !formData.description) return;
    setAiLoading(true);
    try {
      const [summary, urgency] = await Promise.all([
        generateAiSummary(formData.title, formData.description),
        detectUrgency(formData.title, formData.description),
      ]);

      setAiAnalysis({
        summary,
        urgency,
        suggestedTags: summary.split(' ').slice(0, 3).map(s => s.replace(/[^a-zA-Z]/g, '')),
      });

      // Optimistically update form if user wants
      // setFormData(prev => ({ ...prev, urgency: urgency as any }));
    } catch (error) {
      console.error('AI Analysis failed:', error);
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiSuggestions = () => {
    if (aiAnalysis.urgency) {
      setFormData(prev => ({ 
        ...prev, 
        urgency: aiAnalysis.urgency as any,
        tags: aiAnalysis.suggestedTags?.join(', ') || prev.tags
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    setLoading(true);

    try {
      await addDoc(collection(db, 'requests'), {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        urgency: formData.urgency,
        tags: formData.tags.split(',').map(t => t.trim()).filter(t => t !== ''),
        status: 'Open',
        authorId: user.uid,
        authorName: profile.name,
        location: profile.location,
        aiSummary: aiAnalysis.summary || '',
        helperIds: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      navigate('/explore');
    } catch (error) {
      console.error('Failed to create request:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-[#f5f5f0]">
      <div className="max-w-6xl mx-auto space-y-8">
        
        <div className="bg-[#141414] rounded-[40px] p-12 text-white relative overflow-hidden">
          <div className="relative z-10 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">Create Request</p>
            <h1 className="text-6xl font-bold tracking-tight leading-[0.9] max-w-2xl">
              Turn a rough problem into a clear help request.
            </h1>
            <p className="text-gray-400 max-w-xl">
              Use built-in AI suggestions for category, urgency, tags, and a stronger description rewrite.
            </p>
          </div>
          <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-emerald-500/10 to-transparent" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <Card className="p-10 space-y-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Title</label>
                  <Input 
                    required
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Need review on my JavaScript quiz app before submission"
                    className="text-lg py-6"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Description</label>
                  <textarea 
                    required
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    className="w-full rounded-[24px] border border-gray-200 p-6 text-sm min-h-[200px] focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500"
                    placeholder="Explain the challenge, your current progress, deadline, and what kind of help would be useful."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Tags (comma separated)</label>
                    <Input 
                      value={formData.tags}
                      onChange={e => setFormData({ ...formData, tags: e.target.value })}
                      placeholder="JavaScript, Debugging, Review"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Category</label>
                    <select 
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value })}
                      className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-100 appearance-none"
                    >
                      <option>Web Development</option>
                      <option>Design</option>
                      <option>Career</option>
                      <option>Programming</option>
                      <option>Community</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                   <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Urgency</label>
                   <div className="flex gap-2">
                     {['Low', 'Medium', 'High'].map((u) => (
                       <button
                         key={u}
                         type="button"
                         onClick={() => setFormData({ ...formData, urgency: u as any })}
                         className={cn(
                           "flex-1 py-3 rounded-xl border text-sm font-semibold transition-all",
                           formData.urgency === u 
                            ? "bg-[#141414] text-white border-[#141414]" 
                            : "bg-white text-gray-500 border-gray-100 hover:border-gray-300"
                         )}
                       >
                         {u}
                       </button>
                     ))}
                   </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button 
                    type="button"
                    variant="outline" 
                    onClick={handleAiAnalyze}
                    disabled={aiLoading || !formData.title}
                    className="flex-1 py-4 bg-emerald-50/50 border-emerald-100 text-emerald-700 hover:bg-emerald-100"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    {aiLoading ? 'Analyzing...' : 'Analyze with AI'}
                  </Button>
                  <Button 
                    type="submit"
                    disabled={loading}
                    className="flex-[2] py-4"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {loading ? 'Publishing...' : 'Publish request'}
                  </Button>
                </div>
              </form>
            </Card>
          </div>

          {/* AI Assistant Sidebar */}
          <div className="space-y-6">
            <Card className="bg-[#f8fafc] border-emerald-100 p-8 space-y-6 sticky top-32">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white">
                  <BrainCircuit className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">AI Assistant</p>
                  <h3 className="font-bold text-xl">Smart request guidance</h3>
                </div>
              </div>

              <div className="space-y-6">
                <AnimatePresence mode="wait">
                  {aiAnalysis.summary ? (
                    <motion.div 
                      key="summary"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase text-gray-400">Internal Summary</p>
                        <p className="text-sm text-gray-700 leading-relaxed italic border-l-2 border-emerald-500 pl-4">{aiAnalysis.summary}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold uppercase text-gray-400">Detected Urgency</p>
                          <Tag variant={`urgency-${aiAnalysis.urgency?.toLowerCase() as any}`}>{aiAnalysis.urgency}</Tag>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold uppercase text-gray-400">Suggested Tags</p>
                          <div className="flex flex-wrap gap-1">
                            {aiAnalysis.suggestedTags?.map(t => <Tag key={t}>{t}</Tag>)}
                          </div>
                        </div>
                      </div>

                      <Button variant="outline" size="sm" onClick={applyAiSuggestions} className="w-full text-xs">
                        Apply AI suggestions
                      </Button>
                    </motion.div>
                  ) : (
                    <div className="space-y-4 py-8 text-center">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto text-gray-300">
                        <AlertCircle className="w-6 h-6" />
                      </div>
                      <p className="text-sm text-gray-400 px-4">Fill in the title and description to get intelligent insights and faster matches.</p>
                    </div>
                  )}
                </AnimatePresence>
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
