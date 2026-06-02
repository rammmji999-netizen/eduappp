import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, FileText, ChevronRight } from "lucide-react";
import { Card, CardContent } from "../components/ui/card";
import { cn } from "../lib/utils";

const TABS = ["Daily Current Affairs", "Monthly Magazine"];

const dailyPDFs = Array.from({ length: 15 }, (_, i) => ({
  id: `d${i}`,
  title: `Daily Current Affairs - ${20 - i} June 2026`,
  date: `${20 - i} Jun 2026`,
  size: "2.4 MB"
}));

const monthlyPDFs = [
  { id: "m1", title: "May 2026 Compilation", date: "May 2026", size: "15 MB" },
  { id: "m2", title: "April 2026 Compilation", date: "Apr 2026", size: "14.2 MB" },
  { id: "m3", title: "March 2026 Compilation", date: "Mar 2026", size: "16 MB" },
  { id: "m4", title: "February 2026 Compilation", date: "Feb 2026", size: "13.5 MB" },
];

export default function CurrentAffairs() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(TABS[0]);

  const pdfs = activeTab === "Daily Current Affairs" ? dailyPDFs : monthlyPDFs;

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-10">
      <header className="sticky top-0 z-40 bg-[var(--color-primary)] text-white shadow-md">
        <div className="flex items-center gap-3 px-4 h-14">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-white/20 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-bold font-heading">Current Affairs</h1>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-white border-b border-gray-200 px-4 py-6 shadow-sm">
         <h2 className="text-xl font-bold font-heading text-gray-900 mb-2">Stay Updated</h2>
         <p className="text-sm text-gray-500 font-medium">Read daily news and monthly magazines tailored for Rajasthan competitive exams.</p>
      </div>

      {/* Tabs */}
      <div className="sticky top-14 z-30 bg-white border-b border-[var(--color-border)] shadow-[0_4px_6px_-6px_rgba(0,0,0,0.1)]">
        <div className="flex px-4 pt-2 gap-4">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "pb-3 text-sm font-bold whitespace-nowrap transition-all border-b-2",
                activeTab === tab 
                  ? "border-[var(--color-primary)] text-[var(--color-primary)]" 
                  : "border-transparent text-gray-500 hover:text-gray-900"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 p-3 sm:p-4 max-w-2xl mx-auto w-full space-y-3 pt-4">
        {pdfs.map((pdf) => (
          <Link key={pdf.id} to={`/courses/ca/pdf/${pdf.id}`} className="block group">
            <Card className="shadow-sm border-gray-200 group-hover:border-[var(--color-primary)] group-hover:shadow transition-all">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                 <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                       {activeTab === "Daily Current Affairs" ? <Calendar className="h-6 w-6" /> : <FileText className="h-6 w-6" />}
                    </div>
                    <div>
                       <h3 className="font-bold text-gray-900 leading-tight">{pdf.title}</h3>
                       <div className="flex gap-2 text-xs font-medium text-gray-500 mt-1">
                          <span>{pdf.date}</span>
                          <span>•</span>
                          <span>PDF ({pdf.size})</span>
                       </div>
                    </div>
                 </div>
                 <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-[var(--color-primary)] transition-colors shrink-0" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </main>
    </div>
  );
}
