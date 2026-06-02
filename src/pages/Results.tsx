import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Share2, Award, Target, Clock, BarChart2, CheckCircle2, XCircle, MinusCircle, FileText } from "lucide-react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";

export default function Results() {
  const { testId } = useParams();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-10">
      {/* Main Score Card area */}
      <div className="bg-[var(--color-primary)] text-white px-4 pb-12 pt-6 rounded-b-[40px] text-center shadow-md relative z-10">
         <p className="text-xs font-semibold uppercase tracking-wider text-white/80 mb-1">Mega Mock Test {testId}</p>
         <h2 className="text-4xl font-black font-heading tracking-tight mb-2">184.5 <span className="text-xl font-medium text-white/70">/ 300</span></h2>
         
         <div className="flex justify-center items-center gap-2 mb-6">
            <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold inline-flex items-center">
              <Award className="h-4 w-4 mr-1 text-yellow-300 fill-yellow-300" /> Rank: 142 / 12,000
            </div>
            <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold inline-flex items-center">
              <Target className="h-4 w-4 mr-1 text-green-300" /> 82% Percentile
            </div>
         </div>
      </div>

      <main className="flex-1 px-4 max-w-2xl mx-auto w-full -mt-8 relative z-20 space-y-4">
        {/* Key Stats */}
        <div className="grid grid-cols-3 gap-3">
           <Card className="shadow-sm border-0 border-b-4 border-green-500 rounded-xl">
             <CardContent className="p-4 text-center">
                <CheckCircle2 className="h-6 w-6 text-green-500 mx-auto mb-1" />
                <div className="text-2xl font-bold">102</div>
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1">Correct</div>
             </CardContent>
           </Card>
           <Card className="shadow-sm border-0 border-b-4 border-red-500 rounded-xl">
             <CardContent className="p-4 text-center">
                <XCircle className="h-6 w-6 text-red-500 mx-auto mb-1" />
                <div className="text-2xl font-bold">29</div>
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1">Incorrect</div>
             </CardContent>
           </Card>
           <Card className="shadow-sm border-0 border-b-4 border-gray-400 rounded-xl">
             <CardContent className="p-4 text-center">
                <MinusCircle className="h-6 w-6 text-gray-400 mx-auto mb-1" />
                <div className="text-2xl font-bold">19</div>
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1">Skipped</div>
             </CardContent>
           </Card>
        </div>

        {/* Detailed Analysis */}
        <Card className="shadow-sm border border-[var(--color-border)] rounded-xl mt-4">
           <div className="p-4 border-b bg-gray-50/50 rounded-t-xl flex justify-between items-center">
              <h3 className="font-bold flex items-center gap-2">
                 <BarChart2 className="h-5 w-5 text-indigo-500" /> Sectional Analysis
              </h3>
           </div>
           <CardContent className="p-0">
             <div className="divide-y">
               {[
                  { name: "History & Culture", score: "42.0", max: 60, acc: "75%", accColor: "text-green-600" },
                  { name: "Geography", score: "38.5", max: 60, acc: "68%", accColor: "text-green-600" },
                  { name: "Polity & Economy", score: "18.0", max: 40, acc: "50%", accColor: "text-amber-500" },
                  { name: "Science", score: "12.0", max: 40, acc: "40%", accColor: "text-red-500" },
                  { name: "Reasoning", score: "48.0", max: 50, acc: "98%", accColor: "text-green-600" },
               ].map((sec, i) => (
                 <div key={i} className="p-4 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-gray-900">{sec.name}</div>
                      <div className="text-[11px] text-gray-500 font-medium mt-1">Accuracy: <span className={sec.accColor}>{sec.acc}</span></div>
                    </div>
                    <div className="text-right">
                       <div className="text-base font-bold">{sec.score}</div>
                       <div className="text-[10px] text-gray-400 font-medium mt-0.5">/ {sec.max}</div>
                    </div>
                 </div>
               ))}
             </div>
           </CardContent>
        </Card>

        {/* Time Tracking */}
        <Card className="shadow-sm border border-[var(--color-border)] rounded-xl">
           <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                 <Clock className="h-6 w-6" />
              </div>
              <div className="flex-1">
                 <h4 className="text-sm font-bold">152 mins 40 secs</h4>
                 <p className="text-xs text-gray-500 font-medium mt-0.5">Total Time Taken</p>
              </div>
              <div className="text-right border-l pl-4">
                 <h4 className="text-sm font-bold text-green-600">54s</h4>
                 <p className="text-[10px] text-gray-500 font-medium">Avg. Time/Q</p>
              </div>
           </CardContent>
        </Card>

        <div className="flex gap-3 pt-4">
           <Button asChild variant="outline" className="flex-1 h-12 font-bold bg-white text-[var(--color-primary)] border-[var(--color-primary)] hover:bg-blue-50">
             <Link to={`/test-series/${testId}/attempt`}>
               Re-attempt
             </Link>
           </Button>
           <Button asChild className="flex-1 h-12 font-bold flex gap-2">
             <Link to={`/test-series/${testId}/solutions`}>
               <FileText className="h-4 w-4" /> Solutions
             </Link>
           </Button>
        </div>

      </main>
    </div>
  );
}
