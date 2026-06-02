import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Download, Video, FileText, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "../components/ui/card";

export default function Downloads() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-20">
      <header className="sticky top-0 z-40 bg-[var(--color-primary)] text-white shadow-md">
        <div className="flex items-center gap-3 px-4 h-14">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-white/20 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex flex-col">
            <h1 className="text-lg font-bold font-heading leading-tight">Downloads</h1>
            <span className="text-[10px] font-medium text-white/80">3.2 GB Used • 12 Files</span>
          </div>
        </div>
      </header>

      <main className="flex-1 p-3 sm:p-4 max-w-2xl mx-auto w-full space-y-3 pt-4">
        {[1, 2].map((i) => (
          <Link key={i} to={`/courses/1/video/v${i}`} className="block group outline-none">
            <Card className="shadow-sm border-gray-200 group-hover:border-[var(--color-primary)] group-hover:shadow transition-all">
              <CardContent className="p-3 flex gap-4 items-center">
                 <div className="h-14 w-20 bg-gray-200 rounded shrink-0 relative flex items-center justify-center">
                    <Video className="h-5 w-5 text-gray-500 absolute z-10" />
                    <div className="absolute inset-0 bg-black/5"></div>
                    <div className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1 rounded font-medium z-10">45:20</div>
                 </div>
                 <div className="flex-1">
                    <h3 className="font-bold text-sm text-gray-900 leading-tight line-clamp-1">Science & Tech Lec {i}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <CheckCircle2 className="h-3 w-3 text-green-500" />
                      <span className="text-[10px] text-gray-500 font-medium">Downloaded • 250 MB</span>
                    </div>
                 </div>
              </CardContent>
            </Card>
          </Link>
        ))}

        {[1, 2].map((i) => (
          <Link key={`pdf${i}`} to={`/courses/1/pdf/pdf${i}`} className="block group outline-none">
            <Card className="shadow-sm border-gray-200 group-hover:border-[var(--color-primary)] group-hover:shadow transition-all mt-3">
              <CardContent className="p-3 flex gap-4 items-center">
                 <div className="h-12 w-12 bg-red-50 text-red-500 rounded shrink-0 flex items-center justify-center">
                    <FileText className="h-5 w-5" />
                 </div>
                 <div className="flex-1">
                    <h3 className="font-bold text-sm text-gray-900 leading-tight line-clamp-1">Geography Notes Unit {i}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <CheckCircle2 className="h-3 w-3 text-green-500" />
                      <span className="text-[10px] text-gray-500 font-medium">Downloaded • 2.4 MB</span>
                    </div>
                 </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </main>
    </div>
  );
}
