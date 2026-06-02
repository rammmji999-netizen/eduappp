import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, MapPin, CreditCard, Wallet, Receipt, ChevronRight } from "lucide-react";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";
import { useAuth } from "../lib/AuthContext";

const coursesPreset = [
  { id: "1", title: "RAS Foundation Batch 2026", price: 4999, originalPrice: 7999, originalAmount: "₹7,999", payableText: "₹4,999" },
  { id: "2", title: "Rajasthan CET Complete Course", price: 1999, originalPrice: 2999, originalAmount: "₹2,999", payableText: "₹1,999" },
  { id: "3", title: "RPSC 1st Grade Teacher", price: 3499, originalPrice: 5000, originalAmount: "₹5,000", payableText: "₹3,499" },
];

export default function Checkout() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setUser } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [transactionRef, setTransactionRef] = useState("");
  const [receiptImg, setReceiptImg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showProofForm, setShowProofForm] = useState(false);
  const [referralCode, setReferralCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [isApplyingReferral, setIsApplyingReferral] = useState(false);

  const courseId = searchParams.get("courseId");
  const targetCourse = coursesPreset.find(c => c.id === courseId);

  // If we are checking out a course, display course details, otherwise fallback to mock physical book items/cart
  const basePrice = targetCourse ? targetCourse.price : 630;
  const orderPrice = Math.max(0, basePrice - appliedDiscount);

  const orderTitle = targetCourse ? targetCourse.title : " Rajasthan CET Hand Written Notes (3 Books)";
  const originalAmount = targetCourse ? targetCourse.originalAmount : "₹900";
  const labelText = targetCourse ? "1 Course Enrollment" : "2 Items (Books + Notes)";

  const handleApplyReferral = async () => {
    if (!referralCode.trim()) return;
    setIsApplyingReferral(true);
    try {
      const res = await fetch("/api/referral/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: referralCode })
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedDiscount(Math.floor(basePrice * 0.1)); // 10% discount
        alert("Referral code applied! You saved 10%.");
      } else {
        alert(data.error || "Invalid referral code.");
        setAppliedDiscount(0);
      }
    } catch (e) {
      alert("Error validating code.");
    } finally {
      setIsApplyingReferral(false);
    }
  };

  const handlePayNow = async () => {
    if (loading) return;
    
    if (!showProofForm) {
      setShowProofForm(true);
      return;
    }

    if (!transactionRef) {
      alert("Please provide the Transaction Reference ID from your payment app.");
      return;
    }

    setLoading(true);

    try {
      if (courseId) {
        console.log("CLIENT - Placing order with manual payment proof for courseId:", courseId);
        const res = await fetch("/api/courses/buy", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            courseId, 
            amount: orderPrice,
            transactionRef,
            receiptImg: receiptImg || "https://placehold.co/400x600/f8fafc/64748b?text=Receipt+Screenshot+Placeholder"
          })
        });
        
        if (res.ok) {
          console.log("CLIENT - Order placed successfully. Pending admin verification.");
          navigate('/order-success');
        } else {
          const errData = await res.json();
          alert(errData.error || "Failed to place order. Plase try again.");
        }
      } else {
        // Handle physical book orders or other cart items
        navigate('/order-success');
      }
    } catch (err) {
      console.error(err);
      alert("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-24">
      <header className="sticky top-0 z-40 bg-[var(--color-card)] border-b border-[var(--color-border)] shadow-sm px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-sm font-bold font-heading text-gray-900">Checkout</h1>
        </div>
      </header>

      <main className="flex-1 overflow-auto w-full p-4 max-w-2xl mx-auto space-y-4">
         
          {/* Order Items Description */}
          <div className="bg-white border border-[var(--color-border)] rounded-xl shadow-sm p-4">
             <h2 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-3">Item Details</h2>
             <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded bg-indigo-50 text-[var(--color-primary)] flex items-center justify-center shrink-0 border border-indigo-100">
                   <Receipt className="h-6 w-6" />
                </div>
                <div className="flex-1">
                   <h3 className="font-bold text-sm text-gray-900 leading-tight">{orderTitle}</h3>
                   <p className="text-xs text-gray-500 font-medium mt-1">{labelText}</p>
                   <div className="flex gap-2 items-center mt-2">
                      <span className="text-sm font-bold text-gray-955">₹{orderPrice}</span>
                      <span className="text-xs text-gray-400 line-through font-semibold">{originalAmount}</span>
                      {appliedDiscount > 0 && (
                         <span className="text-[10px] bg-green-50 text-green-600 font-bold px-1.5 py-0.5 rounded border border-green-150">10% DISCOUNT APPLIED</span>
                      )}
                   </div>
                </div>
             </div>

             <div className="mt-4 pt-4 border-t border-dashed border-gray-100 flex gap-2">
                <div className="relative flex-1">
                   <input 
                     type="text" 
                     placeholder="Enter Referral Code" 
                     value={referralCode}
                     onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                     className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-2 py-2 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-amber-500 uppercase"
                   />
                </div>
                <Button 
                  size="sm" 
                  variant="outline" 
                  disabled={isApplyingReferral || appliedDiscount > 0}
                  onClick={handleApplyReferral}
                  className="text-xs h-9 font-black"
                >
                  {isApplyingReferral ? "..." : appliedDiscount > 0 ? "Applied" : "Apply code"}
                </Button>
             </div>
          </div>

         {/* Delivery Details - Only show address if physical item, default fine for general mock */}
         <div className="bg-white border border-[var(--color-border)] rounded-xl shadow-sm overflow-hidden">
            <div className="p-3 bg-gray-50 border-b flex justify-between items-center">
               <h2 className="font-bold text-sm flex items-center gap-2"><MapPin className="h-4 w-4 text-blue-500" /> Billing Details</h2>
               <button className="text-[11px] font-bold text-[var(--color-primary)] bg-blue-50 px-2 py-1 rounded">Update</button>
            </div>
            <div className="p-4">
               <h3 className="font-bold text-sm">Dinesh Lothiya <span className="bg-gray-200 text-gray-600 text-[10px] px-1.5 py-0.5 rounded ml-2">DIGITAL PORTAL</span></h3>
               <p className="text-sm text-gray-650 mt-1 font-medium">145, Scheme No 78, Vijay Nagar, Indore, Madhya Pradesh - 452010</p>
               <p className="text-sm font-semibold mt-2">9876543210</p>
            </div>
         </div>

         {/* Payment Methods */}
         {!showProofForm ? (
         <div className="bg-white border border-[var(--color-border)] rounded-xl shadow-sm overflow-hidden">
            <div className="p-3 bg-gray-50 border-b">
               <h2 className="font-bold text-sm flex items-center gap-2">Choose Payment Option</h2>
            </div>
            <div className="divide-y text-gray-900">
               {/* UPI */}
               <label className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                  <input type="radio" value="upi" name="payment" className="h-4 w-4 text-[var(--color-primary)] focus:ring-[var(--color-primary)]" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} />
                  <div className="flex-1">
                     <p className="font-bold text-sm text-gray-900">UPI Instant Transaction</p>
                     <p className="text-xs text-gray-500 font-medium">Google Pay, PhonePe, Paytm</p>
                  </div>
                  <div className="flex gap-1">
                     <div className="h-6 w-8 bg-white rounded flex items-center justify-center overflow-hidden border">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg" alt="UPI" className="h-4" />
                     </div>
                  </div>
               </label>
               
               {/* Cards */}
               <label className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                  <input type="radio" value="cards" name="payment" className="h-4 w-4 text-[var(--color-primary)] focus:ring-[var(--color-primary)]" checked={paymentMethod === 'cards'} onChange={() => setPaymentMethod('cards')} />
                  <div className="flex-1">
                     <p className="font-bold text-sm text-gray-900">Credit / Debit Card</p>
                     <p className="text-xs text-gray-500 font-medium">Visa, Mastercard, RuPay</p>
                  </div>
                  <CreditCard className="h-6 w-6 text-gray-400" />
               </label>

               {/* Wallets */}
               <label className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                  <input type="radio" value="wallet" name="payment" className="h-4 w-4 text-[var(--color-primary)] focus:ring-[var(--color-primary)]" checked={paymentMethod === 'wallet'} onChange={() => setPaymentMethod('wallet')} />
                  <div className="flex-1">
                     <p className="font-bold text-sm text-gray-900">Wallets</p>
                     <p className="text-xs text-gray-500 font-medium">Amazon Pay, Mobikwik</p>
                  </div>
                  <Wallet className="h-6 w-6 text-gray-400" />
               </label>
            </div>
         </div>
         ) : (
           <div className="space-y-4">
             <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
                <Receipt className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 font-medium leading-relaxed">
                   <strong>Manual Verification Required:</strong> Please complete your payment using {paymentMethod.toUpperCase()} and then provide the transaction reference below for our administrative team to verify and activate your course.
                </div>
             </div>

             <div className="bg-white border border-[var(--color-border)] rounded-xl shadow-sm p-5 space-y-4">
                <h2 className="font-black text-xs uppercase text-gray-400 tracking-wider">Payment Proof Details</h2>
                
                <div className="space-y-1.5">
                   <label className="text-[11px] font-bold text-gray-600 uppercase">Transaction ID / Reference No.</label>
                   <input 
                      type="text" 
                      placeholder="e.g. 4125 1254 9012"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-amber-500 focus:outline-none transition-all"
                   />
                </div>

                <div className="space-y-1.5">
                   <label className="text-[11px] font-bold text-gray-600 uppercase">Upload Screenshot (Optional)</label>
                   <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:bg-gray-50 cursor-pointer transition-colors">
                      <div className="flex flex-col items-center gap-2">
                         <Receipt className="h-8 w-8 text-gray-300" />
                         <span className="text-xs text-gray-400 font-semibold">Tap to select receipt image</span>
                      </div>
                   </div>
                </div>

                <div className="pt-2">
                   <button 
                     onClick={() => setShowProofForm(false)}
                     className="text-[11px] font-black text-gray-400 uppercase tracking-widest hover:text-gray-600"
                   >
                     ← Change Payment Method
                   </button>
                </div>
             </div>
           </div>
         )}

      </main>

      {/* Pay Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-3 bg-white border-t border-[var(--color-border)] shadow-[0_-4px_10px_rgba(0,0,0,0.05)] z-40 flex justify-center">
         <div className="flex w-full max-w-2xl gap-3">
              <div className="flex flex-col justify-center px-2">
                 <span className="text-[11px] text-gray-500 font-medium uppercase tracking-wider">Total Payable</span>
                 <span className="text-xl font-black text-gray-900">₹{orderPrice}</span>
              </div>
              <Button disabled={loading} className="flex-1 h-12 text-base font-bold flex justify-between px-6" onClick={handlePayNow}>
                 <span>{loading ? "Processing..." : (showProofForm ? "Confirm Payment Proof" : "Continue to Pay")}</span>
                 <ChevronRight className="h-5 w-5" />
              </Button>
         </div>
      </div>
    </div>
  );
}
