import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, XCircle, Filter, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";

// Mock Data
const sections = ["All", "History", "Geography", "Polity", "Reasoning"];
const statusFilters = ["All", "Correct", "Incorrect", "Skipped"];

const mockQuestions = Array.from({ length: 15 }, (_, i) => ({
  id: i + 1,
  section: sections[(i % (sections.length - 1)) + 1],
  status: ["Correct", "Incorrect", "Skipped"][i % 3],
  text: `Question ${i + 1}: Which of the following is correct regarding the history of Rajasthan?`,
  options: [
    "Option A is correct",
    "Option B is correct",
    "Option C is correct",
    "Option D is correct"
  ],
  correctAnswer: 1, // index
  userAnswer: i % 3 === 0 ? 1 : i % 3 === 1 ? 2 : null,
  solution: "Detailed explanation: Option B is the correct answer because according to the historical records of the Mewar dynasty, the events unfolded exactly as described in Option B. Option A, C, and D reference completely different eras."
}));

export default function TestSolutions() {
  const { testId } = useParams();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("All");
  const [activeFilter, setActiveFilter] = useState("All");
  const [expandedQs, setExpandedQs] = useState<Record<number, boolean>>({ 1: true });

  const filteredQs = mockQuestions.filter(q => {
    if (activeSection !== "All" && q.section !== activeSection) return false;
    if (activeFilter !== "All" && q.status !== activeFilter) return false;
    return true;
  });

  const toggleQ = (id: number) => {
    setExpandedQs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-10">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[var(--color-card)] border-b border-[var(--color-border)] shadow-sm px-4 h-14 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
           <h1 className="text-sm font-bold font-heading">Solutions & Analysis</h1>
           <p className="text-[10px] text-gray-500 font-medium leading-none mt-0.5">Mock Test {testId}</p>
        </div>
      </header>

      {/* Filters Base */}
      <div className="sticky top-14 z-30 bg-white border-b shadow-sm">
         {/* Sections */}
         <div className="flex overflow-x-auto scrollbar-hide px-3 py-2 border-b">
            <div className="flex gap-2">
               {sections.map(s => (
                  <button 
                     key={s} onClick={() => setActiveSection(s)}
                     className={cn("px-3 py-1.5 text-xs font-bold rounded-full whitespace-nowrap transition-colors", 
                        activeSection === s ? "bg-[var(--color-primary)] text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                     )}
                  >
                     {s}
                  </button>
               ))}
            </div>
         </div>
         {/* Status */}
         <div className="flex overflow-x-auto scrollbar-hide px-3 py-2">
            <div className="flex gap-2 items-center">
               <Filter className="h-4 w-4 text-gray-400 shrink-0 mr-1" />
               {statusFilters.map(sf => (
                  <button 
                     key={sf} onClick={() => setActiveFilter(sf)}
                     className={cn("px-3 py-1 text-[11px] font-bold rounded-full whitespace-nowrap transition-colors border", 
                        activeFilter === sf ? "border-gray-800 bg-gray-800 text-white" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                     )}
                  >
                     {sf}
                  </button>
               ))}
            </div>
         </div>
      </div>

      {/* Questions List */}
      <main className="flex-1 p-3 sm:p-4 max-w-3xl mx-auto w-full space-y-4">
         {filteredQs.length === 0 ? (
            <div className="text-center py-20 text-gray-500 font-medium">No questions match the selected filters.</div>
         ) : (
            filteredQs.map((q, idx) => (
               <div key={q.id} className="bg-white rounded-xl shadow-sm border border-[var(--color-border)] overflow-hidden">
                  {/* Status Bar */}
                  <div className={cn("px-4 py-2 border-b flex justify-between items-center text-xs font-bold", 
                     q.status === "Correct" ? "bg-green-50 text-green-700 border-green-100" :
                     q.status === "Incorrect" ? "bg-red-50 text-red-700 border-red-100" :
                     "bg-gray-100 text-gray-600 border-gray-200"
                  )}>
                     <div className="flex items-center gap-1.5">
                        {q.status === "Correct" ? <CheckCircle2 className="h-4 w-4" /> :
                         q.status === "Incorrect" ? <XCircle className="h-4 w-4" /> : null}
                        Q {q.id} • {q.section}
                     </div>
                     <button onClick={() => toggleQ(q.id)} className="flex items-center gap-1 hover:underline">
                        {expandedQs[q.id] ? <><ChevronUp className="h-4 w-4"/> Hide</> : <><ChevronDown className="h-4 w-4"/> View Solution</>}
                     </button>
                  </div>

                  {/* Question Area */}
                  <div className="p-4">
                     <p className="font-semibold text-gray-900 leading-relaxed mb-4 text-sm">{q.text}</p>
                     
                     <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                           const isCorrect = oIdx === q.correctAnswer;
                           const isUserSelected = oIdx === q.userAnswer;
                           
                           let optClasses = "border-gray-200 text-gray-700";
                           let icon = null;

                           if (isCorrect) {
                              optClasses = "border-green-500 bg-green-50 text-green-800 font-semibold shadow-sm";
                              icon = <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />;
                           } else if (isUserSelected && !isCorrect) {
                              optClasses = "border-red-400 bg-red-50 text-red-800 font-semibold";
                              icon = <XCircle className="h-5 w-5 text-red-500 shrink-0" />;
                           }

                           return (
                              <div key={oIdx} className={cn("flex items-center justify-between p-3 rounded-lg border", optClasses)}>
                                 <span className="text-sm">{opt}</span>
                                 {icon}
                              </div>
                           );
                        })}
                     </div>
                  </div>

                  {/* Expansion Solution Area */}
                  {expandedQs[q.id] && (
                     <div className="p-4 bg-blue-50/50 border-t border-blue-100">
                        <h4 className="font-bold text-sm text-blue-900 mb-2 flex items-center gap-2">
                           <span className="bg-blue-200 text-blue-800 h-6 px-2 rounded flex items-center justify-center text-[10px] uppercase tracking-wider">Solution</span>
                        </h4>
                        <div className="text-sm text-gray-700 leading-relaxed">
                           {q.solution}
                        </div>
                     </div>
                  )}

               </div>
            ))
         )}
      </main>
    </div>
  );
}
