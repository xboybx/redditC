import { useState } from 'react';
import { ArrowBigUp, ArrowBigDown, MessageSquare, ChevronDown, ChevronUp, Share, Bookmark } from 'lucide-react';
import Link from 'next/link';
import CommentThread from './CommentThread';

export default function PostItem({ post, onVote }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [commenting, setCommenting] = useState(false);

  const toggleComments = async () => {
    if (!isExpanded) {
      setIsExpanded(true);
      setLoadingComments(true);
      try {
        const res = await fetch(`/api/posts/${post._id}/comments`);
        const data = await res.json();
        setComments(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingComments(false);
      }
    } else {
      setIsExpanded(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setCommenting(true);
    try {
      const res = await fetch(`/api/posts/${post._id}/comments`, {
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

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-gray-100 flex flex-col shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden mb-6">
      <div className="flex cursor-pointer group" onClick={toggleComments}>
        {/* Vote Sidebar */}
        <div className="bg-gray-50/50 p-2 flex flex-col items-center w-14 border-r border-gray-100/50 pt-4" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => onVote(post._id, 'upvote')}
            className="text-gray-400 hover:text-orange-500 hover:bg-orange-50 p-1.5 rounded-full transition-colors"
          >
            <ArrowBigUp size={22} />
          </button>
          <span className="font-extrabold text-sm my-1 text-gray-800">{post.score || 0}</span>
          <button
            onClick={() => onVote(post._id, 'downvote')}
            className="text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 p-1.5 rounded-full transition-colors"
          >
            <ArrowBigDown size={22} />
          </button>
        </div>

        {/* Post Content */}
        <div className="p-5 flex-1 pr-6">
          <div className="text-xs text-gray-500 mb-2 flex items-center gap-2">
            <Link href={`/r/${post.community?.name || 'community'}`} className="font-bold text-gray-900 bg-gray-100/80 px-2 py-0.5 rounded-full hover:bg-gray-200 transition-colors" onClick={e => e.stopPropagation()}>
              r/{post.community?.name || 'community'}
            </Link>
            <span>•</span>
            <span className="font-medium text-gray-500">Posted by u/{post.author?.name || post.author?.username || 'user'}</span>
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">{post.title}</h2>
          {post.postType === 'image' && post.mediaUrl && (
            <div className="mb-4 rounded-xl overflow-hidden bg-gray-50 flex justify-center max-h-96 border border-gray-100">
              <img src={post.mediaUrl} alt="Post image" className="object-contain max-h-96" />
            </div>
          )}

          {post.postType === 'link' && post.mediaUrl && (
            <a href={post.mediaUrl} target="_blank" rel="noopener noreferrer" className="block text-blue-600 hover:underline mb-4 break-words text-sm font-medium bg-blue-50/50 p-3 rounded-xl border border-blue-100" onClick={e => e.stopPropagation()}>
              {post.mediaUrl}
            </a>
          )}

          {post.content && (
            <p className="text-sm text-gray-600 mb-5 whitespace-pre-wrap line-clamp-4 leading-relaxed">
              {post.content}
            </p>
          )}

          <div className="flex items-center text-xs text-gray-500 font-bold gap-3">
            <div className={`flex items-center gap-1.5 px-3 py-2 rounded-full transition-all ${isExpanded ? 'bg-orange-50 text-orange-600' : 'bg-gray-50 hover:bg-gray-100 text-gray-600'}`}>
              <MessageSquare size={16} />
              <span>Comments</span>
              {isExpanded ? <ChevronUp size={16} className="ml-1 opacity-70" /> : <ChevronDown size={16} className="ml-1 opacity-70" />}
            </div>
            <button className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-full transition-all" onClick={e => e.stopPropagation()}>
              <Share size={16} /> Share
            </button>
            <button className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-full transition-all" onClick={e => e.stopPropagation()}>
              <Bookmark size={16} /> Save
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Comments Section */}
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-[800px] border-t border-gray-100 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="bg-gray-50/50 p-6 pl-16">
          <form onSubmit={handleCommentSubmit} className="mb-6 relative">
            <textarea
              className="w-full bg-white border border-gray-200 text-gray-900 rounded-2xl p-4 pr-32 focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none text-sm shadow-sm transition-all resize-none placeholder:text-gray-400"
              rows="2"
              placeholder="What are your thoughts?"
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
            ></textarea>
            <div className="absolute right-3 bottom-3">
              <button
                type="submit"
                disabled={commenting || !newComment.trim()}
                className="bg-gray-900 text-white font-bold py-2 px-6 rounded-xl text-sm hover:bg-gray-800 disabled:bg-gray-300 disabled:text-gray-500 transition-all shadow-sm"
              >
                {commenting ? 'Posting...' : 'Comment'}
              </button>
            </div>
          </form>

          {loadingComments ? (
            <div className="flex justify-center py-6"><div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div></div>
          ) : (
            <CommentThread
              comments={comments}
              postId={post._id}
              onAddComment={async (content, parentId = null) => {
                const res = await fetch(`/api/posts/${post._id}/comments`, {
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
          )}
        </div>
      </div>
    </div>
  );
}