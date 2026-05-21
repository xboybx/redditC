'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CreateCommunity() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/communities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });
      if (res.ok) {
        router.push('/');
      } else {
        const data = await res.json();
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-16 bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-gray-100">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2 tracking-tight">Create a Community</h1>
      <p className="text-gray-500 mb-8 text-sm">Build a new home for your favorite topic.</p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-gray-800 mb-2">Name</label>
          <div className="flex items-center shadow-sm rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-orange-500/40 transition-all">
            <span className="text-gray-500 bg-gray-50/80 px-4 py-3 border border-r-0 border-gray-200 font-semibold">r/</span>
            <input 
              type="text" 
              className="flex-1 bg-white border border-gray-200 px-4 py-3 text-gray-900 outline-none placeholder:text-gray-400" 
              placeholder="community_name"
              value={name} 
              onChange={e => setName(e.target.value)} 
              required 
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-800 mb-2">Description</label>
          <textarea 
            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 h-32 text-gray-900 outline-none focus:ring-2 focus:ring-orange-500/40 transition-all shadow-sm placeholder:text-gray-400 resize-none" 
            placeholder="What is this community about?"
            value={description} 
            onChange={e => setDescription(e.target.value)} 
            required 
          />
        </div>
        <div className="pt-4">
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:scale-[1.01] transition-all disabled:opacity-70 disabled:hover:scale-100"
          >
            {loading ? 'Creating...' : 'Create Community'}
          </button>
        </div>
      </form>
    </div>
  );
}
