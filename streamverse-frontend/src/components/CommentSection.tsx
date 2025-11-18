import { useState, useEffect } from 'react';
import api from '../api/axios';
import type { Comment } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from '../utils/dateUtils';
import { formatNumber } from '../utils/numberUtils';

interface CommentSectionProps {
  videoId: string;
}

const CommentSection = ({ videoId }: CommentSectionProps) => {
  const { currentUser } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    fetchComments();
  }, [videoId]);

  const fetchComments = async () => {
    try {
      const response = await api.get(`/comments/video/${videoId}`);
      setComments(response.data.comments);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!currentUser || !newComment.trim()) return;

    try {
      const response = await api.post('/comments', {
        content: newComment,
        videoId,
      });
      setComments([response.data.comment, ...comments]);
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleReply = async (parentCommentId: string) => {
    if (!currentUser || !replyText.trim()) return;

    try {
      const response = await api.post('/comments', {
        content: replyText,
        videoId,
        parentCommentId,
      });
      
      // Update the parent comment's replies
      setComments(comments.map(comment => 
        comment._id === parentCommentId
          ? { ...comment, replies: [...comment.replies, response.data.comment] }
          : comment
      ));
      
      setReplyText('');
      setReplyingTo(null);
    } catch (error) {
      console.error('Error adding reply:', error);
    }
  };

  if (loading) {
    return <div className="bg-white rounded-lg p-6 shadow-sm">Loading comments...</div>;
  }

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm">
      <h2 className="text-xl font-bold mb-6">{formatNumber(comments.length)} Comments</h2>

      {/* Add Comment */}
      {currentUser && (
        <div className="flex gap-4 mb-8">
          <img
            src={currentUser.profilePicture}
            alt={currentUser.displayName}
            className="w-10 h-10 rounded-full"
          />
          <div className="flex-1">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="w-full border-b-2 border-gray-300 focus:border-blue-500 outline-none resize-none"
              rows={1}
              onFocus={(e) => e.target.rows = 3}
              onBlur={(e) => !newComment && (e.target.rows = 1)}
            />
            {newComment && (
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => setNewComment('')}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddComment}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Comment
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-6">
        {comments.map((comment) => (
          <div key={comment._id} className="flex gap-4">
            <img
              src={comment.author.profilePicture}
              alt={comment.author.displayName}
              className="w-10 h-10 rounded-full"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-sm">{comment.author.displayName}</span>
                <span className="text-xs text-gray-600">{formatDistanceToNow(comment.createdAt)}</span>
                {comment.isEdited && <span className="text-xs text-gray-500">(edited)</span>}
              </div>
              <p className="text-gray-800 mb-2">{comment.content}</p>
              
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-1 text-sm text-gray-600 hover:text-blue-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                  </svg>
                  <span>{comment.likesCount}</span>
                </button>

                {currentUser && (
                  <button
                    onClick={() => setReplyingTo(comment._id)}
                    className="text-sm text-gray-600 hover:text-blue-600"
                  >
                    Reply
                  </button>
                )}
              </div>

              {/* Reply Form */}
              {replyingTo === comment._id && (
                <div className="flex gap-2 mt-4">
                  <img
                    src={currentUser?.profilePicture}
                    alt={currentUser?.displayName}
                    className="w-8 h-8 rounded-full"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={`Reply to ${comment.author.displayName}...`}
                      className="w-full border-b-2 border-gray-300 focus:border-blue-500 outline-none px-2 py-1"
                    />
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => {
                          setReplyingTo(null);
                          setReplyText('');
                        }}
                        className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleReply(comment._id)}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Replies */}
              {comment.replies.length > 0 && (
                <div className="mt-4 space-y-4">
                  {comment.replies.map((reply) => (
                    <div key={reply._id} className="flex gap-3">
                      <img
                        src={reply.author.profilePicture}
                        alt={reply.author.displayName}
                        className="w-8 h-8 rounded-full"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm">{reply.author.displayName}</span>
                          <span className="text-xs text-gray-600">{formatDistanceToNow(reply.createdAt)}</span>
                        </div>
                        <p className="text-sm text-gray-800">{reply.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommentSection;
