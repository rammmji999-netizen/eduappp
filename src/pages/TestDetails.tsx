import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Clock, FileText, CheckCircle2, AlertCircle, Share2, Award, Info } from "lucide-react";
import { Button } from "../components/ui/button";

export default function TestDetails() {
  const { testId } = useParams();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-32">
      <main className="flex-1 overflow-auto p-4 pb-12 max-w-2xl mx-auto w-full">
        {/* Header Title */}
        <div className="bg-white rounded-xl shadow-sm border border-[var(--color-border)] p-5 mb-4">
          <div className="inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wider mb-3 bg-blue-50 text-blue-600 border border-blue-100">
            RAJASTHAN CET 2026
          </div>
          <h2 className="text-xl font-bold leading-tight mb-2">Mega Mock Test {testId} - Full Length (Graduation Level)</h2>
          <p className="text-sm text-gray-500 font-medium">Bilingual • Based on latest syllabus</p>
          
          <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-[var(--color-border)]">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs text-gray-500 font-medium">Questions</div>
                <div className="text-sm font-bold">150</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs text-gray-500 font-medium">Duration</div>
                <div className="text-sm font-bold">180 Mins</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                <Award className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs text-gray-500 font-medium">Max Marks</div>
                <div className="text-sm font-bold">300</div>
              </div>
            </div>
          </div>
        </div>

        {/* Syllabus / Sections */}
        <div className="bg-white rounded-xl shadow-sm border border-[var(--color-border)] p-5 mb-4 space-y-4">
          <h3 className="font-bold border-b pb-2">Sections Included</h3>
          <div className="space-y-3">
             {[
               { name: "Rajasthan History & Culture", q: 30 },
               { name: "Geography of Rajasthan & India", q: 30 },
               { name: "Indian Polity & Economy", q: 20 },
               { name: "Science & Technology", q: 20 },
               { name: "Reasoning & Mental Ability", q: 25 },
               { name: "General Hindi & English", q: 25 },
             ].map((sec, i) => (
                <div key={i} className="flex justify-between items-center text-sm">
                   <span className="font-medium text-gray-700">{sec.name}</span>
                   <span className="text-gray-500 font-semibold bg-gray-100 px-2 py-0.5 rounded">{sec.q} Qs</span>
                </div>
             ))}
          </div>
        </div>

        {/* General Instructions */}
        <div className="bg-white rounded-xl shadow-sm border border-[var(--color-border)] p-5 mb-4">
          <h3 className="font-bold border-b pb-2 mb-4 flex items-center gap-2">
            <Info className="h-5 w-5 text-gray-400" /> General Instructions
          </h3>
          <ul className="space-y-3 text-sm text-gray-600">
             <li className="flex gap-2 items-start">
                <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                <span>The test contains 150 questions. Each question carries equal marks.</span>
             </li>
             <li className="flex gap-2 items-start">
                <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                <span>You will be awarded <strong>2 marks</strong> for each correct answer.</span>
             </li>
             <li className="flex gap-2 items-start">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <span>There is a <strong>negative marking of 1/3</strong> for each wrong answer.</span>
             </li>
             <li className="flex gap-2 items-start">
                <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                <span>You can switch between sections at any time during the examination.</span>
             </li>
             <li className="flex gap-2 items-start">
                <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                <span>Do not close the app or browser window while taking the test. Doing so might auto-submit your test.</span>
             </li>
          </ul>
        </div>
        
        {/* Declaration */}
        <div className="flex items-start gap-3 mt-6 p-4">
           <input type="checkbox" id="declare" className="mt-1 h-4 w-4 rounded border-gray-300 text-[var(--color-primary)] focus:ring-[var(--color-primary)]" defaultChecked />
           <label htmlFor="declare" className="text-xs text-gray-500 font-medium">
              I have read and understood all the instructions. I agree that I am not carrying any prohibited material and I will not resort to any unfair means during the exam.
           </label>
        </div>
      </main>

      {/* Sticky Bottom Action */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-[var(--color-border)] shadow-[0_-4px_12px_rgba(0,0,0,0.08)] z-50 flex justify-center">
         <Button className="w-full max-w-2xl h-12 text-sm font-bold tracking-wide uppercase text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90" asChild>
            <Link to={`/test-series/${testId}/attempt`}>
               Start Test
            </Link>
         </Button>
      </div>
    </div>
  );
}
