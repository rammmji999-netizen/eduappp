import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Trash2, Plus, Minus, Lock, ShoppingBag } from "lucide-react";
import { Button } from "../components/ui/button";

export default function Cart() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-32">
      <main className="flex-1 overflow-auto w-full p-4 pb-12 max-w-2xl mx-auto space-y-4">
         
         {/* Cart Items */}
         <div className="bg-white border border-[var(--color-border)] rounded-xl shadow-sm overflow-hidden divide-y divide-[var(--color-border)]">
            <div className="p-4 flex gap-4">
               <div className="w-20 bg-gray-100 rounded flex items-center justify-center shrink-0">
                  <img src="https://placehold.co/100x130/e2e8f0/64748b?text=Book+1" alt="Book 1" className="h-auto w-full mix-blend-multiply" />
               </div>
               <div className="flex-1 flex flex-col justify-between">
                  <div>
                     <h3 className="font-bold text-sm leading-tight line-clamp-2">Rajasthan Art & Culture 5th Edition</h3>
                     <p className="text-[11px] text-gray-500 font-medium mt-1">Publisher: Utkarsh Classes</p>
                  </div>
                  <div className="mt-2 flex items-end justify-between">
                     <div className="flex gap-2 items-baseline">
                        <span className="font-bold text-lg">₹350</span>
                        <span className="text-xs text-gray-400 line-through">₹450</span>
                     </div>
                  </div>
               </div>
            </div>
            {/* Quantity actions */}
            <div className="bg-gray-50/50 p-2.5 flex justify-between items-center">
               <button className="text-xs font-bold text-red-500 flex items-center gap-1 hover:bg-red-50 px-2 py-1 rounded">
                  <Trash2 className="h-4 w-4" /> Remove
               </button>
               <div className="flex items-center gap-3 bg-white border border-[var(--color-border)] rounded-md">
                  <button className="p-1 text-gray-500 hover:text-black"><Minus className="h-4 w-4" /></button>
                  <span className="font-bold text-sm min-w-[20px] text-center">1</span>
                  <button className="p-1 text-gray-500 hover:text-black"><Plus className="h-4 w-4" /></button>
               </div>
            </div>
         </div>

         {/* Second Item */}
         <div className="bg-white border border-[var(--color-border)] rounded-xl shadow-sm overflow-hidden divide-y divide-[var(--color-border)]">
            <div className="p-4 flex gap-4">
               <div className="w-20 bg-gray-100 rounded flex items-center justify-center shrink-0">
                  <img src="https://placehold.co/100x130/e2e8f0/64748b?text=Book+2" alt="Book 2" className="h-auto w-full mix-blend-multiply" />
               </div>
               <div className="flex-1 flex flex-col justify-between">
                  <div>
                     <h3 className="font-bold text-sm leading-tight line-clamp-2">General Science Objective 10,000+</h3>
                     <p className="text-[11px] text-gray-500 font-medium mt-1">Author: M.K. Sir</p>
                  </div>
                  <div className="mt-2 flex items-end justify-between">
                     <div className="flex gap-2 items-baseline">
                        <span className="font-bold text-lg">₹280</span>
                        <span className="text-xs text-gray-400 line-through">₹350</span>
                     </div>
                  </div>
               </div>
            </div>
            {/* Quantity actions */}
            <div className="bg-gray-50/50 p-2.5 flex justify-between items-center">
               <button className="text-xs font-bold text-red-500 flex items-center gap-1 hover:bg-red-50 px-2 py-1 rounded">
                  <Trash2 className="h-4 w-4" /> Remove
               </button>
               <div className="flex items-center gap-3 bg-white border border-[var(--color-border)] rounded-md">
                  <button className="p-1 text-gray-500 hover:text-black"><Minus className="h-4 w-4" /></button>
                  <span className="font-bold text-sm min-w-[20px] text-center">1</span>
                  <button className="p-1 text-gray-500 hover:text-black"><Plus className="h-4 w-4" /></button>
               </div>
            </div>
         </div>

         {/* Bill Details */}
         <div className="bg-white border border-[var(--color-border)] rounded-xl shadow-sm p-4 mt-6">
            <h3 className="font-bold text-sm mb-4">Price Details</h3>
            <div className="space-y-3 text-sm font-medium">
               <div className="flex justify-between text-gray-600">
                  <span>Price (2 items)</span>
                  <span>₹800</span>
               </div>
               <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹170</span>
               </div>
               <div className="flex justify-between text-gray-600">
                  <span>Delivery Charges</span>
                  <span className="text-green-600">Free</span>
               </div>
               <div className="border-t border-dashed my-2"></div>
               <div className="flex justify-between font-bold text-base">
                  <span>Total Amount</span>
                  <span>₹630</span>
               </div>
            </div>
            <p className="text-xs font-bold text-green-600 mt-4 bg-green-50 p-2 rounded text-center border border-green-100">
               You will save ₹170 on this order
            </p>
         </div>

         <div className="flex items-center justify-center gap-2 text-xs text-gray-400 font-medium py-4">
            <Lock className="h-4 w-4" /> Safe and secure payments
         </div>

      </main>

      {/* Fixed Sticky Bottom Actions Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-[var(--color-border)] shadow-[0_-4px_12px_rgba(0,0,0,0.08)] z-50">
         <div className="max-w-2xl mx-auto w-full flex items-center gap-3">
            <Button variant="outline" className="flex-1 h-12 font-bold text-sm tracking-wide uppercase border-gray-300" asChild>
               <Link to="/store">Continue Shopping</Link>
            </Button>
            <Button className="flex-1 h-12 font-bold text-sm tracking-wide uppercase text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90" asChild>
               <Link to="/checkout"><ShoppingBag className="h-4 w-4 mr-2 shrink-0" /> Checkout</Link>
            </Button>
         </div>
      </div>
    </div>
  );
}
