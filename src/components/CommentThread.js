'use client';

import { useState } from 'react';
import { Reply } from 'lucide-react';

export default function CommentThread({ comments, postId, onAddComment }) {
    // Track which comments are being replied to
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyContent, setReplyContent] = useState({});

    const handleReplySubmit = async (e, parentId) => {
        e.preventDefault();
        const content = replyContent[parentId];
        if (!content?.trim()) return;

        await onAddComment(content, parentId);
        setReplyingTo(null);
        setReplyContent({ ...replyContent, [parentId]: '' });
    };

    // Recursive function to render a comment and its replies
    const renderComment = (comment, depth = 0) => {
        return (
            <div key={comment._id} className={depth > 0 ? 'ml-8 mt-4' : ''}>
                <div className="flex gap-4">
                    <div className="w-8 h-8 bg-gradient-to-tr from-gray-200 to-gray-300 rounded-full flex-shrink-0 shadow-sm border border-white"></div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-xs text-gray-900">u/{comment.author?.name || comment.author?.username || 'user'}</span>
                            <span className="text-[11px] font-medium text-gray-400">
                                {new Date(comment.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{comment.content}</p>
                        <button
                            onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
                            className="mt-2 flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-orange-600 transition-colors"
                        >
                            <Reply size={14} /> Reply
                        </button>

                        {/* Reply Form */}
                        {replyingTo === comment._id && (
                            <form onSubmit={(e) => handleReplySubmit(e, comment._id)} className="mt-3 mb-4 relative">
                                <textarea
                                    className="w-full bg-white border border-gray-200 text-gray-900 rounded-xl p-3 pr-24 focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none text-sm shadow-sm transition-all resize-none placeholder:text-gray-400"
                                    rows="2"
                                    placeholder="Write a reply..."
                                    value={replyContent[comment._id] || ''}
                                    onChange={e => setReplyContent({ ...replyContent, [comment._id]: e.target.value })}
                                ></textarea>
                                <div className="absolute right-2 bottom-2">
                                    <button
                                        type="submit"
                                        className="bg-gray-900 text-white font-bold py-1.5 px-4 rounded-lg text-sm hover:bg-gray-800 transition-all shadow-sm"
                                    >
                                        Reply
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>

                {/* Render replies recursively */}
                {comment.replies && comment.replies.length > 0 && (
                    <div className="mt-2 border-l-2 border-gray-100 pl-2">
                        {comment.replies.map(reply => renderComment(reply, depth + 1))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {comments.length === 0 ? (
                <p className="text-gray-400 text-sm font-medium py-4">No comments yet. Be the first to share what you think!</p>
            ) : (
                comments.map(comment => renderComment(comment))
            )}
        </div>
    );
}