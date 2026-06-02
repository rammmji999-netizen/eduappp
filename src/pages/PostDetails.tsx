import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MessageCircle, Heart, Share2, MoreVertical, Send } from "lucide-react";
import { Button } from "../components/ui/button";
import { useAuth } from "../lib/AuthContext";
import { cn } from "../lib/utils";

export default function PostDetails() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [comment, setComment] = useState("");
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchPostDetails = async () => {
    try {
      const res = await fetch(`/api/community/posts/${postId}`);
      if (!res.ok) throw new Error("Post not found");
      const data = await res.json();
      setPost(data);
    } catch (err) {
      console.error("Error loading post details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPostDetails();
  }, [postId]);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user || !post) return;

    // Optimistic UI updates
    const likedBy = post.likedBy || [];
    const alreadyLiked = likedBy.includes(user.id);
    const nextLikedBy = alreadyLiked 
      ? likedBy.filter((uid: string) => uid !== user.id) 
      : [...likedBy, user.id];

    setPost({
      ...post,
      likedBy: nextLikedBy,
      likes: alreadyLiked ? Math.max(0, post.likes - 1) : post.likes + 1
    });

    try {
      const res = await fetch(`/api/community/posts/${post.id}/like`, { method: "POST" });
      const data = await res.json();
      setPost(prev => prev ? { ...prev, likes: data.likes, likedBy: data.likedBy } : null);
    } catch (err) {
      console.error("Failed to like post:", err);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || !post) return;

    const textPayload = comment;
    setComment("");

    try {
      const res = await fetch(`/api/community/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textPayload })
      });
      if (res.ok) {
        const updatedPost = await res.json();
        setPost(updatedPost);
      }
    } catch (err) {
      console.error("Failed to add comment:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-[100dvh] bg-gray-50 items-center justify-center text-sm text-gray-500">
        Loading post details...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex flex-col min-h-[100dvh] bg-gray-50 items-center justify-center p-4 text-center">
        <p className="text-gray-500 font-bold mb-4">Post not found or deleted.</p>
        <Button onClick={() => navigate("/community")}>Back to Community</Button>
      </div>
    );
  }

  const hasLiked = user && post.likedBy?.includes(user.id);

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-20">
      <header className="sticky top-0 z-40 bg-white border-b shadow-sm px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
           <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
             <ArrowLeft className="h-5 w-5" />
           </button>
           <h1 className="text-lg font-bold font-heading text-gray-900">Post</h1>
        </div>
        <Button variant="ghost" size="icon" className="text-gray-500">
           <MoreVertical className="h-5 w-5" />
        </Button>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full">
         <div className="bg-white p-4">
            <div className="flex items-center gap-3 mb-3">
               <div className={cn(
                  "h-10 w-10 shrink-0 rounded-full flex items-center justify-center relative font-bold text-sm",
                  post.isOfficial ? "bg-blue-100 text-blue-700" : "bg-gray-200 text-gray-700"
               )}>
                  {post.authorInitials || "ST"}
               </div>
               <div>
                  <h3 className="font-bold text-sm text-gray-900 leading-tight">{post.authorName}</h3>
                  <div className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                     <span>{post.authorRole}</span> • <span>{post.timeAgo}</span>
                  </div>
               </div>
            </div>

            <div className={cn(
              "inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wider mb-2",
              post.tag === "EXAM UPDATE" ? "bg-red-50 text-red-600 border border-red-100" :
              post.tag === "CURRENT AFFAIRS" ? "bg-teal-50 text-teal-600 border border-teal-100" :
              post.tag === "DOUBT" ? "bg-purple-50 text-purple-600 border border-purple-100" :
              "bg-gray-50 text-gray-600 border border-gray-100"
            )}>
               {post.tag}
            </div>
            
            <p className="text-sm text-gray-800 leading-relaxed mb-4 font-medium whitespace-pre-line">
               {post.content}
            </p>
            
            {post.imageUrl && (
              <div className="rounded-xl overflow-hidden bg-gray-100 aspect-video flex items-center justify-center border relative mb-4">
                 <img src={post.imageUrl} alt="Post attachment" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="flex justify-between border-t border-b py-2 mb-4">
               <button 
                  onClick={handleLike} 
                  className={cn(
                     "flex flex-1 justify-center items-center gap-2 transition-colors py-1.5 rounded-lg hover:bg-gray-50",
                     hasLiked ? "text-red-500 font-bold" : "text-gray-500 hover:text-red-500"
                  )}
               >
                  <Heart className={cn("h-5 w-5", hasLiked && "fill-red-500")} /> 
                  <span className="text-xs font-semibold">{post.likes}</span>
               </button>
               <button className="flex flex-1 justify-center items-center gap-2 text-gray-500 hover:text-[var(--color-primary)] transition-colors py-1.5 rounded-lg hover:bg-gray-50">
                  <MessageCircle className="h-5 w-5" /> 
                  <span className="text-xs font-semibold">{post.comments?.length || 0}</span>
               </button>
               <button className="flex flex-1 justify-center items-center gap-2 text-gray-500 hover:text-green-600 transition-all py-1.5 rounded-lg hover:bg-gray-50">
                  <Share2 className="h-5 w-5" /> 
                  <span className="text-xs font-semibold">Share</span>
               </button>
            </div>

            {/* Comments Section */}
            <div className="space-y-4">
               <h3 className="font-bold text-sm text-gray-900 mb-3">Comments ({post.comments?.length || 0})</h3>
               
               {post.comments && post.comments.map((comment: any, idx: number) => (
                  <div key={comment.id || idx} className="flex gap-3">
                     <div className="h-8 w-8 shrink-0 bg-gray-200 rounded-full flex items-center justify-center font-bold text-[10px] text-gray-600">
                        {comment.authorName.substring(0, 2).toUpperCase()}
                     </div>
                     <div className="flex-1 bg-gray-50 p-3 rounded-xl rounded-tl-none border">
                        <h4 className="text-xs font-bold text-gray-900 mb-1 flex items-center justify-between">
                           <span>{comment.authorName}</span>
                           <span className={cn(
                              "text-[8px] font-bold px-1.5 py-[1px] rounded uppercase ml-2",
                              comment.authorRole === "Teacher" ? "bg-blue-100 text-blue-700" :
                              comment.authorRole === "Official" ? "bg-red-100 text-red-700" :
                              "bg-gray-200 text-gray-600"
                           )}>
                              {comment.authorRole}
                           </span>
                        </h4>
                        <p className="text-xs text-gray-700 font-medium">{comment.text}</p>
                        <div className="flex items-center gap-4 mt-2">
                           <button className="text-[10px] font-bold text-gray-500 hover:text-gray-900">Reply</button>
                           <span className="text-[10px] text-gray-400">{comment.timeAgo}</span>
                        </div>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </main>

      {/* Comment Input Sticky Bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-3 sm:px-4 z-40 max-w-2xl mx-auto flex items-center gap-2 shadow-[0_-4px_6px_-6px_rgba(0,0,0,0.1)]">
         <div className="h-9 w-9 shrink-0 bg-[var(--color-primary)] rounded-full flex items-center justify-center text-white font-bold text-xs">
            {(user?.name || "Student").substring(0,1).toUpperCase()}
         </div>
         <form onSubmit={handleCommentSubmit} className="flex-1 flex gap-2">
            <input 
               type="text" 
               value={comment}
               onChange={(e) => setComment(e.target.value)}
               placeholder="Add a comment..." 
               className="flex-1 bg-gray-100 rounded-full h-10 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] text-gray-900"
            />
            <Button type="submit" size="icon" disabled={!comment.trim()} className="rounded-full shrink-0 h-10 w-10">
               <Send className="h-4 w-4" />
            </Button>
         </form>
      </div>
    </div>
  );
}
