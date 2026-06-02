import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Image as ImageIcon, Send, X } from "lucide-react";
import { Button } from "../components/ui/button";

const categories = ["General", "Doubt", "Exam Update", "Resources"];

export default function CreatePost() {
  const navigate = useNavigate();
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("General");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || loading) return;

    setLoading(true);
    try {
      // Map display categories to backend tags
      let tag = "General";
      if (category === "Doubt") tag = "DOUBT";
      if (category === "Exam Update") tag = "EXAM UPDATE";
      if (category === "Resources") tag = "RESOURCES";

      const res = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, tag })
      });

      if (!res.ok) {
        throw new Error("Failed to create post");
      }

      console.log("CLIENT - Post created successfully on server");
      navigate("/community");
    } catch (err) {
      console.error("Error creating post:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50">
      <header className="sticky top-0 z-40 bg-white border-b shadow-sm px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
           <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
             <ArrowLeft className="h-5 w-5" />
           </button>
           <h1 className="text-lg font-bold font-heading text-gray-900">Create Post</h1>
        </div>
        <Button 
           onClick={handleSubmit} 
           disabled={!content.trim()} 
           size="sm" 
           className="font-bold rounded-full px-4"
        >
           Post
        </Button>
      </header>

      <main className="flex-1 p-4 max-w-2xl mx-auto w-full">
         <div className="flex gap-3 mb-4 overflow-x-auto scrollbar-hide pb-2">
            {categories.map(cat => (
               <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors ${
                     category === cat 
                        ? "bg-gray-900 text-white border-gray-900" 
                        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
               >
                  {cat}
               </button>
            ))}
         </div>

         <div className="bg-white rounded-xl shadow-sm border p-4">
            <div className="flex gap-3">
               <div className="h-10 w-10 shrink-0 bg-[var(--color-primary)] rounded-full flex items-center justify-center text-white font-bold text-sm">
                  D
               </div>
               <div className="flex-1">
                  <h3 className="font-bold text-sm text-gray-900">Dinesh Lothiya</h3>
                  <p className="text-[10px] text-gray-500 font-medium">Posting in {category}</p>
               </div>
            </div>

            <textarea
               value={content}
               onChange={(e) => setContent(e.target.value)}
               placeholder="Write something or ask a doubt..."
               className="w-full mt-4 min-h-[150px] resize-none outline-none text-gray-900 text-sm font-medium placeholder:text-gray-400"
               autoFocus
            />
         </div>

         <div className="mt-4 flex gap-2">
            <Button variant="outline" className="flex-1 justify-center gap-2 font-bold bg-white text-gray-700">
               <ImageIcon className="h-5 w-5 text-green-500" />
               Add Photo
            </Button>
            <Button variant="outline" className="flex-1 justify-center gap-2 font-bold bg-white text-gray-700">
               <svg className="h-5 w-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
               Attach Doc
            </Button>
         </div>
      </main>
    </div>
  );
}
