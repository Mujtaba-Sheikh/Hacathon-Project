import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { suggestSkills } from '../services/gemini';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Tag } from '../components/ui/Tag';
import { Sparkles, MapPin, ChevronRight, User as UserIcon } from 'lucide-react';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, profile, setProfile } = useUser();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.displayName || '',
    location: '',
    interests: '',
    skills: [] as string[],
    roles: ['need_help'] as string[],
  });

  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);

  useEffect(() => {
    if (profile) navigate('/dashboard');
  }, [profile, navigate]);

  const handleSuggest = async () => {
    if (!formData.interests) return;
    setAiLoading(true);
    const suggestions = await suggestSkills(formData.interests);
    setAiSuggestions(suggestions);
    setAiLoading(false);
  };

  const addSkill = (skill: string) => {
    if (!formData.skills.includes(skill)) {
      setFormData({ ...formData, skills: [...formData.skills, skill] });
    }
    setAiSuggestions(aiSuggestions.filter(s => s !== skill));
  };

  const removeSkill = (skill: string) => {
    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) });
  };

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await setProfile({
        uid: user.uid,
        name: formData.name,
        email: user.email || '',
        location: formData.location,
        roles: formData.roles,
        skills: formData.skills,
        interests: formData.interests.split(',').map(i => i.trim()),
        trustScore: 85, // Starting score
        contributions: 0,
        badges: ['New Joiner'],
        createdAt: new Date().toISOString(),
      });
      navigate('/dashboard');
    } catch (error) {
      console.error('Onboarding failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleRole = (role: string) => {
    const roles = formData.roles.includes(role)
      ? formData.roles.filter(r => r !== role)
      : [...formData.roles, role];
    if (roles.length > 0) setFormData({ ...formData, roles });
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-[#f5f5f0]">
      <div className="max-w-2xl mx-auto space-y-8">
        
        {/* Progress Bar */}
        <div className="flex gap-2">
          {[1, 2, 3].map((s) => (
            <div 
              key={s} 
              className={cn(
                "h-1 px-1 rounded-full transition-all duration-500", 
                step >= s ? "flex-1 bg-emerald-500" : "w-4 bg-gray-200"
              )} 
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <h1 className="text-4xl font-bold tracking-tight">Tell us about yourself</h1>
                <p className="text-gray-500">Let's start with the basics to build your identity.</p>
              </div>
              
              <Card className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">FullName</label>
                  <Input 
                    value={formData.name} 
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                    placeholder="e.g. Ayesha Khan"
                    className="py-4 rounded-xl"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input 
                      value={formData.location} 
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })} 
                      placeholder="e.g. Karachi, Lahore, Remote"
                      className="pl-12 py-4 rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Initial Role</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => toggleRole('need_help')}
                      className={cn(
                        "p-6 rounded-3xl border-2 transition-all text-left space-y-2",
                        formData.roles.includes('need_help') ? "border-emerald-500 bg-emerald-50" : "border-gray-100 hover:border-gray-200"
                      )}
                    >
                      <p className="font-bold">Need Help</p>
                      <p className="text-xs text-gray-500">I am here to learn and get support for my projects.</p>
                    </button>
                    <button 
                      onClick={() => toggleRole('can_help')}
                      className={cn(
                        "p-6 rounded-3xl border-2 transition-all text-left space-y-2",
                        formData.roles.includes('can_help') ? "border-emerald-500 bg-emerald-50" : "border-gray-100 hover:border-gray-200"
                      )}
                    >
                      <p className="font-bold">Can Help</p>
                      <p className="text-xs text-gray-500">I want to mentor others and grow the community.</p>
                    </button>
                  </div>
                </div>

                <Button onClick={() => setStep(2)} className="w-full py-4 text-lg">
                  Next step <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
              </Card>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
               <div className="space-y-2">
                <h1 className="text-4xl font-bold tracking-tight">Define your expertise</h1>
                <p className="text-gray-500">HelpHub AI uses your interests to match you with the right opportunities.</p>
              </div>

              <Card className="p-8 space-y-8">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Interests & Bio</label>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleSuggest} 
                      disabled={aiLoading || !formData.interests}
                      className="text-xs rounded-xl"
                    >
                      <Sparkles className="w-3 h-3 mr-2 text-emerald-500" />
                      {aiLoading ? 'Thinking...' : 'AI Skill Suggest'}
                    </Button>
                  </div>
                  <textarea 
                    value={formData.interests}
                    onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
                    placeholder="Describe what you do and what you want to learn... (e.g. Frontend developer interested in React and UI/UX design)"
                    className="w-full rounded-2xl border border-gray-200 p-4 text-sm h-32 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 min-h-[120px]"
                  />
                </div>

                {aiSuggestions.length > 0 && (
                  <div className="space-y-3 p-6 bg-emerald-50/50 rounded-3xl border border-emerald-100">
                    <p className="text-xs font-bold uppercase text-emerald-700 flex items-center gap-2">
                      <Sparkles className="w-3 h-3" />
                      Recommended for you
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {aiSuggestions.map(s => (
                        <button 
                          key={s} 
                          onClick={() => addSkill(s)}
                          className="px-3 py-1.5 rounded-full bg-white border border-emerald-100 text-xs font-medium text-emerald-800 hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                        >
                          + {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Your selected skills</label>
                  <div className="flex flex-wrap gap-2 min-h-[40px]">
                    {formData.skills.map(s => (
                      <div key={s} className="group flex items-center gap-2 bg-[#141414] text-white px-4 py-2 rounded-xl text-xs font-medium">
                        {s}
                        <button onClick={() => removeSkill(s)} className="opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                      </div>
                    ))}
                    {formData.skills.length === 0 && <p className="text-xs text-gray-400 italic">No skills added yet. Use AI suggestions or type manually.</p>}
                  </div>
                  
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Add another skill..." 
                      className="py-2.5 rounded-xl text-xs"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          addSkill((e.target as HTMLInputElement).value);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                   <Button variant="outline" onClick={() => setStep(1)} className="flex-1 py-4">Back</Button>
                   <Button onClick={() => setStep(3)} className="flex-[2] py-4">Finalize profile</Button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 text-center"
            >
              <div className="w-24 h-24 bg-emerald-500 rounded-[32px] mx-auto flex items-center justify-center text-white shadow-xl shadow-emerald-500/20">
                <UserIcon className="w-10 h-10" />
              </div>
              
              <div className="space-y-4">
                 <h1 className="text-4xl font-bold tracking-tight">Ready to join the community?</h1>
                 <p className="text-gray-500 max-w-sm mx-auto">By creating your profile, you'll gain access to real-time requests, mentor tools, and our community leaderboard.</p>
              </div>

              <Card className="p-8 text-left space-y-6 max-w-md mx-auto">
                 <div className="space-y-4">
                   <div className="flex justify-between border-b border-gray-50 pb-4">
                     <p className="text-xs font-bold text-gray-400 uppercase">Profile Preview</p>
                     <p className="text-xs font-bold text-emerald-500 uppercase">100% Complete</p>
                   </div>
                   
                   <div className="space-y-1">
                     <p className="font-bold text-xl">{formData.name}</p>
                     <p className="text-sm text-gray-500 flex items-center gap-1">
                       <MapPin className="w-3 h-3" /> {formData.location}
                     </p>
                   </div>

                   <div className="flex flex-wrap gap-1.5">
                     {formData.skills.slice(0, 4).map(s => <Tag key={s}>{s}</Tag>)}
                     {formData.skills.length > 4 && <Tag>+{formData.skills.length - 4} more</Tag>}
                   </div>
                 </div>

                 <Button 
                   onClick={handleSubmit} 
                   disabled={loading} 
                   className="w-full py-5 text-lg rounded-3xl"
                 >
                   {loading ? 'Powering up...' : 'Launch my profile'}
                 </Button>

                 <button onClick={() => setStep(2)} className="w-full text-xs text-gray-400 font-semibold hover:text-gray-600 transition-colors uppercase tracking-widest">
                   Edit details
                 </button>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
