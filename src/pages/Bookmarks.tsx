import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Bookmark, FileText, PlayCircle } from "lucide-react";
import { Card, CardContent } from "../components/ui/card";

export default function Bookmarks() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-20">
      <header className="sticky top-0 z-40 bg-[var(--color-primary)] text-white shadow-md">
        <div className="flex items-center gap-3 px-4 h-14">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-white/20 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-bold font-heading">Bookmarks</h1>
        </div>
      </header>

      <main className="flex-1 p-3 sm:p-4 max-w-2xl mx-auto w-full space-y-3 pt-4">
        {[1, 2, 3].map((i) => (
          <Link key={i} to={`/courses/1/video/v${i}`} className="block group outline-none">
            <Card className="shadow-sm border-gray-200 group-hover:border-[var(--color-primary)] group-hover:shadow transition-all">
              <CardContent className="p-4 flex gap-4">
                 <div className="h-16 w-24 bg-gray-200 rounded-lg shrink-0 relative flex items-center justify-center overflow-hidden">
                    <PlayCircle className="h-6 w-6 text-gray-400 absolute z-10" />
                    <div className="absolute inset-0 bg-black/10"></div>
                 </div>
                 <div className="flex-1 flex flex-col justify-between">
                    <div>
                       <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-gray-900 leading-tight line-clamp-1">History of Mewar - Important Facts</h3>
                          <Bookmark className="h-4 w-4 text-[var(--color-primary)] fill-[var(--color-primary)] shrink-0" />
                       </div>
                       <p className="text-[11px] text-gray-500 mt-1">Rajasthan Art & Culture</p>
                    </div>
                    <div className="text-[10px] font-bold text-gray-400 mt-2">Bookmarked on 12 June 2026</div>
                 </div>
              </CardContent>
            </Card>
          </Link>
        ))}

        <Link to="/courses/ca/pdf/d1" className="block group outline-none">
          <Card className="shadow-sm border-gray-200 group-hover:border-[var(--color-primary)] group-hover:shadow transition-all mt-3">
            <CardContent className="p-4 flex gap-4">
               <div className="h-16 w-16 bg-red-50 text-red-500 rounded-lg shrink-0 flex items-center justify-center">
                  <FileText className="h-6 w-6" />
               </div>
               <div className="flex-1 flex flex-col justify-between">
                  <div>
                     <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-gray-900 leading-tight line-clamp-1">Current Affairs - May 2026</h3>
                        <Bookmark className="h-4 w-4 text-[var(--color-primary)] fill-[var(--color-primary)] shrink-0" />
                     </div>
                     <p className="text-[11px] text-gray-500 mt-1">Monthly Magazine PDF</p>
                  </div>
                  <div className="text-[10px] font-bold text-gray-400 mt-2">Bookmarked on 10 June 2026</div>
               </div>
            </CardContent>
          </Card>
        </Link>
      </main>
    </div>
  );
}
