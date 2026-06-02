import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Filter, ShoppingCart, Star } from "lucide-react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { PullToRefresh } from "../components/PullToRefresh";

export default function Store() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [books, setBooks] = useState<any[]>([]);

  const categories = ["All", "History", "Geography", "Polity", "Maths"];

  useEffect(() => {
     fetch("/api/books")
       .then(res => res.json())
       .then(data => setBooks(data));
  }, []);

  return (
    <PullToRefresh onRefresh={handleRefresh} className="flex flex-col gap-6 py-2 pb-20">
      <div className="px-4 mt-2 flex items-center justify-between">
        <div>
           <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Premium exam books & study packages</span>
        </div>
        <Button variant="outline" size="icon" asChild className="rounded-full h-10 w-10 relative bg-amber-50 text-amber-600 border-amber-200">
           <Link to="/cart">
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-[10px] text-white flex items-center justify-center font-bold">2</span>
           </Link>
        </Button>
      </div>

      <div className="px-4 sticky top-14 sm:top-16 z-30 bg-[var(--color-background)] pt-2 pb-3">
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search books..." 
              className="w-full h-10 pl-9 pr-4 rounded-xl border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] shadow-sm bg-[var(--color-card)]"
            />
          </div>
          <Button variant="outline" size="icon" className="shrink-0 h-10 w-10 rounded-xl">
            <Filter className="h-4 w-4 text-gray-600" />
          </Button>
        </div>

        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 text-sm font-semibold rounded-full whitespace-nowrap transition-colors border ${
                activeCategory === cat 
                  ? "bg-gray-900 border-gray-900 text-white shadow-md" 
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
        {books.map((book) => (
          <Card key={book.id} className="shadow-sm overflow-hidden flex flex-col hover:border-[var(--color-primary)] transition-colors">
            <Link to={`/store/${book.id}`} className="flex-1 flex flex-col">
               <div className="aspect-[3/4] bg-gray-100 flex items-center justify-center p-4 relative">
                 <img src={book.thumbnail_url || `https://placehold.co/300x400/e2e8f0/64748b?text=${encodeURIComponent(book.title)}`} alt={book.title} className="max-h-full max-w-full drop-shadow-md rounded-r-md rounded-l-sm" />
                 {book.old_price && (
                    <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
                       {Math.round(((parseFloat(book.old_price) - parseFloat(book.price)) / parseFloat(book.old_price)) * 100)}% OFF
                    </div>
                 )}
               </div>
               <CardContent className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                     <h3 className="font-bold text-sm leading-tight line-clamp-2">{book.title}</h3>
                     <p className="text-[10px] text-[var(--color-muted-foreground)] mt-1 font-medium">{book.category || 'Books'}</p>
                     <div className="flex items-center gap-1 mt-1 font-medium text-[11px] text-amber-500">
                        <Star className="h-3 w-3 fill-amber-500" /> {book.rating || '4.5'}
                     </div>
                  </div>
                  <div className="mt-2 flex items-end gap-1.5">
                     <span className="font-bold text-base">₹{book.price}</span>
                     {book.old_price && <span className="text-xs text-gray-400 line-through font-medium mb-0.5">₹{book.old_price}</span>}
                  </div>
               </CardContent>
            </Link>
          </Card>
        ))}
      </div>
    </PullToRefresh>
  );
}
