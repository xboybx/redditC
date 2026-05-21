'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowBigUp, ArrowBigDown, MessageSquare } from 'lucide-react';
import CommentThread from '@/components/CommentThread';

export default function PostDetails() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [commenting, setCommenting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchPostAndComments();
    }
  }, [id]);

  const fetchPostAndComments = async () => {
    setLoading(true);
    try {
      const [postRes, commentsRes] = await Promise.all([
        fetch(`/api/posts/${id}`),
        fetch(`/api/posts/${id}/comments`)
      ]);
      const postData = await postRes.json();
      const commentsData = await commentsRes.json();

      setPost(postData);
      setComments(Array.isArray(commentsData) ? commentsData : []);
    } catch (error) {
      console.error('Error fetching details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setCommenting(true);
    try {
      const res = await fetch(`/api/posts/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newComment })
      });

      if (res.ok) {
        const addedComment = await res.json();
        setComments([addedComment, ...comments]);
        setNewComment('');
      } else {
        if (res.status === 401) alert('Please log in to comment');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCommenting(false);
    }
  };

  const handleVote = async (type) => {
    try {
      const res = await fetch(`/api/posts/${id}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      if (res.ok) {
        const { score } = await res.json();
        setPost({ ...post, score });
      } else {
        if (res.status === 401) alert('Please log in to vote');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="text-center py-10">Loading post...</div>;
  }

  if (!post) {
    return <div className="text-center py-10">Post not found.</div>;
  }

  return (
    <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur-md rounded-3xl border border-gray-100 shadow-sm overflow-hidden mt-6">
      {/* Post Header */}
      <div className="flex">
        <div className="bg-gray-50/50 p-2 flex flex-col items-center w-16 border-r border-gray-100/50 pt-6">
          <button
            onClick={() => handleVote('upvote')}
            className="text-gray-400 hover:text-orange-500 hover:bg-orange-50 p-2 rounded-full transition-colors"
          >
            <ArrowBigUp size={24} />
          </button>
          <span className="font-extrabold text-lg my-1 text-gray-800">{post.score || 0}</span>
          <button
            onClick={() => handleVote('downvote')}
            className="text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 p-2 rounded-full transition-colors"
          >
            <ArrowBigDown size={24} />
          </button>
        </div>

        <div className="p-8 flex-1 pr-10">
          <div className="text-xs text-gray-500 mb-4 flex items-center gap-2">
            <Link href={`/r/${post.community?.name || 'community'}`} className="font-bold text-gray-900 bg-gray-100/80 px-3 py-1 rounded-full cursor-pointer hover:bg-gray-200 transition-colors">
              r/{post.community?.name || 'community'}
            </Link>
            <span>•</span>
            <span className="font-medium text-gray-500">Posted by u/{post.author?.name || post.author?.username || 'user'}</span>
          </div>

          <h1 className="text-3xl font-extrabold text-gray-900 mb-6 leading-tight">{post.title}</h1>
          {post.postType === 'image' && post.mediaUrl && (
            <div className="mb-6 rounded-2xl overflow-hidden bg-gray-50 flex justify-center max-h-[600px] border border-gray-200">
              <img src={post.mediaUrl} alt="Post image" className="object-contain max-h-[600px]" />
            </div>
          )}

          {post.postType === 'link' && post.mediaUrl && (
            <a href={post.mediaUrl} target="_blank" rel="noopener noreferrer" className="block text-blue-600 hover:underline mb-6 break-words text-base font-medium bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              {post.mediaUrl}
            </a>
          )}

          {post.content && (
            <div className="text-gray-700 whitespace-pre-wrap mb-8 text-[15px] leading-relaxed">
              {post.content}
            </div>
          )}

          <div className="flex items-center text-sm text-gray-500 font-bold gap-4 pb-6 border-b border-gray-100/80">
            <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-full">
              <MessageSquare size={18} />
              <span>{comments.length} Comments</span>
            </div>
          </div>

          {/* Comment Form */}
          <div className="mt-8 mb-10 relative">
            <form onSubmit={handleCommentSubmit}>
              <textarea
                className="w-full bg-gray-50/50 border border-gray-200 text-gray-900 rounded-2xl p-5 pr-36 focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none shadow-sm transition-all resize-none placeholder:text-gray-400"
                rows="4"
                placeholder="What are your thoughts?"
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
              ></textarea>
              <div className="absolute right-4 bottom-4">
                <button
                  type="submit"
                  disabled={commenting || !newComment.trim()}
                  className="bg-gray-900 text-white font-bold py-2.5 px-8 rounded-xl hover:bg-gray-800 disabled:bg-gray-300 disabled:text-gray-500 transition-all shadow-md"
                >
                  {commenting ? 'Posting...' : 'Comment'}
                </button>
              </div>
            </form>
          </div>

          {/* Comments List */}
          <CommentThread
            comments={comments}
            postId={id}
            onAddComment={async (content, parentId = null) => {
              const res = await fetch(`/api/posts/${id}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content, parentId })
              });

              if (res.ok) {
                const addedComment = await res.json();
                // If it's a top-level comment, add it to the beginning
                if (!parentId) {
                  setComments([addedComment, ...comments]);
                } else {
                  // If it's a reply, update the specific comment's replies array
                  const updateReplies = (commentsList) => {
                    return commentsList.map(c => {
                      if (c._id === parentId) {
                        return { ...c, replies: [...c.replies, addedComment] };
                      }
                      if (c.replies && c.replies.length > 0) {
                        return { ...c, replies: updateReplies(c.replies) };
                      }
                      return c;
                    });
                  };
                  setComments(updateReplies(comments));
                }
              } else {
                if (res.status === 401) alert('Please log in to comment');
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}