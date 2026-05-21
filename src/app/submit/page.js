'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CreatePost() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [communityId, setCommunityId] = useState('');
  const [postType, setPostType] = useState('text');
  const [mediaUrl, setMediaUrl] = useState('');
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/communities')
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) {
          setCommunities(data);
          if(data.length > 0) setCommunityId(data[0]._id);
        }
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, communityId, postType, mediaUrl }),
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
    <div className="max-w-2xl mx-auto mt-12 bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-gray-100">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2 tracking-tight">Create a Post</h1>
      <p className="text-gray-500 mb-8 text-sm">Share your thoughts with the community.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-gray-800 mb-2">Choose a community</label>
          <select 
            className="w-full bg-white border border-gray-200 text-gray-900 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-blue-500/40 outline-none shadow-sm transition-all appearance-none cursor-pointer"
            value={communityId}
            onChange={e => setCommunityId(e.target.value)}
            required
          >
            <option value="" disabled>Select community</option>
            {communities.map(c => (
              <option key={c._id} value={c._id}>r/{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <input 
            type="text" 
            placeholder="Title"
            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-4 text-gray-900 font-semibold text-lg outline-none focus:ring-2 focus:ring-blue-500/40 transition-all shadow-sm placeholder:text-gray-400 placeholder:font-normal" 
            value={title} 
            onChange={e => setTitle(e.target.value)} 
            required 
          />
        </div>
        
        <div className="flex bg-gray-100/50 p-1 rounded-xl">
          <button type="button" onClick={() => setPostType('text')} className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${postType === 'text' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:bg-gray-200/50'}`}>Text</button>
          <button type="button" onClick={() => setPostType('image')} className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${postType === 'image' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:bg-gray-200/50'}`}>Image</button>
          <button type="button" onClick={() => setPostType('link')} className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${postType === 'link' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:bg-gray-200/50'}`}>Link</button>
        </div>

        {postType === 'text' && (
          <div>
            <textarea 
              placeholder="Text (optional)"
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-4 h-48 text-gray-900 outline-none focus:ring-2 focus:ring-blue-500/40 transition-all shadow-sm placeholder:text-gray-400 resize-none" 
              value={content} 
              onChange={e => setContent(e.target.value)} 
            />
          </div>
        )}

        {postType === 'image' && (
          <div>
            <input 
              type="file" 
              accept="image/*"
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-4 text-gray-900 outline-none focus:ring-2 focus:ring-blue-500/40 transition-all shadow-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" 
              onChange={e => {
                const file = e.target.files[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setMediaUrl(reader.result);
                  };
                  reader.readAsDataURL(file);
                }
              }}
              required={!mediaUrl}
            />
            {mediaUrl && (
              <div className="mt-4 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 flex justify-center max-h-64">
                <img src={mediaUrl} alt="Preview" className="object-contain max-h-64" />
              </div>
            )}
          </div>
        )}

        {postType === 'link' && (
          <div>
            <input 
              type="url" 
              placeholder="https://example.com"
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-4 text-gray-900 font-medium text-base outline-none focus:ring-2 focus:ring-blue-500/40 transition-all shadow-sm placeholder:text-gray-400" 
              value={mediaUrl} 
              onChange={e => setMediaUrl(e.target.value)} 
              required 
            />
          </div>
        )}

        <div className="flex justify-end pt-4">
          <button 
            type="submit" 
            disabled={loading || !communityId}
            className="px-8 py-3.5 bg-gray-900 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:hover:scale-100"
          >
            {loading ? 'Posting...' : 'Publish'}
          </button>
        </div>
      </form>
    </div>
  );
}
