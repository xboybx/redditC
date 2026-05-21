'use client';

import Link from 'next/link';
import { useSession, signIn, signOut, signUp } from '@/lib/auth-client';
import { useState } from 'react';

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [isSignUpModalOpen, setSignUpModalOpen] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    await signIn.email({ email, password });
    setLoginModalOpen(false);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    await signUp.email({ email, password, name });
    setSignUpModalOpen(false);
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-gray-200/50 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-3 group">
                <div className="bg-gradient-to-tr from-orange-600 to-orange-400 rounded-xl w-10 h-10 flex items-center justify-center text-white font-black shadow-lg shadow-orange-500/30 group-hover:scale-105 transition-transform duration-300">
                  r/
                </div>
                <span className="font-extrabold text-2xl tracking-tight text-gray-900 hidden sm:block group-hover:text-orange-600 transition-colors">RedditClone</span>
              </Link>
            </div>
            
            <div className="flex items-center gap-4">
              {isPending ? (
                <div className="w-24 h-10 bg-gray-200 rounded-full animate-pulse"></div>
              ) : session ? (
                <div className="flex items-center gap-4 bg-gray-50/50 px-2 py-1.5 rounded-full border border-gray-200/60 shadow-sm">
                  <span className="text-sm font-semibold text-gray-800 pl-3">u/{session.user.name}</span>
                  <button 
                    onClick={() => signOut()}
                    className="px-5 py-2 rounded-full bg-white border border-gray-200 text-gray-700 font-semibold text-sm shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-300"
                  >
                    Log Out
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setLoginModalOpen(true)}
                    className="px-6 py-2.5 rounded-full border border-gray-200 bg-white text-gray-800 font-semibold text-sm shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-300"
                  >
                    Log In
                  </button>
                  <button 
                    onClick={() => setSignUpModalOpen(true)}
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold text-sm shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:scale-[1.02] transition-all duration-300"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Login Modal */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
          <form onSubmit={handleLogin} className="bg-white/90 backdrop-blur-xl p-8 rounded-3xl shadow-2xl w-[400px] space-y-5 border border-white/50">
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Welcome Back</h2>
            <p className="text-sm text-gray-500 pb-2">Log in to your RedditClone account.</p>
            <input 
              type="email" 
              placeholder="Email address" 
              className="w-full bg-gray-50/50 border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all placeholder:text-gray-400" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
            />
            <input 
              type="password" 
              placeholder="Password" 
              className="w-full bg-gray-50/50 border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all placeholder:text-gray-400" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
            <div className="flex gap-3 justify-end pt-4">
              <button type="button" onClick={() => setLoginModalOpen(false)} className="px-5 py-2.5 rounded-xl font-medium text-gray-600 hover:bg-gray-100 transition-colors">Cancel</button>
              <button type="submit" className="px-6 py-2.5 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 hover:shadow-lg transition-all">Log In</button>
            </div>
          </form>
        </div>
      )}

      {/* Sign Up Modal */}
      {isSignUpModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
          <form onSubmit={handleSignUp} className="bg-white/90 backdrop-blur-xl p-8 rounded-3xl shadow-2xl w-[400px] space-y-5 border border-white/50">
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Join RedditClone</h2>
            <p className="text-sm text-gray-500 pb-2">Create an account to start voting and commenting.</p>
            <input 
              type="text" 
              placeholder="Username" 
              className="w-full bg-gray-50/50 border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all placeholder:text-gray-400" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              required 
            />
            <input 
              type="email" 
              placeholder="Email address" 
              className="w-full bg-gray-50/50 border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all placeholder:text-gray-400" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
            />
            <input 
              type="password" 
              placeholder="Password" 
              className="w-full bg-gray-50/50 border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all placeholder:text-gray-400" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
            <div className="flex gap-3 justify-end pt-4">
              <button type="button" onClick={() => setSignUpModalOpen(false)} className="px-5 py-2.5 rounded-xl font-medium text-gray-600 hover:bg-gray-100 transition-colors">Cancel</button>
              <button type="submit" className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg hover:shadow-orange-500/30 transition-all">Sign Up</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
