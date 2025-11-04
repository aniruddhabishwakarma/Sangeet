import { useState, useEffect } from 'react';
import axios from 'axios';
import { useUser } from '../context/UserContext';
import { MessageSquare, Send, Edit2, Trash2, X, Check, User } from 'lucide-react';
import toast from 'react-hot-toast';

const CommentsSection = ({ songId }) => {
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [loading, setLoading] = useState(false);
  const maxLength = 500;

  const token = localStorage.getItem('authToken');
  const { user, loading: userLoading } = useUser();

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/api/songs/${songId}/comments/`);
        setComments(res.data);
      } catch (err) {
        console.error('❌ Error fetching comments:', err);
      }
    };

    if (!userLoading && songId) fetchComments();
  }, [songId, userLoading]);

  const handleSubmit = async () => {
    if (!comment.trim() || !token || userLoading || !user) return;
    setLoading(true);
    try {
      const res = await axios.post(
        `http://localhost:8000/api/songs/${songId}/comments/add/`,
        { content: comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComments((prev) => [res.data, ...prev]);
      setComment('');
      toast.success('Comment posted successfully!');
    } catch (err) {
      console.error('❌ Error posting comment:', err);
      toast.error('Failed to post comment');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!token || userLoading || !user) return;
    try {
      await axios.delete(`http://localhost:8000/api/comments/${commentId}/delete/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      toast.success('Comment deleted');
    } catch (err) {
      console.error('❌ Error deleting comment:', err);
      toast.error('Failed to delete comment');
    }
  };

  const handleEdit = async (commentId) => {
    if (!token || userLoading || !user || !editContent.trim()) return;
    try {
      const res = await axios.put(
        `http://localhost:8000/api/comments/${commentId}/edit/`,
        { content: editContent },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? { ...c, content: res.data.content } : c))
      );
      setEditingCommentId(null);
      setEditContent('');
      toast.success('Comment updated');
    } catch (err) {
      console.error('❌ Error editing comment:', err);
      toast.error('Failed to update comment');
    }
  };

  if (userLoading) return null; // ⛔ Avoid rendering until user is loaded

  return (
    <div className="mt-10 bg-[#181818] rounded-lg p-6">
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-6">
        <MessageSquare className="w-6 h-6 text-green-500" />
        <h2 className="text-2xl font-bold text-white">
          Comments
          <span className="ml-2 text-gray-400 text-base font-normal">({comments.length})</span>
        </h2>
      </div>

      {/* Comment Input Area */}
      <div className="bg-[#282828] rounded-lg p-4 mb-6 border border-zinc-700">
        <div className="flex gap-3">
          {user?.profile_picture ? (
            <img
              src={user.profile_picture}
              alt="Your profile"
              className="w-10 h-10 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-white" />
            </div>
          )}
          <div className="flex-1">
            <textarea
              placeholder="Share your thoughts about this track..."
              className="w-full bg-[#1a1a1a] border border-zinc-700 text-white placeholder:text-gray-500 rounded-lg p-3 resize-none focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition-all"
              rows={3}
              maxLength={maxLength}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-gray-500">
                {comment.length}/{maxLength} characters
              </span>
              <button
                onClick={handleSubmit}
                className="bg-green-500 hover:bg-green-600 text-black font-semibold px-4 py-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                disabled={!comment.trim() || loading}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                    Posting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Post Comment
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Comments List */}
      {comments.length === 0 ? (
        <div className="text-center py-12">
          <MessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No comments yet</p>
          <p className="text-gray-500 text-sm mt-1">Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((c) => (
            <div
              key={c.id}
              className="bg-[#282828] rounded-lg p-4 border border-zinc-700 hover:border-zinc-600 transition-colors"
            >
              {/* Comment Header */}
              <div className="flex items-start gap-3">
                {c.profile_picture ? (
                  <img
                    src={c.profile_picture}
                    alt={c.display_name}
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-white" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  {/* User Info and Timestamp */}
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-white text-sm">{c.display_name}</h4>
                      <p className="text-xs text-gray-500">
                        {new Date(c.timestamp).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>

                    {/* Action Buttons (Edit/Delete) */}
                    {user?.id === c.user_id && editingCommentId !== c.id && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingCommentId(c.id);
                            setEditContent(c.content);
                          }}
                          className="p-2 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-blue-400 hover:text-blue-300 transition-all group"
                          title="Edit comment"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="p-2 rounded-lg bg-zinc-700 hover:bg-red-600 text-red-400 hover:text-white transition-all group"
                          title="Delete comment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Comment Content or Edit Mode */}
                  {editingCommentId === c.id ? (
                    <div className="space-y-3">
                      <textarea
                        className="w-full bg-[#1a1a1a] border border-zinc-700 text-white rounded-lg p-3 text-sm resize-none focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition-all"
                        rows={3}
                        maxLength={maxLength}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                      />
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          {editContent.length}/{maxLength} characters
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingCommentId(null);
                              setEditContent('');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-gray-300 hover:text-white text-sm font-medium transition-all flex items-center gap-1.5"
                          >
                            <X className="w-3.5 h-3.5" />
                            Cancel
                          </button>
                          <button
                            onClick={() => handleEdit(c.id)}
                            className="px-3 py-1.5 rounded-lg bg-green-500 hover:bg-green-600 text-black text-sm font-semibold transition-all flex items-center gap-1.5"
                            disabled={!editContent.trim()}
                          >
                            <Check className="w-3.5 h-3.5" />
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap break-words">
                      {c.content}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentsSection;
