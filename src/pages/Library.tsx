import { useState } from "react";
import { Link } from "react-router-dom";
import { PlayCircle, FileText, Download, Clock, Video, CalendarCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";
import { PullToRefresh } from "../components/PullToRefresh";

const tabs = ["All Batches", "Live Classes", "Recordings", "Notes", "Downloads"];

export default function Library() {
  const [activeTab, setActiveTab] = useState("All Batches");

  const handleRefresh = async () => {
    await new Promise(resolve => setTimeout(resolve, 1500));
  };

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="flex flex-col gap-6 py-2 pb-20">
      {/* Resume Learning Section */}
      <section className="px-4 mt-2">
        <h2 className="text-lg font-heading font-bold text-[var(--color-foreground)] mb-3">Resume Learning</h2>
        <Link to="/courses/1/video/1">
          <Card className="shadow-sm border-[var(--color-border)] bg-indigo-50/50 hover:border-indigo-200 transition-colors">
            <CardContent className="p-4 flex gap-4">
              <div className="h-16 w-16 bg-gray-200 rounded-xl flex items-center justify-center shrink-0 relative overflow-hidden">
                <PlayCircle className="h-8 w-8 text-gray-400 absolute z-10" />
                <div className="absolute inset-0 bg-black/10"></div>
              </div>
              <div className="flex flex-col justify-between flex-1">
                <div>
                  <h3 className="text-sm font-bold line-clamp-1 leading-snug">Rajasthan Art & Culture</h3>
                  <p className="text-[11px] text-[var(--color-muted-foreground)] mt-0.5">Lecture 12: Forts of Rajasthan</p>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-1.5 flex-1 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-[var(--color-primary)] w-[45%] rounded-full opacity-90"></div>
                  </div>
                  <span className="text-[10px] font-bold text-gray-600">45 mins left</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </section>

      {/* Tabs Layout */}
      <section className="sticky top-14 sm:top-16 z-30 bg-[var(--color-background)] pt-1 pb-2 shadow-[0_4px_6px_-6px_rgba(0,0,0,0.1)]">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide px-4">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors border",
                activeTab === tab 
                  ? "bg-[var(--color-foreground)] text-[var(--color-background)] border-[var(--color-foreground)]" 
                  : "bg-[var(--color-card)] text-[var(--color-muted-foreground)] border-[var(--color-border)] hover:bg-gray-50"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>

      {/* Tab Contents */}
      <section className="px-4">
        {activeTab === "All Batches" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2].map((i) => (
              <Card key={i} className="shadow-sm overflow-hidden flex flex-col">
                <div className="h-32 bg-gray-100 flex items-center justify-center relative">
                   <img src={`https://placehold.co/400x200/e2e8f0/64748b?text=Batch+Cover+${i}`} alt="Batch Cover" className="w-full h-full object-cover" />
                   <div className="absolute top-2 right-2 bg-white/90 text-xs font-bold px-2 py-1 rounded backdrop-blur-sm shadow-sm">
                      Valid till Dec 2026
                   </div>
                </div>
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-base line-clamp-1">Rajasthan CET (Graduation Level) Target Batch 2026</CardTitle>
                  <CardDescription className="text-xs">Complete Syllabus + Test Series + PDF Notes</CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-0 flex-1">
                  <div className="flex items-center gap-4 mt-2">
                    <div className="text-center">
                       <p className="text-xs text-gray-500 font-medium">Completion</p>
                       <p className="text-sm font-bold text-green-600">34%</p>
                    </div>
                    <div className="h-8 w-px bg-gray-200"></div>
                    <div className="text-center">
                       <p className="text-xs text-gray-500 font-medium">Classes</p>
                       <p className="text-sm font-bold">120/450</p>
                    </div>
                  </div>
                </CardContent>
                <div className="p-4 pt-0 mt-auto">
                   <Button asChild className="w-full h-10 text-sm">
                      <Link to="/courses/1">View Course Folder</Link>
                   </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {activeTab === "Live Classes" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-blue-50 p-3 rounded-lg border border-blue-100 text-blue-800">
               <div className="flex items-center gap-2">
                 <CalendarCheck className="h-5 w-5" />
                 <span className="text-sm font-semibold">Today's Schedule</span>
               </div>
               <span className="text-sm font-bold">3 Classes</span>
            </div>
            {[1, 2, 3].map((i) => (
               <Link key={i} to={`/courses/1/video/live${i}`} className="block">
                 <Card className="shadow-sm hover:shadow-md transition-shadow border-gray-200">
                   <CardContent className="p-4 flex gap-4">
                     <div className="w-16 flex flex-col items-center justify-center text-center border-r pr-4">
                        <span className="text-xs text-gray-500 font-medium uppercase">Starts at</span>
                        <span className="text-sm font-bold mt-0.5">{i + 1}:00 PM</span>
                     </div>
                     <div className="flex-1">
                        <h3 className="text-sm font-bold">Indian Polity: Fundamental Rights</h3>
                        <p className="text-[11px] text-[var(--color-muted-foreground)] mt-1">Rajasthan CET Target Batch</p>
                        <div className="flex items-center gap-2 mt-2">
                           <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-bold rounded">LIVE SOON</span>
                        </div>
                     </div>
                   </CardContent>
                 </Card>
               </Link>
            ))}
          </div>
        )}

        {activeTab === "Recordings" && (
          <div className="space-y-3">
             <div className="relative mb-4">
                <input type="text" placeholder="Search recordings..." className="w-full h-10 pl-10 pr-4 text-sm bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
                <Video className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
             </div>
             {[1, 2, 3, 4].map((i) => (
                <Link key={i} to={`/courses/1/video/v${i}`} className="flex gap-3 p-3 bg-white rounded-xl border shadow-sm hover:border-gray-300 transition-colors">
                   <div className="h-16 w-24 bg-gray-100 rounded-lg shrink-0 relative flex items-center justify-center">
                     <PlayCircle className="h-6 w-6 text-gray-400" />
                     <div className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1 rounded font-medium">45:20</div>
                   </div>
                   <div className="flex-1 flex flex-col justify-center">
                     <h4 className="text-sm font-bold line-clamp-1">History Lecture {i + 10} Overview</h4>
                     <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                       <Clock className="h-3 w-3" /> Yesterday
                     </p>
                   </div>
                   <Button variant="ghost" size="icon" className="h-8 w-8 self-center shrink-0" onClick={(e) => e.preventDefault()}>
                     <Download className="h-4 w-4" />
                   </Button>
                </Link>
             ))}
          </div>
        )}

        {activeTab === "Notes" && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
             {[1, 2, 3, 4, 5, 6].map((i) => (
                <Link key={i} to={`/courses/1/pdf/pdf${i}`}>
                  <Card className="shadow-sm border border-orange-100 hover:border-orange-300 transition-colors h-full">
                     <CardContent className="p-3 text-center flex flex-col items-center h-full justify-center">
                        <div className="h-10 w-10 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mb-2">
                          <FileText className="h-5 w-5" />
                        </div>
                        <h4 className="text-[11px] font-bold leading-tight">Geography Unit {i} Notes</h4>
                        <p className="text-[9px] text-gray-500 mt-1">2 MB • PDF</p>
                     </CardContent>
                  </Card>
                </Link>
             ))}
          </div>
        )}

        {activeTab === "Downloads" && (
          <div className="space-y-4 text-center py-10">
             <div className="h-16 w-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-3">
                <Download className="h-8 w-8" />
             </div>
             <div>
                <h3 className="font-bold">No Downloads Yet</h3>
                <p className="text-sm text-gray-500 mt-1 max-w-[250px] mx-auto">Videos and PDFs you download will appear here for offline access.</p>
             </div>
             <Button asChild variant="outline" className="mt-2">
                <Link to="/courses">Browse Courses</Link>
             </Button>
          </div>
        )}
      </section>
    </div>
    </PullToRefresh>
  );
}

