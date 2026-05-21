'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import PostItem from '@/components/PostItem';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('new');

  useEffect(() => {
    fetchPosts(sort);
    fetchCommunities();
  }, [sort]);

  const fetchPosts = async (sortOption) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/posts?sort=${sortOption}`);
      const data = await res.json();
      setPosts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Fetch error:', err);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCommunities = async () => {
    try {
      const res = await fetch('/api/communities');
      const data = await res.json();
      setCommunities(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching communities:', err);
    }
  };

  const handleVote = async (postId, type) => {
    try {
      const res = await fetch(`/api/posts/${postId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      if (res.ok) {
        const { score } = await res.json();
        setPosts(posts.map(p => p._id === postId ? { ...p, score } : p));
      } else {
        if (res.status === 401) alert('Please log in to vote');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex gap-8 relative">
      {/* Main Feed */}
      <div className="flex-1 space-y-2">
        {/* Sort Controls */}
        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-2 border border-gray-100 flex gap-2 shadow-sm mb-6">
          <button
            onClick={() => setSort('new')}
            className={`px-5 py-2 rounded-xl font-bold text-sm transition-all ${sort === 'new' ? 'bg-gray-900 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
          >
            New
          </button>
          <button
            onClick={() => setSort('popular')}
            className={`px-5 py-2 rounded-xl font-bold text-sm transition-all ${sort === 'popular' ? 'bg-gray-900 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
          >
            Top
          </button>
        </div>

        {/* Posts */}
        {loading ? (
          // Skeleton Loaders
          [...Array(3)].map((_, i) => (
            <div key={i} className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-gray-100 flex gap-5 animate-pulse mb-6 shadow-sm">
              <div className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="w-4 h-4 bg-gray-200 rounded"></div>
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
              </div>
              <div className="flex-1 space-y-4 pt-2">
                <div className="h-4 bg-gray-200 rounded-full w-1/4"></div>
                <div className="h-6 bg-gray-200 rounded-full w-3/4"></div>
                <div className="h-24 bg-gray-200 rounded-2xl w-full"></div>
              </div>
            </div>
          ))
        ) : posts.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-md rounded-3xl p-12 text-center text-gray-500 border border-gray-100 shadow-sm">
            <div className="text-4xl mb-4">🌱</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">It's quiet here...</h3>
            <p className="text-sm">No posts yet. Be the first to spark a conversation!</p>
          </div>
        ) : (
          posts.map((post) => (
            <PostItem key={post._id} post={post} onVote={handleVote} />
          ))
        )}
      </div>

      {/* Sidebar */}
      <div className="w-[340px] hidden lg:block sticky top-24 h-fit">
        <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="h-12 bg-gradient-to-r from-orange-500 to-orange-400 -mt-6 -mx-6 rounded-t-3xl mb-6 opacity-90"></div>
          <h3 className="font-extrabold text-lg text-gray-900 mb-2">Home</h3>
          <p className="text-sm text-gray-500 mb-6 leading-relaxed">
            Your personal RedditClone frontpage. Come here to check in with your favorite communities and explore new topics.
          </p>
          <div className="space-y-3">
            <Link href="/submit" className="w-full bg-gray-900 text-white font-bold py-3 rounded-xl hover:bg-gray-800 transition-all shadow-md flex justify-center hover:shadow-lg">
              Create Post
            </Link>
            <Link href="/create-community" className="w-full bg-white text-gray-900 border border-gray-200 font-bold py-3 rounded-xl hover:bg-gray-50 transition-all flex justify-center hover:border-gray-300">
              Create Community
            </Link>
          </div>
        </div>

        {/* Communities List */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-gray-100 p-6 shadow-sm mt-4">
          <h3 className="font-extrabold text-lg text-gray-900 mb-4">Popular Communities</h3>
          <div className="space-y-2">
            {communities.map(community => (
              <Link
                key={community._id}
                href={`/r/${community.name}`}
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors group"
              >
                <div className="w-8 h-8 bg-gradient-to-tr from-orange-400 to-orange-600 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">r/{community.name}</p>
                  {community.description && (
                    <p className="text-xs text-gray-500 truncate">{community.description}</p>
                  )}
                </div>
              </Link>
            ))}
            {communities.length === 0 && (
              <p className="text-sm text-gray-500">No communities yet. Create the first one!</p>
            )}
          </div>
        </div>

        <div className="mt-4 text-xs text-gray-400 text-center font-medium">
          RedditClone • 2026 Design Edition
        </div>
      </div>
    </div>
  );
}