import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Clock, Menu, ChevronLeft, ChevronRight, Bookmark, X, AlertTriangle } from "lucide-react";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "../components/ui/modal";

export default function TestAttempt() {
  const { testId } = useParams();
  const navigate = useNavigate();
  
  const [showPalette, setShowPalette] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const totalQuestions = 150;
  
  // Simulated State for questions
  const [status, setStatus] = useState<Record<number, "unvisited" | "answered" | "not-answered" | "marked" | "answered-marked">>({});
  const [timeRemaining, setTimeRemaining] = useState(180 * 60); // 180 minutes in seconds

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Set initial status to 'not-answered' for current question if it's 'unvisited'
  useEffect(() => {
    if (!status[currentQuestion]) {
      setStatus(prev => ({ ...prev, [currentQuestion]: "not-answered" }));
    }
  }, [currentQuestion, status]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (questionStatus?: string) => {
    switch(questionStatus) {
      case "answered": return "bg-green-500 text-white border-green-600";
      case "not-answered": return "bg-red-500 text-white border-red-600";
      case "marked": return "bg-purple-500 text-white border-purple-600";
      case "answered-marked": return "bg-purple-500 text-white border-purple-600 relative overflow-hidden after:content-[''] after:absolute after:bottom-0 after:right-0 after:w-2 after:h-2 after:bg-green-400 after:rounded-tl-sm";
      default: return "bg-gray-100 text-gray-700 border-gray-300"; // unvisited
    }
  };

  const statusCounts = {
     answered: Object.values(status).filter(s => s === "answered" || s === "answered-marked").length,
     notAnswered: Object.values(status).filter(s => s === "not-answered").length,
     marked: Object.values(status).filter(s => s === "marked").length,
     unvisited: totalQuestions - Object.values(status).length,
  };

  const handleAction = (type: "save" | "mark" | "clear") => {
     if (type === "save") {
        setStatus(prev => ({ ...prev, [currentQuestion]: "answered" }));
        if (currentQuestion < totalQuestions) setCurrentQuestion(p => p + 1);
     } else if (type === "mark") {
        // Just simulating mark for review without saving answer for now
        setStatus(prev => ({ ...prev, [currentQuestion]: "marked" }));
        if (currentQuestion < totalQuestions) setCurrentQuestion(p => p + 1);
     } else if (type === "clear") {
        setStatus(prev => ({ ...prev, [currentQuestion]: "not-answered" }));
     }
  };

  const submitTest = () => {
    navigate(`/test-series/${testId}/results`);
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-white overflow-hidden text-sm sm:text-base">
      
      {/* Header */}
      <header className="flex items-center justify-between px-3 h-14 bg-gray-900 text-white shrink-0">
         <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 h-9 w-9 -ml-1 md:hidden" onClick={() => setShowPalette(true)}>
               <Menu className="h-5 w-5" />
            </Button>
            <h1 className="font-bold text-sm tracking-wide line-clamp-1">Mock Test {testId}</h1>
         </div>
         <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 font-mono font-bold text-sm bg-white/10 px-3 py-1 rounded-full">
               <Clock className="h-4 w-4 text-amber-400" />
               {formatTime(timeRemaining)}
            </div>
            <Button size="sm" variant="destructive" onClick={() => setShowSubmitModal(true)} className="h-8 text-xs font-bold px-4 hidden sm:flex">
               Submit Test
            </Button>
         </div>
      </header>

      {/* Sections Bar */}
      <div className="flex overflow-x-auto whitespace-nowrap bg-gray-100 border-b scrollbar-hide px-2">
         {["History & Culture", "Geography", "Polity", "Science", "Reasoning", "Hindi & English"].map((sec, i) => (
            <button key={i} className={cn("px-4 py-2.5 text-xs font-bold transition-colors border-b-2 hover:bg-gray-200", i === 0 ? "border-[var(--color-primary)] text-[var(--color-primary)]" : "border-transparent text-gray-600")}>
               {sec}
            </button>
         ))}
      </div>

      <div className="flex flex-1 overflow-hidden">
         {/* Main Question Area */}
         <main className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 pb-12">
               {/* Question Header */}
               <div className="flex justify-between items-center mb-6 border-b pb-2">
                  <div className="font-bold text-lg text-gray-800 font-heading">Question {currentQuestion}</div>
                  <div className="flex gap-2">
                     <span className="bg-green-100 text-green-700 font-bold text-xs px-2 py-0.5 rounded">Marks: +2.0</span>
                     <span className="bg-red-100 text-red-700 font-bold text-xs px-2 py-0.5 rounded">-0.66</span>
                  </div>
               </div>

               {/* Question Content */}
               <div className="prose prose-sm max-w-none mb-8">
                  <p className="font-medium text-base text-gray-900 leading-relaxed mb-4">
                     Which of the following forts in Rajasthan is also known as "Sonargarh"?<br/><br/>
                     निम्नलिखित में से राजस्थान के किस किले को "सोनारगढ़" के नाम से भी जाना जाता है?
                  </p>
               </div>

               {/* Options */}
               <div className="space-y-3">
                  {["Kumbhalgarh Fort (कुंभलगढ़ किला)", "Mehrangarh Fort (मेहरानगढ़ किला)", "Jaisalmer Fort (जैसलमेर किला)", "Chittorgarh Fort (चित्तौड़गढ़ किला)"].map((opt, i) => (
                     <label key={i} className={cn("flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all hover:bg-gray-50",
                        // Mocking selection for visual only, status handles color logic mostly
                        i === 2 && status[currentQuestion] === "answered" ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5" : "border-gray-200"
                     )}>
                        <div className="mt-0.5 flex items-center justify-center h-5 w-5 rounded-full border-2 border-gray-300 relative shrink-0">
                           {i === 2 && status[currentQuestion] === "answered" && <div className="h-2.5 w-2.5 bg-[var(--color-primary)] rounded-full" />}
                        </div>
                        <span className="text-sm font-medium leading-snug">{opt}</span>
                     </label>
                  ))}
               </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="bg-white border-t p-4 flex flex-col gap-3 shadow-[0_-8px_16px_rgba(0,0,0,0.06)] z-30 shrink-0 w-full">
               {/* Accent Utilities */}
               <div className="flex gap-2 w-full justify-between">
                  <Button variant="ghost" size="sm" className="text-xs font-bold text-gray-500 h-9 px-3 hover:bg-gray-100" onClick={() => handleAction("mark")}>
                     <Bookmark className="h-4 w-4 mr-1.5" /> Mark Review
                  </Button>
                  <Button variant="ghost" size="sm" className="text-xs font-bold text-gray-500 h-9 px-3 hover:bg-gray-100" onClick={() => handleAction("clear")}>
                     Clear Response
                  </Button>
               </div>
               
               {/* Main Required Actions */}
               <div className="flex gap-2.5 w-full">
                  <Button 
                     variant="outline" 
                     className="flex-1 font-bold h-11 text-xs sm:text-sm tracking-wide uppercase border-gray-300" 
                     onClick={() => setCurrentQuestion(p => Math.max(1, p - 1))}
                     disabled={currentQuestion === 1}
                  >
                     <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                  </Button>
                  
                  <Button 
                     className="flex-[1.5] font-bold h-11 text-xs sm:text-sm tracking-wide uppercase text-white bg-green-600 hover:bg-green-700"
                     onClick={() => handleAction("save")}
                  >
                     Save & Next <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>

                  <Button 
                     variant="destructive"
                     className="flex-1 font-bold h-11 text-xs sm:text-sm tracking-wide uppercase"
                     onClick={() => setShowSubmitModal(true)}
                  >
                     Submit
                  </Button>
               </div>
            </div>
         </main>

         {/* Right Sidebar Question Palette (Desktop) or Drawer (Mobile) */}
         <aside className={cn(
            "fixed inset-y-0 right-0 bg-white z-50 w-72 md:w-80 shadow-2xl transition-transform duration-300 border-l border-[var(--color-border)] flex flex-col md:relative md:transform-none md:shadow-none",
            showPalette ? "translate-x-0" : "translate-x-full md:translate-x-0"
         )}>
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
               <h3 className="font-bold text-sm">Question Palette</h3>
               <button onClick={() => setShowPalette(false)} className="md:hidden p-1 bg-gray-200 rounded-full">
                  <X className="h-5 w-5" />
               </button>
            </div>

            {/* Status Legend */}
            <div className="p-4 grid grid-cols-2 gap-y-3 gap-x-2 border-b text-[11px] font-semibold text-gray-600 bg-white shadow-sm pb-5 relative z-10">
               <div className="flex items-center gap-2"><div className="h-6 w-6 rounded-full bg-green-500 text-white flex items-center justify-center font-bold">{statusCounts.answered}</div> Answered</div>
               <div className="flex items-center gap-2"><div className="h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center font-bold">{statusCounts.notAnswered}</div> Not Answered</div>
               <div className="flex items-center gap-2"><div className="h-6 w-6 rounded-full bg-gray-100 border border-gray-300 text-gray-600 flex items-center justify-center font-bold">{statusCounts.unvisited}</div> Not Visited</div>
               <div className="flex items-center gap-2"><div className="h-6 w-6 rounded-full bg-purple-500 text-white flex items-center justify-center font-bold">{statusCounts.marked}</div> Marked for Review</div>
            </div>

            {/* Grid */}
            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-5 gap-2 content-start bg-gray-50">
               {Array.from({length: totalQuestions}).map((_, i) => {
                  const qNum = i + 1;
                  const stat = status[qNum];
                  return (
                     <button 
                        key={qNum}
                        onClick={() => {
                           setCurrentQuestion(qNum);
                           if(window.innerWidth < 768) setShowPalette(false);
                        }}
                        className={cn(
                           "h-10 w-full rounded-full border flex items-center justify-center text-xs font-bold transition-all",
                           getStatusColor(stat),
                           currentQuestion === qNum ? "ring-2 ring-black ring-offset-2 scale-110" : ""
                        )}
                     >
                        {qNum}
                     </button>
                  );
               })}
            </div>
            
            <div className="p-4 border-t bg-white pt-4 pb-safe space-y-3 shadow-[0_-5px_10px_rgba(0,0,0,0.02)]">
               <Button className="w-full h-11 font-bold text-sm" variant="destructive" onClick={() => setShowSubmitModal(true)}>
                  Submit Test Finally
               </Button>
            </div>
         </aside>

         {/* Mobile Palette Backdrop */}
         {showPalette && (
            <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setShowPalette(false)} />
         )}
      </div>

      {/* Submit Confirmation Modal */}
      <Modal open={showSubmitModal} onOpenChange={setShowSubmitModal}>
         <ModalContent className="max-w-md">
            <ModalHeader>
               <ModalTitle className="flex gap-2 items-center text-xl">
                 <AlertTriangle className="h-6 w-6 text-amber-500" /> Confirm Submit
               </ModalTitle>
               <ModalDescription>
                 Are you sure you want to submit the test? You will not be able to change your answers after submission.
               </ModalDescription>
            </ModalHeader>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 my-2">
               <h4 className="font-bold mb-3 text-sm border-b pb-2">Attempt Summary</h4>
               <div className="grid grid-cols-2 gap-4 text-sm font-medium">
                  <div className="text-green-600">Answered: <span className="font-bold text-lg">{statusCounts.answered}</span></div>
                  <div className="text-red-500">Not Answered: <span className="font-bold text-lg">{statusCounts.notAnswered}</span></div>
                  <div className="text-purple-600">Marked: <span className="font-bold text-lg">{statusCounts.marked}</span></div>
                  <div className="text-gray-500">Unvisited: <span className="font-bold text-lg">{statusCounts.unvisited}</span></div>
               </div>
            </div>
            <ModalFooter className="mt-4 gap-2 sm:gap-0">
               <Button variant="outline" onClick={() => setShowSubmitModal(false)}>Cancel</Button>
               <Button onClick={submitTest} variant="destructive">Yes, Submit Test</Button>
            </ModalFooter>
         </ModalContent>
      </Modal>

    </div>
  );
}
