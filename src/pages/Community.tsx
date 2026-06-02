import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Heart, Share2, MoreVertical, Image as ImageIcon } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";
import { useAuth } from "../lib/AuthContext";
import { PullToRefresh } from "../components/PullToRefresh";

const tabs = ["All Feed", "Exam Updates", "Current Affairs", "Teachers", "Discussion"];

export default function Community() {
  const [activeTab, setActiveTab] = useState("All Feed");
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/community/posts");
      const data = await res.json();
      setPosts(data);
    } catch (err) {
      console.error("Failed to fetch community feed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleLike = async (e: React.MouseEvent, postId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;

    // Optimistic UI updates
    setPosts(prevPosts => prevPosts.map(post => {
      if (post.id === postId) {
        const likedBy = post.likedBy || [];
        const alreadyLiked = likedBy.includes(user.id);
        const nextLikedBy = alreadyLiked 
          ? likedBy.filter((uid: string) => uid !== user.id) 
          : [...likedBy, user.id];
        return {
          ...post,
          likedBy: nextLikedBy,
          likes: alreadyLiked ? Math.max(0, post.likes - 1) : post.likes + 1
        };
      }
      return post;
    }));

    try {
      const res = await fetch(`/api/community/posts/${postId}/like`, {
        method: "POST"
      });
      const data = await res.json();
      setPosts(prevPosts => prevPosts.map(post => {
        if (post.id === postId) {
          return {
            ...post,
            likes: data.likes,
            likedBy: data.likedBy
          };
        }
        return post;
      }));
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  const filteredPosts = posts.filter(post => {
    if (activeTab === "All Feed") return true;
    if (activeTab === "Exam Updates") return post.tag === "EXAM UPDATE";
    if (activeTab === "Current Affairs") return post.tag === "CURRENT AFFAIRS";
    if (activeTab === "Discussion") return post.tag === "DOUBT" || post.tag === "GENERAL";
    if (activeTab === "Teachers") return post.authorRole === "Teacher" || post.isOfficial;
    return true;
  });

  return (
    <PullToRefresh onRefresh={fetchPosts}>
      <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-20">
      
      {/* Create Post Input */}
      <Link to="/community/create" className="block bg-white p-4 border-b border-[var(--color-border)] shadow-sm hover:bg-gray-50 transition-colors">
        <div className="flex gap-3 items-center">
          <div className="h-10 w-10 shrink-0 bg-[var(--color-primary)] rounded-full flex items-center justify-center text-white font-bold text-sm">
            {(user?.name || "Student").substring(0, 1).toUpperCase()}
          </div>
          <div className="flex-1 flex bg-gray-100 rounded-full px-4 py-2 items-center text-sm text-gray-500 cursor-pointer">
            Write something or ask a doubt...
          </div>
          <Button variant="ghost" size="icon" className="shrink-0 text-gray-500 hover:text-[var(--color-primary)] hover:bg-blue-50">
             <ImageIcon className="h-5 w-5" />
          </Button>
        </div>
      </Link>

      {/* Tabs */}
      <div className="sticky top-14 sm:top-16 z-30 bg-white border-b border-[var(--color-border)] shadow-[0_4px_6px_-6px_rgba(0,0,0,0.1)]">
        <div className="flex overflow-x-auto scrollbar-hide px-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors border-b-2",
                activeTab === tab 
                  ? "border-[var(--color-primary)] text-[var(--color-primary)]" 
                  : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Feed Content */}
      <main className="flex-1 p-3 sm:p-4 max-w-2xl mx-auto w-full space-y-4">
        {loading ? (
          <div className="text-center py-10 text-sm text-gray-500">
            Loading community feed...
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-10 bg-white border rounded-xl shadow-xs">
            <p className="text-gray-500 font-medium">No posts found in this category.</p>
          </div>
        ) : (
          filteredPosts.map((post) => {
            const hasLiked = user && post.likedBy?.includes(user.id);
            return (
              <Link key={post.id} to={`/community/post/${post.id}`} className="block outline-none">
                <Card className="shadow-sm border-[var(--color-border)] overflow-hidden hover:border-[var(--color-primary)] transition-colors bg-white">
                  <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between space-y-0">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "h-10 w-10 shrink-0 rounded-full flex items-center justify-center relative font-bold text-sm",
                        post.isOfficial ? "bg-blue-100 text-blue-700" : "bg-gray-200 text-gray-700"
                      )}>
                        {post.authorInitials || "ST"}
                        {post.isOfficial && (
                          <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-0.5 border-2 border-white">
                            <svg className="h-2 w-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-gray-900 leading-tight">{post.authorName}</h3>
                        <div className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                          <span>{post.authorRole}</span> • <span>{post.timeAgo}</span>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 -mr-2">
                      <MoreVertical className="h-5 w-5" />
                    </Button>
                  </CardHeader>
                  <CardContent className="p-4 pt-1">
                    <div className={cn(
                      "inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wider mb-2",
                      post.tag === "EXAM UPDATE" ? "bg-red-50 text-red-600 border border-red-100" :
                      post.tag === "CURRENT AFFAIRS" ? "bg-teal-50 text-teal-600 border border-teal-100" :
                      post.tag === "DOUBT" ? "bg-purple-50 text-purple-600 border border-purple-100" :
                      "bg-gray-50 text-gray-600 border border-gray-100"
                    )}>
                      {post.tag}
                    </div>
                    <p className="text-sm text-gray-800 leading-relaxed mb-3 font-medium whitespace-pre-line">
                      {post.content}
                    </p>
                    {post.imageUrl && (
                      <div className="rounded-xl overflow-hidden bg-gray-100 aspect-video flex items-center justify-center border border-[var(--color-border)] relative">
                        <img src={post.imageUrl} alt="Post attachment" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="p-3 border-t border-[var(--color-border)] bg-gray-50/50 flex justify-between">
                    <button 
                      onClick={(e) => handleLike(e, post.id)} 
                      className={cn(
                        "flex items-center gap-1.5 py-1 px-3 rounded-lg hover:bg-gray-100 transition-all",
                        hasLiked ? "text-red-600 font-bold" : "text-gray-500 hover:text-red-500"
                      )}
                    >
                      <Heart className={cn("h-5 w-5", hasLiked && "fill-red-500")} /> 
                      <span className="text-xs font-semibold">{post.likes || 0}</span>
                    </button>
                    <button className="flex items-center gap-1.5 text-gray-500 hover:text-[var(--color-primary)] transition-colors py-1 px-3 rounded-lg hover:bg-gray-100">
                      <MessageCircle className="h-5 w-5" /> 
                      <span className="text-xs font-semibold">{post.comments?.length || 0}</span>
                    </button>
                    <button 
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                      className="flex items-center gap-1.5 text-gray-500 hover:text-green-600 transition-colors py-1 px-3 rounded-lg hover:bg-gray-100"
                    >
                      <Share2 className="h-5 w-5" /> 
                      <span className="text-xs font-semibold">Share</span>
                    </button>
                  </CardFooter>
                </Card>
              </Link>
            );
          })
        )}
      </main>
    </div>
    </PullToRefresh>
  );
}
