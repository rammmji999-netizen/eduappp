import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  PlayCircle, ChevronRight, Target, 
  BarChart, Download, Users, Bell, FileText, Calendar, User,
  BookOpen, ShoppingBag
} from "lucide-react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { PullToRefresh } from "../components/PullToRefresh";

const SectionHeader = ({ title, showAll = true, linkTo = "#" }: { title: string, showAll?: boolean, linkTo?: string }) => (
  <div className="flex items-center justify-between mb-3 px-4">
    <h2 className="text-lg font-heading font-bold text-[var(--color-foreground)]">{title}</h2>
    {showAll && (
      <Link to={linkTo} className="text-sm font-semibold text-gray-500 flex items-center hover:text-gray-900 transition-colors">
        View All <ChevronRight className="h-4 w-4 ml-0.5" />
      </Link>
    )}
  </div>
);

const quickActions = [
  { label: "Live Classes", icon: PlayCircle, link: "/courses", color: "text-red-600", bgColor: "bg-red-50" },
  { label: "Test Series", icon: FileText, link: "/test-series", color: "text-orange-600", bgColor: "bg-orange-50" },
  { label: "Current Affairs", icon: Calendar, link: "/current-affairs", color: "text-blue-600", bgColor: "bg-blue-50" },
  { label: "Library", icon: BookOpen, link: "/library", color: "text-purple-600", bgColor: "bg-purple-50" },
  { label: "Book Store", icon: ShoppingBag, link: "/store", color: "text-amber-600", bgColor: "bg-amber-50" },
  { label: "Community", icon: Users, link: "/community", color: "text-emerald-700", bgColor: "bg-emerald-50" },
  { label: "Notifications", icon: Bell, link: "/notifications", color: "text-pink-600", bgColor: "bg-pink-50" },
  { label: "Profile", icon: User, link: "/profile", color: "text-indigo-600", bgColor: "bg-indigo-50" },
];

