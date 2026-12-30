'use client';
import { useState, useEffect } from "react";
import { toggleLikePost, addComment, getPostComments } from "@/services/database";

export default function PostActions({ post, user, onPostUpdated }) {
  const [likesCount, setLikesCount] = useState(post.likes || 0);
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const list = Array.isArray(post.likedBy)
      ? post.likedBy
      : post.likedBy
      ? JSON.parse(post.likedBy)
      : [];
    setLiked(Boolean(user?.id && list.includes(user.id)));
    setLikesCount(post.likes ?? list.length ?? 0);
  }, [post, user]);

  const handleLike = async () => {
    if (!user?.id) return;
    const res = await toggleLikePost(post.$id, user.id);
    if (res.success) {
      setLiked(res.liked);
      setLikesCount(res.post.likes);
      onPostUpdated?.();
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/posts?post=${post.$id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Post by ${post.userName}`,
          text: post.content,
          url: shareUrl,
        });
        return;
      } catch {
        // user cancelled share sheet
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadComments = async () => {
    const res = await getPostComments(post.$id);
    if (res.success) setComments(res.comments);
  };

  const handleToggleComments = async () => {
    const next = !showComments;
    setShowComments(next);
    if (next) await loadComments();
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !user?.id) return;
    setSubmitting(true);
    const res = await addComment(post.$id, user.id, user.name, commentText.trim());
    setSubmitting(false);
    if (res.success) {
      setCommentText("");
      await loadComments();
      onPostUpdated?.();
    }
  };

  return (
    <div style={{ marginTop: "10px", borderTop: "1px solid #eee", paddingTop: "10px" }}>
      <div style={{ display: "flex", gap: "10px" }}>
        <button
          type="button"
          onClick={handleLike}
          style={{
            padding: "6px 12px",
            cursor: "pointer",
            backgroundColor: liked ? "#0ea5e9" : "#f1f5f9",
            color: liked ? "white" : "#0f172a",
            border: "none",
            borderRadius: "4px",
          }}
        >
          {liked ? "Liked" : "Like"} ({likesCount})
        </button>

        <button
          type="button"
          onClick={handleToggleComments}
          style={{
            padding: "6px 12px",
            cursor: "pointer",
            backgroundColor: "#f1f5f9",
            color: "#0f172a",
            border: "none",
            borderRadius: "4px",
          }}
        >
          Comment ({post.commentsCount ?? comments.length})
        </button>

        <button
          type="button"
          onClick={handleShare}
          style={{
            padding: "6px 12px",
            cursor: "pointer",
            backgroundColor: "#f1f5f9",
            color: "#0f172a",
            border: "none",
            borderRadius: "4px",
          }}
        >
          {copied ? "Link Copied!" : "Share"}
        </button>
      </div>

      {showComments && (
        <div style={{ marginTop: "12px" }}>
          <form onSubmit={handleAddComment} style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              style={{ flex: 1, padding: "8px", border: "1px solid #cbd5e1", borderRadius: "4px" }}
            />
            <button
              type="submit"
              disabled={submitting || !commentText.trim()}
              style={{ padding: "8px 14px", backgroundColor: "#0070f3", color: "white", border: "none", borderRadius: "4px" }}
            >
              {submitting ? "..." : "Send"}
            </button>
          </form>

          {comments.map((c) => (
            <div key={c.$id} style={{ padding: "6px 8px", backgroundColor: "#f8fafc", marginBottom: "6px", borderRadius: "4px" }}>
              <strong>{c.userName}:</strong> <span>{c.content}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}