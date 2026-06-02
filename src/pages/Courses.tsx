import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Users, Star, Lock, CheckCircle } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { useAuth } from "../lib/AuthContext";
import { cn } from "../lib/utils";

export default function Courses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/courses")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCourses(data);
        }
      })
      .catch((err) => console.error("Error loaded courses:", err));
  }, []);

  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-20">
      <main className="flex-1 p-4 max-w-3xl mx-auto w-full space-y-4 pt-6">
         <div className="relative mb-4">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
           <input 
             type="text" 
             placeholder="Search courses..." 
             value={search}
             onChange={(e) => setSearch(e.target.value)}
             className="w-full bg-white border border-[var(--color-border)] text-gray-900 rounded-xl pl-10 pr-4 h-11 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] text-sm font-medium shadow-sm"
           />
         </div>
         {filteredCourses.map((course) => {
            const courseIdStr = String(course.id);
            const isEnrolled = user?.enrolledCourses?.includes(courseIdStr) || false;
            return (
              <Link key={course.id} to={`/courses/${course.id}`} className="block">
                 <Card className="overflow-hidden hover:border-[var(--color-primary)] transition-colors shadow-sm bg-white">
                    <div className="h-32 bg-gray-200 relative">
                       <img src={course.thumbnail_url || `https://placehold.co/600x200/2563eb/ffffff?text=${encodeURIComponent(course.title)}`} alt={course.title} className="w-full h-full object-cover" />
                       <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded">
                          {course.category || "Interactive"}
                       </div>
                       <div className="absolute top-2 right-2">
                          {isEnrolled ? (
                             <span className="bg-green-500/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1">
                                <CheckCircle className="h-3 w-3" /> Purchased
                             </span>
                          ) : (
                             <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1">
                                <Lock className="h-3 w-3" /> Locked
                             </span>
                          )}
                       </div>
                    </div>
                    <CardContent className="p-4">
                       <h2 className="font-bold text-lg leading-tight mb-2 text-gray-900">{course.title}</h2>
                       <div className="flex items-center gap-4 text-xs font-medium text-gray-500 mb-4">
                          <div className="flex items-center gap-1"><Users className="h-4 w-4" /> {course.enrolled_count || "0"} Students</div>
                          <div className="flex items-center gap-1 text-amber-500"><Star className="h-4 w-4 fill-amber-500" /> {course.rating || "4.8"}</div>
                       </div>
                       <div className="flex items-center justify-between mt-auto">
                          <div className="flex gap-2 items-baseline">
                             <span className="font-black text-xl text-gray-950">₹{course.price}</span>
                             {course.old_price && <span className="text-sm text-gray-400 line-through font-medium">₹{course.old_price}</span>}
                          </div>
                          {isEnrolled ? (
                             <Button className="font-bold px-6 bg-green-500 hover:bg-green-600 border-green-600 text-white">Start Learning</Button>
                          ) : (
                             <Button className="font-bold px-6">Buy Course</Button>
                          )}
                       </div>
                    </CardContent>
                 </Card>
              </Link>
            );
         })}
      </main>
    </div>
  );
}
