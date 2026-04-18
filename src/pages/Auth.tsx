import React, { useState } from 'react';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { auth, googleProvider } from '../services/firebase';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { LogIn, Github, Mail, Lock, UserPlus } from 'lucide-react';

export default function AuthPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      await signInWithPopup(auth, googleProvider);
      navigate('/onboarding');
    } catch (error: any) {
      console.error('Login error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      navigate('/onboarding');
    } catch (error: any) {
      console.error('Auth error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#f5f5f0]">
      <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 gap-0 overflow-hidden rounded-[40px] shadow-2xl shadow-emerald-900/5 border border-white">
        
        {/* Left Pane - Info */}
        <div className="bg-[#141414] p-12 text-white flex flex-col justify-between">
          <div className="space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">Community Access</p>
            <h1 className="text-5xl font-bold tracking-tight leading-[0.9]">Enter the support network.</h1>
            <p className="text-gray-400 leading-relaxed max-w-sm">
              Create your profile, set your role, and jump into a multi-page product flow designed for asking, offering, and tracking help with a premium interface.
            </p>
            
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-emerald-400" />
                Role-based entry for Need Help, Can Help, or Both
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-emerald-400" />
                Direct path into dashboard, requests, and feed
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-emerald-400" />
                Persistent session powered by Firebase Auth
              </li>
            </ul>
          </div>
          
          <div className="pt-8 text-[10px] text-gray-500 uppercase tracking-widest font-medium">
            HelpHub AI • Batch 17 Product 2026
          </div>
        </div>

        {/* Right Pane - Form */}
        <div className="bg-white p-12 flex flex-col justify-center">
          <div className="space-y-8">
            <div className="space-y-2">
              <div className="flex justify-between items-center bg-gray-50 p-1 rounded-2xl border border-gray-100 w-fit">
                <button 
                  onClick={() => setMode('login')}
                  className={cn("px-6 py-2 rounded-xl text-xs font-bold uppercase transition-all", mode === 'login' ? "bg-white shadow-sm text-emerald-600" : "text-gray-400 hover:text-gray-600")}
                >
                  Login
                </button>
                <button 
                  onClick={() => setMode('signup')}
                  className={cn("px-6 py-2 rounded-xl text-xs font-bold uppercase transition-all", mode === 'signup' ? "bg-white shadow-sm text-emerald-600" : "text-gray-400 hover:text-gray-600")}
                >
                  Sign Up
                </button>
              </div>
              <h2 className="text-3xl font-bold text-gray-900">
                {mode === 'login' ? 'Welcome back' : 'Join the community'}
              </h2>
              {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input 
                    type="email" 
                    placeholder="you@example.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-12 py-4 shadow-sm"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 ml-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input 
                    type="password" 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-12 py-4 shadow-sm"
                    required
                  />
                </div>
              </div>

              <Button 
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-2xl flex items-center gap-2"
              >
                {loading ? 'Processing...' : mode === 'login' ? <><LogIn className="w-4 h-4" /> Sign In</> : <><UserPlus className="w-4 h-4" /> Create Account</>}
              </Button>
            </form>

            <div className="space-y-3 pt-2">
              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
                <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-bold"><span className="bg-white px-4 text-gray-400">or continue with</span></div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button 
                  type="button"
                  onClick={handleGoogleLogin}
                  className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-2xl text-xs font-semibold hover:bg-gray-50 transition-all active:scale-95"
                >
                  <LogIn className="w-4 h-4 text-[#4285F4]" />
                  Google
                </button>
                <button 
                  type="button"
                  className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-2xl text-xs font-semibold hover:bg-gray-50 transition-all active:scale-95"
                >
                  <Github className="w-4 h-4 text-gray-900" />
                  GitHub
                </button>
              </div>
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
