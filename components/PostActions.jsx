'use client';
import { useState, useEffect } from "react";
import { toggleLikePost, addComment, getPostComments } from "@/services/database";

export default function PostActions({ post, user, onPostUpdated }) {
  const [likesCount, setLikesCount] = useState(post.likes || 0);
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const imageUrl = post.imageUrl || post.image || null;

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

  const handleDownload = async () => {
    if (!imageUrl || downloading) return;
    setDownloading(true);
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const ext = (blob.type.split("/")[1] || "jpg").split(";")[0];
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `hawaasummaa-${post.$id}.${ext}`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    } catch {
      window.open(imageUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloading(false);
    }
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
    <div style={{ marginTop: "10px", borderTop: "1px solid #e2e8f0", paddingTop: "10px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        <button
          type="button"
          onClick={handleLike}
          style={{
            padding: "6px 12px",
            cursor: "pointer",
            backgroundColor: liked ? "#0ea5e9" : "#f1f5f9",
            color: liked ? "#ffffff" : "#0f172a",
            border: "none",
            borderRadius: "4px",
            fontWeight: "500",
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
            fontWeight: "500",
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
            fontWeight: "500",
          }}
        >
          {copied ? "Link Copied!" : "Share"}
        </button>

        {imageUrl && (
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            style={{
              padding: "6px 12px",
              cursor: downloading ? "not-allowed" : "pointer",
              backgroundColor: "#e2e8f0",
              color: "#0f172a",
              border: "none",
              borderRadius: "4px",
              fontWeight: "500",
            }}
          >
            {downloading ? "Saving..." : "Download"}
          </button>
        )}
      </div>

      {showComments && (
        <div style={{ marginTop: "12px" }}>
          <form onSubmit={handleAddComment} style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              style={{
                flex: 1,
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                backgroundColor: "#ffffff",
                color: "#0f172a",
                fontSize: "14px",
                outline: "none",
              }}
            />
            <button
              type="submit"
              disabled={submitting || !commentText.trim()}
              style={{
                padding: "8px 16px",
                backgroundColor: submitting || !commentText.trim() ? "#93c5fd" : "#0070f3",
                color: "#ffffff",
                border: "none",
                borderRadius: "6px",
                fontWeight: "500",
                cursor: submitting || !commentText.trim() ? "not-allowed" : "pointer",
              }}
            >
              {submitting ? "..." : "Send"}
            </button>
          </form>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {comments.map((c) => (
              <div
                key={c.$id}
                style={{
                  padding: "8px 12px",
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  color: "#0f172a",
                  lineHeight: "1.4",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2px" }}>
                  <strong style={{ color: "#0f172a", fontSize: "13px" }}>
                    {c.userName}
                  </strong>
                  {c.$createdAt && (
                    <span style={{ color: "#64748b", fontSize: "11px" }}>
                      {new Date(c.$createdAt).toLocaleString()}
                    </span>
                  )}
                </div>
                <p style={{ margin: 0, color: "#1e293b", fontSize: "14px", wordBreak: "break-word" }}>
                  {c.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}