'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import PostItem from '@/components/PostItem';
import Link from 'next/link';

export default function CommunityPage() {
    const { community } = useParams();
    const [posts, setPosts] = useState([]);
    const [communityData, setCommunityData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('new');

    useEffect(() => {
        if (community) {
            fetchCommunityAndPosts();
        }
    }, [community, sortBy]);

    const fetchCommunityAndPosts = async () => {
        setLoading(true);
        try {
            // First get all communities to find the matching one
            const communitiesRes = await fetch('/api/communities');
            const communities = await communitiesRes.json();
            const currentCommunity = communities.find(c => c.name === community);

            if (!currentCommunity) {
                setLoading(false);
                return;
            }

            setCommunityData(currentCommunity);

            // Then fetch posts filtered by this community
            const postsRes = await fetch(`/api/posts?sort=${sortBy}`);
            const allPosts = await postsRes.json();

            // Filter posts that belong to this community
            const communityPosts = allPosts.filter(post =>
                post.community && (post.community._id === currentCommunity._id || post.community.name === community)
            );

            setPosts(communityPosts);
        } catch (error) {
            console.error('Error fetching community data:', error);
        } finally {
            setLoading(false);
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
                setPosts(posts.map(post =>
                    post._id === postId ? { ...post, score } : post
                ));
            } else {
                if (res.status === 401) alert('Please log in to vote');
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto mt-8 px-4">
                <div className="bg-gray-200 rounded-3xl h-48 animate-pulse mb-6"></div>
                <div className="space-y-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-gray-200 rounded-3xl h-64 animate-pulse"></div>
                    ))}
                </div>
            </div>
        );
    }

    if (!communityData) {
        return (
            <div className="max-w-4xl mx-auto mt-16 text-center px-4">
                <h1 className="text-3xl font-extrabold text-gray-900 mb-4">Community Not Found</h1>
                <p className="text-gray-500 mb-8">The community r/{community} does not exist.</p>
                <Link href="/" className="px-8 py-3 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 transition-colors">
                    Go Home
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto mt-6 px-4">
            {/* Community Header Banner */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-t-3xl p-8 text-white">
                <h1 className="text-4xl font-extrabold mb-2">r/{communityData.name}</h1>
                {communityData.description && (
                    <p className="text-orange-100 text-lg">{communityData.description}</p>
                )}
                <div className="mt-4 flex items-center gap-4 text-sm text-orange-100">
                    <span>{posts.length} posts</span>
                </div>
            </div>

            <div className="bg-white/80 backdrop-blur-md rounded-b-3xl border-x border-b border-gray-100 p-6 shadow-sm">
                {/* Sorting Controls */}
                <div className="flex gap-3 mb-6">
                    <button
                        onClick={() => setSortBy('new')}
                        className={`px-5 py-2 rounded-full font-semibold text-sm transition-all ${sortBy === 'new'
                                ? 'bg-gray-900 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        New
                    </button>
                    <button
                        onClick={() => setSortBy('popular')}
                        className={`px-5 py-2 rounded-full font-semibold text-sm transition-all ${sortBy === 'popular'
                                ? 'bg-gray-900 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        Top
                    </button>
                </div>

                {/* Posts List */}
                {posts.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-400 font-medium text-lg">No posts in this community yet.</p>
                        <Link href="/submit" className="inline-block mt-4 px-6 py-3 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 transition-colors">
                            Create the first post
                        </Link>
                    </div>
                ) : (
                    <div>
                        {posts.map(post => (
                            <PostItem key={post._id} post={post} onVote={handleVote} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}