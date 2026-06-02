import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Receipt, CheckCircle, Download } from "lucide-react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";

export default function Transactions() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-20">
      <header className="sticky top-0 z-40 bg-[var(--color-primary)] text-white shadow-md">
        <div className="flex items-center gap-3 px-4 h-14">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-white/20 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-bold font-heading">Transactions</h1>
        </div>
      </header>

      <main className="flex-1 p-3 sm:p-4 max-w-2xl mx-auto w-full space-y-4 pt-4">
        {[1, 2].map((i) => (
          <Card key={i} className="shadow-sm border-gray-200">
            <CardContent className="p-4">
               <div className="flex justify-between items-start mb-3">
                  <div>
                     <div className="flex items-center gap-1">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        <span className="text-[10px] font-bold text-green-600 uppercase tracking-wider">Successful</span>
                     </div>
                     <h3 className="font-bold text-gray-900 mt-1 line-clamp-1">{i === 1 ? 'Rajasthan CET Complete Batch' : 'Maths Booster Book'}</h3>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                     <span className="font-black text-lg text-gray-900">₹{i === 1 ? '1999' : '350'}</span>
                  </div>
               </div>
               
               <div className="flex flex-col gap-1 text-xs text-gray-500 font-medium bg-gray-50 p-2 rounded border border-gray-100">
                  <div className="flex justify-between">
                     <span>Transaction ID</span>
                     <span className="text-gray-900">#TXN9283{i}22</span>
                  </div>
                  <div className="flex justify-between">
                     <span>Date</span>
                     <span className="text-gray-900">1{i} June 2026</span>
                  </div>
                  <div className="flex justify-between">
                     <span>Payment Method</span>
                     <span className="text-gray-900">UPI</span>
                  </div>
               </div>

               <div className="mt-3 flex justify-end">
                  <Button variant="outline" size="sm" className="h-8 text-xs font-bold text-[var(--color-primary)] border-[var(--color-primary)] hover:bg-blue-50">
                     <Download className="h-3 w-3 mr-2" /> Invoice
                  </Button>
               </div>
            </CardContent>
          </Card>
        ))}
      </main>
    </div>
  );
}