export default function Home() {
  const [data, setData] = useState<any>({ courses: [], notifications: [], posts: [] });

  const fetchData = async () => {
    try {
      const [coursesRes, notifRes, postsRes] = await Promise.all([
        fetch("/api/courses").then(r => r.json()),
        fetch("/api/notifications").then(r => r.json()),
        fetch("/api/community/posts").then(r => r.json())
      ]);
      setData({ 
        courses: Array.isArray(coursesRes) ? coursesRes : [], 
        notifications: Array.isArray(notifRes) ? notifRes : [], 
        posts: Array.isArray(postsRes) ? postsRes : [] 
      });
    } catch (e) {
      console.error("Failed to fetch home data", e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <PullToRefresh onRefresh={fetchData}>
      <div className="flex flex-col gap-6 py-2 pb-20 overflow-x-hidden">
      {/* Header Greeting */}
      <div className="px-4 mt-2">
        <h1 className="text-2xl font-bold font-heading">Welcome Back 👋</h1>
      </div>

       {/* Quick Actions Grid */}
       <section className="px-4">
         <div className="bg-white p-4 rounded-2xl border border-gray-150/80 shadow-sm">
           <div className="grid grid-cols-4 gap-y-5 gap-x-2">
             {quickActions.map((action, idx) => {
               const Icon = action.icon;
               return (
                 <Link 
                   key={idx} 
                   to={action.link} 
                   className="flex flex-col items-center text-center group outline-none"
                 >
                   <div className={`h-11 w-11 rounded-xl ${action.bgColor} ${action.color} flex items-center justify-center shadow-xs group-hover:scale-105 transition-all duration-200`}>
                     <Icon className="h-5.5 w-5.5 stroke-[2.2]" />
                   </div>
                   <span className="text-[11px] font-bold text-gray-700 mt-2 tracking-tight group-hover:text-gray-900 leading-none transition-colors truncate max-w-[70px]">
                     {action.label}
                   </span>
                 </Link>
               );
             })}
           </div>
         </div>
       </section>


      {/* 1. Continue Learning */}
      <section>
        <SectionHeader title="Continue Learning" linkTo="/library" />
        <div className="flex gap-4 overflow-x-auto snap-x scrollbar-hide pb-2 px-4">
          {[1, 2].map((i) => (
            <Link key={i} to="/courses/1" className="block min-w-[280px] max-w-[300px] snap-center shrink-0">
              <Card className="shadow-sm hover:border-[var(--color-primary)] transition-colors h-full">
                <CardContent className="p-4 flex gap-4 h-full">
                    <div className="h-16 w-16 bg-gray-100 rounded-xl flex items-center justify-center shrink-0 relative overflow-hidden">
                        <PlayCircle className="h-8 w-8 text-gray-400 absolute z-10" />
                    </div>
                    <div className="flex flex-col justify-between flex-1">
                        <div>
                            <h3 className="text-sm font-bold line-clamp-1 leading-snug">Rajasthan History & Culture Part {i+3}</h3>
                            <p className="text-[11px] text-[var(--color-muted-foreground)] mt-0.5 font-medium">RAS Prep Batch 2026</p>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                            <div className="h-1.5 flex-1 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-[var(--color-primary)] w-[65%] rounded-full opacity-90"></div>
                            </div>
                            <span className="text-[10px] font-bold">65%</span>
                        </div>
                    </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. Live Classes */}
      <section>
        <SectionHeader title="Live Classes" linkTo="/courses" />
        <div className="flex gap-4 overflow-x-auto snap-x scrollbar-hide pb-2 px-4">
          {[1, 2, 3].map((i) => (
            <Link key={i} to="/courses/1" className="block min-w-[260px] snap-center shrink-0">
              <Card className="overflow-hidden shadow-sm hover:border-[var(--color-primary)] transition-colors">
                <div className="h-28 bg-gray-900 border-b relative flex items-center justify-center">
                  <PlayCircle className="h-10 w-10 text-white/50" />
                  <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 animate-pulse">
                     <div className="h-1.5 w-1.5 bg-white rounded-full"></div>
                     LIVE
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] font-medium px-1.5 py-0.5 rounded backdrop-blur-sm">
                     <Users className="h-3 w-3 inline mr-1" /> 1.2k watching
                  </div>
                </div>
                <CardContent className="p-3">
                  <h3 className="text-sm font-bold leading-tight line-clamp-2 mb-1">
                    Maths: Percentage Concepts & Short Tricks
                  </h3>
                  <p className="text-[11px] text-gray-500 flex items-center gap-1 font-medium mt-1.5">
                    <User className="h-3 w-3" /> By Rakesh Sir
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Test Series */}
      <section>
         <SectionHeader title="Test Series" linkTo="/test-series" />
         <div className="px-4 grid gap-3">
            {[1, 2].map((i) => (
               <Card key={i} className="hover:bg-gray-50 transition-colors shadow-sm">
                  <div className="p-4 flex items-center gap-4">
                     <div className="h-12 w-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                        <FileText className="h-5 w-5" />
                     </div>
                     <div className="flex-1">
                        <h3 className="text-sm font-bold">LDC Full Length Mock {i}</h3>
                        <p className="text-[11px] text-[var(--color-muted-foreground)] mt-0.5 font-medium">150 Qs • 180 Mins</p>
                     </div>
                     <Button variant="outline" size="sm" className="h-8 text-xs font-semibold px-4 rounded-full border-gray-300" asChild>
                        <Link to={`/test-series/${i}/attempt`}>Attempt</Link>
                     </Button>
                  </div>
               </Card>
            ))}
         </div>
      </section>

      {/* 4. Current Affairs */}
      <section>
        <SectionHeader title="Current Affairs" linkTo="/current-affairs" />
        <div className="flex gap-3 overflow-x-auto snap-x scrollbar-hide pb-2 px-4">
          {["Daily PDF: 20 June", "Weekly Recap: June", "Monthly Digest: May"].map((title, i) => (
             <Link key={i} to="/current-affairs" className="block outline-none">
             <Card className="min-w-[150px] snap-center shrink-0 shadow-sm border-[var(--color-border)] hover:border-gray-400 transition-colors cursor-pointer">
                <CardContent className="p-4 text-center flex flex-col items-center gap-3">
                   <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                     <Calendar className="h-5 w-5" />
                   </div>
                   <div>
                     <h3 className="text-xs font-bold leading-tight">{title}</h3>
                     <p className="text-[10px] font-medium text-gray-500 mt-1">PDF & Quiz</p>
                   </div>
                </CardContent>
             </Card>
             </Link>
          ))}
        </div>
      </section>

      {/* 5. Quick Actions: Performance & Downloads */}
      <section className="px-4 grid grid-cols-2 gap-3">
         <Link to="/test-series" className="block outline-none">
           <Card className="hover:bg-gray-50 hover:border-gray-300 transition-all cursor-pointer shadow-sm h-full">
              <CardContent className="p-4 flex flex-col items-center justify-center gap-2 text-center h-full">
                 <div className="bg-purple-100 p-2.5 rounded-full text-purple-600">
                    <BarChart className="h-5 w-5" />
                 </div>
                 <h3 className="text-[13px] font-bold mt-1 text-gray-900">My Performance</h3>
                 <p className="text-[10px] text-gray-500 font-medium">View detailed analytics</p>
              </CardContent>
           </Card>
         </Link>
         <Link to="/downloads" className="block outline-none">
           <Card className="hover:bg-gray-50 hover:border-gray-300 transition-all cursor-pointer shadow-sm h-full">
              <CardContent className="p-4 flex flex-col items-center justify-center gap-2 text-center h-full">
                 <div className="bg-teal-100 p-2.5 rounded-full text-teal-600">
                    <Download className="h-5 w-5" />
                 </div>
                 <h3 className="text-[13px] font-bold mt-1 text-gray-900">Downloads</h3>
                 <p className="text-[10px] text-gray-500 font-medium">Offline videos & PDFs</p>
              </CardContent>
           </Card>
         </Link>
      </section>

      {/* 6. Community Updates */}
      <section>
        <SectionHeader title="Community Updates" linkTo="/community" />
        <div className="px-4 space-y-3">
            <Link to="/community" className="block outline-none">
              <Card className="shadow-sm hover:border-[var(--color-primary)] transition-colors">
                 <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                       <div className="h-10 w-10 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-sm font-bold text-[var(--color-primary-foreground)]">
                          UT
                       </div>
                       <div>
                          <div className="text-sm font-bold leading-tight text-gray-900">Utkarsh Team</div>
                          <div className="text-[11px] font-medium text-gray-500">2 hours ago</div>
                       </div>
                    </div>
                    <p className="text-[13px] text-gray-800 font-medium leading-relaxed">
                       The admit cards for Rajasthan CET Junior Accountant are out now! Download from the official portal and let us know your exam centers below. Best of luck! 🎯
                    </p>
                    <div className="mt-4 flex items-center gap-5 text-[11px] text-gray-500 font-semibold border-t pt-3">
                       <span className="flex items-center gap-1.5 hover:text-gray-900 transition-colors">
                         <span className="text-base">👍</span> 245 Likes
                       </span>
                       <span className="flex items-center gap-1.5 hover:text-gray-900 transition-colors">
                         <span className="text-base">💬</span> 42 Comments
                       </span>
                    </div>
                 </CardContent>
              </Card>
            </Link>
        </div>
      </section>
      
      {/* 7. Recent Notifications */}
      <section>
        <SectionHeader title="Recent Notifications" showAll={false} />
        <div className="px-4 space-y-3">
            {[1, 2].map((i) => (
                <Link key={i} to={`/notifications/${i}`} className="block outline-none">
                  <div className="flex gap-3 items-start p-3 bg-white rounded-xl border border-[var(--color-border)] hover:border-gray-300 transition-all shadow-sm">
                     <div className="mt-0.5 bg-amber-50 p-2 rounded-full text-amber-600 shrink-0">
                        <Bell className="h-4 w-4" />
                     </div>
                     <div className="flex-1">
                        <h4 className="text-sm font-bold tracking-tight text-gray-900">New Quiz Added</h4>
                        <p className="text-xs text-gray-600 mt-0.5 font-medium leading-snug">Rajasthan Polity Quiz {i+13} has been added to your Library.</p>
                        <p className="text-[10px] font-semibold text-gray-400 mt-1.5">2 hours ago</p>
                     </div>
                  </div>
                </Link>
            ))}
            <Button variant="outline" className="w-full mt-2 font-semibold bg-white" asChild>
               <Link to="/notifications">View All Notifications</Link>
            </Button>
        </div>
      </section>

    </div>
    </PullToRefresh>
  );
}
