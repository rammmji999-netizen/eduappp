import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Search, Bookmark, BookmarkCheck, ZoomIn, ZoomOut, Moon, Sun, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";

export default function PdfReader() {
  const navigate = useNavigate();
  const { noteId } = useParams();
  const [note, setNote] = useState<any>(null);
  const [scale, setScale] = useState(1);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 45;

  useEffect(() => {
    if (noteId) {
      fetch(`/api/notes/${noteId}`)
        .then(res => res.json())
        .then(data => setNote(data));
    }
  }, [noteId]);

  const handleZoomIn = () => setScale(s => Math.min(s + 0.25, 3));
  const handleZoomOut = () => setScale(s => Math.max(s - 0.25, 0.5));

  // Touch handlers for simulated pinch-to-zoom
  const lastDistRef = useRef<number | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      lastDistRef.current = dist;
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastDistRef.current !== null) {
      // Don't prevent default forcefully here to avoid breaking native scroll in some cases,
      // but in a real app you'd want to prevent default to stop zooming the whole page.
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const delta = dist - lastDistRef.current;
      
      if (Math.abs(delta) > 10) {
        setScale(s => Math.min(Math.max(0.5, s + (delta > 0 ? 0.05 : -0.05)), 4));
        lastDistRef.current = dist;
      }
    }
  };

  const onTouchEnd = () => {
    lastDistRef.current = null;
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-[var(--color-background)]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[var(--color-card)] border-b border-[var(--color-border)] shadow-sm">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-3 overflow-hidden">
            <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 shrink-0">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-sm font-bold font-heading truncate">{note?.title || 'Loading Note...'}</h1>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button onClick={() => setShowSearch(!showSearch)} className="p-2 rounded-full hover:bg-gray-100">
              <Search className="h-5 w-5" />
            </button>
            <button onClick={() => setIsBookmarked(!isBookmarked)} className="p-2 rounded-full hover:bg-gray-100">
              {isBookmarked ? <BookmarkCheck className="h-5 w-5 text-[var(--color-primary)]" /> : <Bookmark className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Search Bar Dropdown */}
        {showSearch && (
          <div className="px-4 py-2 border-t border-[var(--color-border)] bg-gray-50 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search in document..." 
                className="w-full h-9 pl-9 pr-4 rounded-lg border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] bg-white"
                autoFocus
              />
            </div>
            <button onClick={() => setShowSearch(false)} className="p-2 rounded-lg text-gray-500 hover:bg-gray-200">
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
      </header>

      {/* Reader Toolbox */}
      <div className="sticky top-14 z-30 flex items-center justify-between px-4 py-2 bg-gray-100 border-b border-[var(--color-border)] shadow-inner">
        <div className="flex bg-white rounded-lg border border-[var(--color-border)] overflow-hidden shadow-sm">
          <button onClick={handleZoomOut} className="p-1.5 hover:bg-gray-50 text-gray-600 border-r border-[var(--color-border)]">
            <ZoomOut className="h-4 w-4" />
          </button>
          <div className="px-3 py-1.5 text-xs font-bold text-gray-700 flex items-center justify-center min-w-[60px]">
            {Math.round(scale * 100)}%
          </div>
          <button onClick={handleZoomIn} className="p-1.5 hover:bg-gray-50 text-gray-600 border-l border-[var(--color-border)]">
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
           <button 
             onClick={() => setIsDarkMode(!isDarkMode)} 
             className="p-1.5 bg-white rounded-lg border border-[var(--color-border)] shadow-sm hover:bg-gray-50 flex items-center gap-1.5 px-3 text-xs font-bold text-gray-600 outline-none"
           >
             {isDarkMode ? <Sun className="h-3.5 w-3.5 text-amber-500" /> : <Moon className="h-3.5 w-3.5 text-indigo-500" />}
             {isDarkMode ? "Light mode" : "Dark mode"}
           </button>
        </div>
      </div>

      {/* PDF Content Area */}
      <main className="flex-1 relative bg-gray-200 overflow-hidden">
        {note?.pdf_url ? (
          <iframe 
            src={note.pdf_url} 
            className="w-full h-full border-none shadow-2xl"
            title="PDF Viewer"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="animate-pulse text-gray-500 font-bold uppercase tracking-widest text-[10px]">Assembling PDF document...</div>
          </div>
        )}
      </main>

      {/* Pagination Footer */}
      <footer className="bg-[var(--color-card)] border-t border-[var(--color-border)] p-3 flex items-center justify-between pb-safe shadow-[0_-4px_10px_rgba(0,0,0,0.03)] z-40">
        <Button 
           variant="outline" 
           size="sm" 
           onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
           disabled={currentPage === 1}
           className="h-9 px-3"
        >
          <ChevronLeft className="h-4 w-4 mr-1" /> Prev
        </Button>
        <div className="text-sm font-semibold">
           <span className="text-[var(--color-foreground)]">{currentPage}</span>
           <span className="text-gray-400 mx-1">/</span>
           <span className="text-gray-500">{totalPages}</span>
        </div>
        <Button 
           variant="outline" 
           size="sm"
           onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
           disabled={currentPage === totalPages}
           className="h-9 px-3"
        >
          Next <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </footer>
    </div>
  );
}

