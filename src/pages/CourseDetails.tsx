import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, PlayCircle, FileText, ChevronDown, ChevronUp, Folder, Lock, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";
import { useAuth } from "../lib/AuthContext";

export default function CourseDetails() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const idStr = courseId || "1";
  const [courseData, setCourseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({});
  const [showLockPrompt, setShowLockPrompt] = useState(false);

  const [activeSegment, setActiveSegment] = useState<"syllabus" | "overview">("syllabus");

  // Authenticated enrollment check
  const isEnrolled = user?.enrolledCourses?.includes(idStr) || false;

  useEffect(() => {
    setLoading(true);
    fetch(`/api/courses/${idStr}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          setCourseData(data);
          // Auto expand first items for intuitive layout
          if (data.subjects && data.subjects.length > 0) {
            const firstSubId = String(data.subjects[0].id);
            setExpandedSubjects({ [firstSubId]: true });
            if (data.subjects[0].chapters && data.subjects[0].chapters.length > 0) {
              const firstChId = String(data.subjects[0].chapters[0].id);
              setExpandedChapters({ [firstChId]: true });
            }
          }
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loaded course:", err);
        setLoading(false);
      });
  }, [idStr]);

  const toggleSubject = (id: string) => {
    setExpandedSubjects(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleChapter = (id: string) => {
    setExpandedChapters(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLectureItemClick = (e: React.MouseEvent, type: string, lectureId: string) => {
    if (!isEnrolled) {
      e.preventDefault();
      // Block navigation and trigger premium alert lock
      setShowLockPrompt(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-gray-500 font-bold gap-2">
        <Loader2 className="h-8 w-8 text-[var(--color-primary)] animate-spin" />
        <span className="text-sm">Retrieving study database...</span>
      </div>
    );
  }

  if (!courseData) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-6 text-center">
        <h3 className="font-bold text-lg text-gray-900">Batch Not Found</h3>
        <p className="text-sm text-gray-400 mt-2">The requested course catalog is currently unavailable in database.</p>
        <Button onClick={() => navigate("/courses")} className="mt-4 font-bold text-xs">Return to Courses</Button>
      </div>
    );
  }

  const subjects = courseData.subjects || [];

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-32">
      {/* Course Banner */}
      <div className="bg-white border-b p-4 shadow-sm relative overflow-hidden">
         <div className="max-w-3xl mx-auto flex gap-2 items-center justify-between">
           <div className="flex items-center gap-2">
             <button onClick={() => navigate("/courses")} className="p-1 hover:bg-gray-100 rounded-lg mr-1 text-gray-600">
               <ArrowLeft className="h-5 w-5" />
             </button>
             <div>
               <h2 className="text-base font-black font-heading leading-tight text-gray-900 mb-0.5">
                  {courseData.title}
               </h2>
               <p className="text-xs text-gray-500 font-medium">By {courseData.instructor || "Utkarsh Team"}</p>
             </div>
           </div>
           <div>
              {isEnrolled ? (
                <div className="bg-green-100 text-green-700 rounded-full px-2.5 py-1 text-xs font-black flex items-center gap-1.5 border border-green-200 shrink-0">
                   <CheckCircle className="h-3.5 w-3.5" /> Enrolled
                </div>
              ) : (
                <div className="bg-amber-100 text-amber-700 rounded-full px-2.5 py-1 text-xs font-black flex items-center gap-1.5 border border-amber-200 shrink-0">
                   <Lock className="h-3 w-3" /> Locked
                </div>
              )}
           </div>
         </div>
      </div>

      <main className="flex-1 p-3 sm:p-4 max-w-3xl mx-auto w-full">
         
         {/* Segment Selector */}
         <div className="flex gap-2 p-1 bg-white border border-gray-200 rounded-xl mb-4 shadow-xs">
            <button 
               onClick={() => setActiveSegment("syllabus")}
               className={cn(
                  "flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2",
                  activeSegment === "syllabus" ? "bg-[var(--color-primary)] text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
               )}
            >
               <Folder className="h-4 w-4" /> Syllabus
            </button>
            <button 
               onClick={() => setActiveSegment("overview")}
               className={cn(
                  "flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2",
                  activeSegment === "overview" ? "bg-[var(--color-primary)] text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
               )}
            >
               <FileText className="h-4 w-4" /> Overview
            </button>
         </div>

         {/* Lock warning modal/popup inline */}
         {showLockPrompt && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4 shadow-sm flex flex-col gap-3">
               <div>
                  <h4 className="font-bold text-sm text-amber-800 flex items-center gap-2">
                    <Lock className="h-4 w-4" /> This Study Material is Locked
                  </h4>
                  <p className="text-xs text-amber-700 mt-1 font-medium leading-relaxed">
                    To view videos, notes PDFs, and participate in active test sets, you must subscribe to the course batch. Get access instantly by purchasing.
                  </p>
               </div>
               <div className="flex gap-2">
                  <Button size="sm" onClick={() => navigate(`/checkout?courseId=${idStr}`)} className="font-bold text-xs">Buy Course</Button>
                  <Button variant="ghost" size="sm" onClick={() => setShowLockPrompt(false)} className="text-xs font-bold text-gray-500 hover:text-gray-700">Dismiss</Button>
               </div>
            </div>
         )}

         {activeSegment === "syllabus" ? (
            /* Course Outline Folder Tree */
            <div className="space-y-4">
               {subjects.length === 0 ? (
                  <div className="text-center bg-white border rounded-xl p-8 text-gray-400 font-bold text-xs">
                     Syllabus folders are being populated. Check back shortly.
                  </div>
               ) : (
                  subjects.map((subject: any) => {
                     const subjectIdStr = String(subject.id);
                     const isSubjectExpanded = expandedSubjects[subjectIdStr] || false;
                     const chapters = subject.chapters || [];
                     return (
                        <div key={subject.id} className="bg-white rounded-xl shadow-sm border border-[var(--color-border)] overflow-hidden">
                           <button 
                              onClick={() => toggleSubject(subjectIdStr)}
                              className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 flex items-center justify-between transition-colors text-left border-b focus:outline-none"
                           >
                              <div className="flex items-center gap-3">
                                 <Folder className="h-5 w-5 text-amber-500 fill-amber-100" />
                                 <span className="font-bold text-gray-900">{subject.title}</span>
                              </div>
                              {isSubjectExpanded ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
                           </button>

                           {isSubjectExpanded && (
                              <div className="divide-y divide-gray-100 bg-white">
                                 {chapters.length === 0 ? (
                                    <p className="text-xs text-gray-400 p-4 pl-10 italic">Empty subject Chapters.</p>
                                 ) : (
                                    chapters.map((chapter: any) => {
                                       const chapterIdStr = String(chapter.id);
                                       const isChapterExpanded = expandedChapters[chapterIdStr] || false;
                                       const lectures = chapter.lectures || [];
                                       return (
                                          <div key={chapter.id}>
                                             <button 
                                                onClick={() => toggleChapter(chapterIdStr)}
                                                className="w-full px-4 py-2.5 flex items-center justify-between text-left pl-10 hover:bg-gray-50 transition-colors focus:outline-none"
                                             >
                                                <span className="font-semibold text-sm text-gray-800">{chapter.title}</span>
                                                {isChapterExpanded ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
                                             </button>

                                             {isChapterExpanded && (
                                                <div className="bg-gray-50/50 pb-2 pt-1 border-t border-dashed">
                                                   {lectures.length === 0 ? (
                                                      <p className="text-[11px] text-gray-400 p-2 pl-12">No uploaded lecture contents.</p>
                                                   ) : (
                                                      lectures.map((lecture: any) => {
                                                         const href = lecture.type === 'video' 
                                                            ? `/courses/${idStr}/video/${lecture.id}` 
                                                            : `/courses/${idStr}/pdf/${lecture.id}`;
                                                         
                                                         return (
                                                            <Link 
                                                               key={lecture.id} 
                                                               to={isEnrolled ? href : "#"}
                                                               onClick={(e) => handleLectureItemClick(e, lecture.type, lecture.id)}
                                                               className="flex items-center gap-3 px-4 py-2.5 pl-12 hover:bg-white transition-colors"
                                                            >
                                                               {lecture.type === 'video' ? (
                                                                  <PlayCircle className="h-5 w-5 text-blue-500 shrink-0" />
                                                               ) : (
                                                                  <FileText className="h-5 w-5 text-red-500 shrink-0" />
                                                               )}
                                                               <div className="flex-1 flex justify-between items-center pr-2">
                                                                  <div>
                                                                     <div className="text-sm font-medium text-gray-900 leading-snug">{lecture.title}</div>
                                                                     <div className="text-[10px] text-gray-500 font-bold mt-0.5">{lecture.duration}</div>
                                                                  </div>
                                                                  {!isEnrolled && <Lock className="h-3.5 w-3.5 text-gray-300 ml-2" />}
                                                               </div>
                                                            </Link>
                                                         );
                                                      })
                                                   )}
                                                </div>
                                             )}
                                          </div>
                                       );
                                    })
                                 )}
                              </div>
                           )}
                        </div>
                     );
                  })
               )}
            </div>
         ) : (
            /* Overview Tab Content */
            <div className="space-y-6">
              {/* Batch Features */}
              <div className="bg-white rounded-xl shadow-sm border p-4">
                 <h3 className="font-bold text-sm text-gray-900 mb-4 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" /> Batch Key Features
                 </h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {courseData.features && (Array.isArray(courseData.features) 
                      ? courseData.features 
                      : (() => {
                          try {
                            return JSON.parse(courseData.features || "[]");
                          } catch (e) {
                            return (courseData.features || "").split(',').map((s: string) => s.trim()).filter(Boolean);
                          }
                        })()
                    ).map((feature: string, idx: number) => (
                       <div key={idx} className="flex items-center gap-2 text-xs text-gray-700 font-medium bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                          <div className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]"></div>
                          {feature}
                       </div>
                    ))}
                 </div>
              </div>

              {/* Course Benefits */}
              <div className="bg-white rounded-xl shadow-sm border p-4">
                 <h3 className="font-bold text-sm text-gray-900 mb-3">What you will learn</h3>
                 <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">
                    {courseData.benefits || "Comprehensive coverage of all syllabus topics with regular doubt sessions and mock tests."}
                 </p>
              </div>

              {/* Requirements */}
              <div className="bg-white rounded-xl shadow-sm border p-4">
                 <h3 className="font-bold text-sm text-gray-900 mb-3">Target Requirements</h3>
                 <p className="text-xs text-gray-600 leading-relaxed">
                    {courseData.requirements || "- Eligibility: Rajasthan Graduate/Secondary Level\n- Basic understanding of General Knowledge\n- Passion to succeed in competitive exams"}
                 </p>
              </div>

              {/* Faculty Info */}
              <div className="bg-white rounded-xl shadow-sm border p-4">
                 <h3 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
                    <Folder className="h-4 w-4 text-amber-500" /> Expert Faculty
                 </h3>
                 <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center text-lg shadow-inner">👨‍🏫</div>
                    <div>
                       <p className="text-sm font-bold text-gray-900">{courseData.faculty || "Utkarsh Senior Faculty Team"}</p>
                       <p className="text-xs text-gray-500 font-medium">10+ Years Teaching Experience</p>
                    </div>
                 </div>
              </div>
            </div>
         )}
      </main>

      {/* Sticky Bottom Action Bar — REQUIRED FIX FOR MISSING ACTIONS BTN */}
      <div className="fixed bottom-0 left-0 right-0 p-3 bg-white border-t border-[var(--color-border)] shadow-[0_-4px_10px_rgba(0,0,0,0.05)] z-40 flex justify-center">
         <div className="flex w-full max-w-2xl gap-3">
            {!isEnrolled ? (
              <>
                 <div className="flex flex-col justify-center px-4">
                    <span className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider">Course Price</span>
                    <span className="text-xl font-black text-gray-950">₹{courseData.price}</span>
                 </div>
                 <Button 
                    className="flex-1 h-12 text-base font-bold bg-[var(--color-primary)] hover:bg-blue-700 text-white rounded-xl shadow-sm filter saturate-105"
                    onClick={() => navigate(`/checkout?courseId=${idStr}`)}
                  >
                     Buy Now
                  </Button>
              </>
            ) : (
              <Button 
                 variant="secondary"
                 className="w-full h-12 text-base font-bold bg-green-500 hover:bg-green-600 text-white rounded-xl border-green-600 shadow-sm"
                 onClick={() => {
                    const firstSubject = subjects[0];
                    const firstChapter = firstSubject?.chapters?.[0];
                    const firstLecture = firstChapter?.lectures?.[0];
                    if (firstLecture) {
                       navigate(`/courses/${idStr}/${firstLecture.type}/${firstLecture.id}`);
                    } else {
                       alert("Enjoy your course! Use the syllabus outlines above to click and start study contents.");
                    }
                 }}
              >
                 Start Learning
              </Button>
            )}
         </div>
      </div>
    </div>
  );
}
