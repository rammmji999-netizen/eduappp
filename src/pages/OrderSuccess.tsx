import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, ChevronRight, Package, Home } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";

export default function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const isPending = true; // By default show the enrollment pending message since we are focusing on courses

  return (
    <div className="flex flex-col min-h-[100dvh] bg-green-50/50 pb-20 justify-center">
      <main className="flex-1 p-4 max-w-sm mx-auto w-full flex flex-col items-center justify-center space-y-6 pt-10">
        
        {/* Success Icon & Message */}
        <div className="flex flex-col items-center text-center">
           <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center mb-4 relative">
              <div className="absolute inset-0 bg-green-200 rounded-full animate-ping opacity-20"></div>
              <CheckCircle2 className="h-10 w-10 text-green-600 relative z-10" />
           </div>
           
           <h1 className="text-2xl font-black font-heading text-gray-900 leading-tight">Order Recorded<br/>Successfully!</h1>
           <p className="text-sm text-gray-500 font-medium mt-2 max-w-[250px]">
              {isPending 
                ? "Your enrollment is currently pending administrative verification. Access will be granted shortly." 
                : "Thank you for shopping with us. Your books will be delivered soon."}
           </p>
        </div>

        {/* Order Details Mini Card */}
        <Card className="w-full shadow-sm border-green-100 bg-white">
           <CardContent className="p-4 space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                 <span className="text-xs text-gray-500 font-medium">Status</span>
                 <span className="font-bold text-sm text-[var(--color-primary)]">Pending Approval</span>
              </div>
              <div className="flex items-center gap-3 pt-1">
                 <div className="h-8 w-8 bg-amber-50 text-amber-600 flex items-center justify-center rounded shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                 </div>
                 <div className="flex-1">
                    <p className="text-xs font-bold">What happens next?</p>
                    <p className="text-[10px] text-gray-500 leading-tight">Admin will verify your payment reference and activate your batch within 2-4 working hours.</p>
                 </div>
              </div>
           </CardContent>
        </Card>

        {/* Actions */}
        <div className="w-full space-y-3 pt-4">
           <Button className="w-full h-12 font-bold flex justify-between px-6" asChild>
              <Link to="/store">
                 <span>Continue Shopping</span>
                 <ChevronRight className="h-5 w-5" />
              </Link>
           </Button>
           <Button variant="outline" className="w-full h-12 font-bold bg-white" asChild>
              <Link to="/">
                 <Home className="h-4 w-4 mr-2" /> Back to Home
              </Link>
           </Button>
        </div>
      </main>
    </div>
  );
}
