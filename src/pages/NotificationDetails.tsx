import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Bell, PlayCircle, FileText, Radio, Newspaper, Calendar } from "lucide-react";
import { Button } from "../components/ui/button";

const initialNotifications = [
  { 
    id: 1, 
    type: "Live", 
    title: "Live Class Started: Rajasthan History", 
    time: "10 mins ago", 
    date: "June 01, 2026", 
    desc: "Join now to start learning about the history of Rajasthan with Rakesh Sir. Today's topic covers the Mewar dynasty.",
    route: "/courses/1/video/l1",
    contentId: "l1"
  },
  { 
    id: 2, 
    type: "Video", 
    title: "New Video Uploaded", 
    time: "2 hours ago", 
    date: "June 01, 2026", 
    desc: "A new video 'Indian Polity: Parliament' has been added to your course 'RAS Foundation'. Watch it now to complete your daily target.",
    route: "/courses/1/video/l2",
    contentId: "l2"
  },
  { 
    id: 3, 
    type: "Test", 
    title: "Mock Test 4 Result Declared", 
    time: "5 hours ago", 
    date: "June 01, 2026", 
    desc: "Check your rank and detailed analysis for Mock Test 4. You scored 184.5 marks out of 300.",
    route: "/test-series/1",
    contentId: "1"
  },
  { 
    id: 4, 
    type: "News", 
    title: "CET 2026 Notification Expected Next Week", 
    time: "1 day ago", 
    date: "May 31, 2026", 
    desc: "Get ready for the highly anticipated Rajasthan CET 2026 notification. The official announcement is expected to be made next week. Stay tuned for further updates.",
    route: "/courses/1",
    contentId: "1"
  },
  { 
    id: 5, 
    type: "Video", 
    title: "Video Downloaded", 
    time: "2 days ago", 
    date: "May 30, 2026", 
    desc: "You have successfully downloaded 'Geography Lecture 12'. You can now watch it offline.",
    route: "/courses/1/video/l4",
    contentId: "l4"
  },
];

export default function NotificationDetails() {
  const { notificationId } = useParams();
  const navigate = useNavigate();

  const id = parseInt(notificationId || "1", 10);
  const notification = initialNotifications.find(n => n.id === id) || initialNotifications[0];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "Video": return <PlayCircle className="h-8 w-8 text-blue-500" />;
      case "Test": return <FileText className="h-8 w-8 text-green-500" />;
      case "Live": return <Radio className="h-8 w-8 text-red-500" />;
      case "News": return <Newspaper className="h-8 w-8 text-purple-500" />;
      default: return <Bell className="h-8 w-8 text-[var(--color-primary)]" />;
    }
  };

  const handleActionClick = () => {
    if (notification.route) {
      console.log(`SMART NOTIFICATION - Directing payload to: ${notification.route} (Content ID: ${notification.contentId})`);
      navigate(notification.route);
    } else {
      navigate(-1);
    }
  };

  const getActionButton = (type: string) => {
    switch (type) {
      case "Video": 
      case "Live": 
        return <Button onClick={handleActionClick} className="w-full font-bold">Watch Now</Button>;
      case "Test": 
        return <Button onClick={handleActionClick} className="w-full font-bold">Take Test / View Details</Button>;
      case "News": 
        return <Button onClick={handleActionClick} className="w-full font-bold">Start Learning Now</Button>;
      default: 
        return <Button onClick={handleActionClick} className="w-full font-bold">Okay</Button>;
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50">
      <header className="sticky top-0 z-40 bg-[var(--color-card)] border-b border-[var(--color-border)] shadow-sm px-4 h-14 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-sm font-bold font-heading">Notification</h1>
      </header>

      <main className="flex-1 p-4 max-w-2xl mx-auto w-full">
         <div className="bg-white border border-[var(--color-border)] shadow-sm rounded-xl p-6 text-center mt-4 relative overflow-hidden">
            {/* Background Icon */}
            <div className="absolute -top-10 -right-10 opacity-5 scale-[2]">
                {getTypeIcon(notification.type)}
            </div>

            <div className="h-16 w-16 bg-gray-50 border border-[var(--color-border)] rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-sm relative z-10">
               {getTypeIcon(notification.type)}
            </div>

            <div className="inline-block px-3 py-1 rounded-full text-xs font-bold tracking-wider mb-4 bg-gray-100 text-gray-600 relative z-10">
               {notification.type.toUpperCase()}
            </div>

            <h2 className="text-xl font-bold font-heading leading-tight mb-3 relative z-10">{notification.title}</h2>
            
            <div className="flex items-center justify-center gap-2 text-xs text-gray-500 font-medium mb-6 relative z-10">
               <Calendar className="h-4 w-4" />
               <span>{notification.date} • {notification.time}</span>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm text-gray-700 leading-relaxed text-left relative z-10">
               {notification.desc}
            </div>

            <div className="mt-8 relative z-10">
               {getActionButton(notification.type)}
            </div>
         </div>
      </main>
    </div>
  );
}
