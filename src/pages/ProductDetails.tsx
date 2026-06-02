import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Share2, Star, Truck, ShieldCheck, FileText, ShoppingCart } from "lucide-react";
import { Button } from "../components/ui/button";

export default function ProductDetails() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState<any>(null);

  useEffect(() => {
     if (productId) {
        fetch(`/api/books/${productId}`)
          .then(res => res.json())
          .then(data => setBook(data))
          .catch(console.error);
     }
  }, [productId]);

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-32">
      <header className="sticky top-0 z-40 bg-[var(--color-card)] border-b border-[var(--color-border)] shadow-sm px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-sm font-bold font-heading truncate">Book Details</h1>
        </div>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <Share2 className="h-5 w-5" />
        </button>
      </header>

      <main className="flex-1 overflow-auto w-full pb-12">
        {/* Product Images */}
        <div className="w-full bg-gray-100 flex items-center justify-center p-8 border-b border-[var(--color-border)] aspect-square md:aspect-video relative">
           <img src={book?.thumbnail_url || `https://placehold.co/400x500/e2e8f0/64748b?text=${encodeURIComponent(book?.title || 'Book')}`} alt="Book Cover" className="max-h-full drop-shadow-xl rounded-r-lg rounded-l-sm" />
           {book?.old_price && (
              <div className="absolute top-4 left-4 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">
                {Math.round(((parseFloat(book.old_price) - parseFloat(book.price)) / parseFloat(book.old_price)) * 100)}% OFF
              </div>
           )}
        </div>

        {/* Product Info */}
        <div className="p-4 bg-white mb-3 shadow-sm border-b border-[var(--color-border)]">
          <div className="flex justify-between items-start gap-4">
             <div>
                <h2 className="text-xl font-bold leading-tight font-heading">{book?.title || 'Loading Book...'}</h2>
                <p className="text-sm text-gray-500 font-medium mt-1">Category: {book?.category || 'Books'}</p>
             </div>
          </div>
          
          <div className="flex items-center gap-2 mt-3">
             <div className="flex items-center gap-1 bg-amber-50 text-amber-600 px-2 py-0.5 rounded text-xs font-bold border border-amber-100">
                <Star className="h-3 w-3 fill-amber-500" /> {book?.rating || '4.5'}
             </div>
             <span className="text-xs text-gray-400 font-medium">(1,245 reviews)</span>
          </div>

          <div className="mt-4 flex items-end gap-2">
             <span className="text-2xl font-black">₹{book?.price || '0'}</span>
             {book?.old_price && <span className="text-sm text-gray-400 line-through font-medium mb-1">₹{book.old_price}</span>}
          </div>
          <p className="text-[11px] text-green-600 font-bold mt-1">Inclusive of all taxes</p>
        </div>

        {/* Delivery Info */}
        <div className="p-4 bg-white mb-3 shadow-sm border-y border-[var(--color-border)]">
           <h3 className="font-bold mb-3">Delivery</h3>
           <div className="flex gap-4 items-start">
              <div className="mt-1 h-8 w-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                 <Truck className="h-4 w-4" />
              </div>
              <div>
                 <p className="text-sm font-bold">Standard Delivery by 25 June</p>
                 <p className="text-xs text-gray-500 mt-1">Delivery charges ₹50. Free delivery on orders above ₹500.</p>
              </div>
           </div>
        </div>

        {/* Description */}
        <div className="p-4 bg-white mb-3 shadow-sm border-y border-[var(--color-border)]">
           <h3 className="font-bold mb-3">Description</h3>
           <p className="text-sm text-gray-700 leading-relaxed font-medium">
              {book?.description || 'No description available for this study material.'}
           </p>
           
           <div className="mt-4 grid grid-cols-2 gap-3 pb-2">
              <div className="flex gap-2 items-center">
                 <FileText className="h-4 w-4 text-gray-400" />
                 <div>
                    <div className="text-[10px] text-gray-400 font-medium">Pages</div>
                    <div className="text-xs font-bold">450</div>
                 </div>
              </div>
              <div className="flex gap-2 items-center">
                 <ShieldCheck className="h-4 w-4 text-gray-400" />
                 <div>
                    <div className="text-[10px] text-gray-400 font-medium">Publisher</div>
                    <div className="text-xs font-bold">Utkarsh Classes</div>
                 </div>
              </div>
           </div>
        </div>

        {/* Reviews preview could go here */}

      </main>

      {/* Sticky Bottom Buy Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-[var(--color-border)] shadow-[0_-4px_12px_rgba(0,0,0,0.08)] z-50">
         <div className="max-w-2xl mx-auto w-full flex gap-3">
            <Button variant="outline" className="flex-1 h-12 font-bold text-sm tracking-wide uppercase text-[var(--color-primary)] border-[var(--color-primary)] hover:bg-blue-50" asChild>
               <Link to="/cart"><ShoppingCart className="h-5 w-5 mr-1.5 shrink-0" /> Cart</Link>
            </Button>
            <Button className="flex-1 h-12 font-bold text-sm tracking-wide uppercase text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90" asChild>
               <Link to="/checkout">Buy Now</Link>
            </Button>
         </div>
      </div>
    </div>
  );
}
