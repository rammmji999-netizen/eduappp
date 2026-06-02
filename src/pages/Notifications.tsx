import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, PlayCircle, FileText, Radio, Newspaper, CheckCheck, Circle } from "lucide-react";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";
import { PullToRefresh } from "../components/PullToRefresh";

const TABS = ["All", "Video", "Test", "Live", "News"];

export default function Notifications() {
  const [activeTab, setActiveTab] = useState("All");
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const filteredNotifications = activeTab === "All" 
    ? notifications 
    : notifications.filter(n => n.type === activeTab);

  const handleMarkAllRead = async () => {
    // In a real app we'd have an API, here we iterate
    const unread = notifications.filter(n => !n.is_read);
    for (const n of unread) {
       await fetch(`/api/notifications/${n.id}/read`, { method: 'POST' });
    }
    fetchNotifications();
  };

  const markRead = async (id: number) => {
    await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
    fetchNotifications();
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "Video": return <PlayCircle className="h-5 w-5 text-blue-500" />;
      case "Test": return <FileText className="h-5 w-5 text-green-500" />;
      case "Live": return <Radio className="h-5 w-5 text-red-500" />;
      case "News": return <Newspaper className="h-5 w-5 text-purple-500" />;
      default: return <Bell className="h-5 w-5 text-[var(--color-primary)]" />;
    }
  };

  return (
    <PullToRefresh onRefresh={fetchNotifications} className="flex flex-col min-h-[100dvh] bg-gray-50 pb-20">
      {/* Tabs */}
      <div className="sticky top-0 z-30 bg-white border-b border-[var(--color-border)] shadow-[0_4px_6px_-6px_rgba(0,0,0,0.1)]">
        <div className="flex overflow-x-auto scrollbar-hide px-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors border-b-2",
                activeTab === tab 
                  ? "border-[var(--color-primary)] text-[var(--color-primary)]" 
                  : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 p-3 sm:p-4 max-w-2xl mx-auto w-full space-y-2">
        <div className="flex items-center justify-between px-1 mb-2">
          <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">All activities & results</span>
          <Button variant="ghost" size="sm" onClick={handleMarkAllRead} className="text-[var(--color-primary)] font-bold text-xs flex gap-1.5 items-center h-8 px-2 rounded-lg hover:bg-blue-50/60">
             <CheckCheck className="h-4 w-4" /> Mark All Read
          </Button>
        </div>
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-20 px-6">
            <div className="h-20 w-20 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-4">
              <Bell className="h-10 w-10 text-gray-200" />
            </div>
            <h3 className="text-gray-900 font-bold">No notifications yet</h3>
            <p className="text-gray-500 text-sm mt-1">We'll alert you when something important happens.</p>
          </div>
        ) : (
          filteredNotifications.map((notification) => (
            <div 
              key={notification.id} 
              onClick={() => {
                markRead(notification.id);
                // Smart Routing
                if (notification.target_type === 'course' && notification.target_id) {
                  navigate(`/courses/${notification.target_id}`);
                } else if (notification.target_type === 'book' && notification.target_id) {
                  navigate(`/books/${notification.target_id}`);
                } else if (notification.category === 'PDF') {
                  navigate('/downloads');
                } else if (notification.category === 'Test') {
                  navigate('/test-series');
                } else if (notification.category === 'Community' || notification.category === 'Broadcast') {
                  navigate('/community');
                } else {
                  navigate('/community');
                }
              }}
              className={cn(
                "flex items-start gap-4 p-4 rounded-xl border transition-colors cursor-pointer",
                notification.is_read ? "bg-white border-[var(--color-border)]" : "bg-blue-50/50 border-blue-100 shadow-sm"
              )}
            >
              <div className="mt-1 h-10 w-10 shrink-0 bg-white shadow-sm rounded-full flex items-center justify-center relative">
                {getTypeIcon(notification.type)}
                {!notification.is_read && <div className="absolute top-0 right-0 h-2.5 w-2.5 bg-[var(--color-primary)] rounded-full border-2 border-white"></div>}
              </div>
              <div className="flex-1">
                <h3 className={cn("text-sm leading-tight", notification.is_read ? "font-semibold text-gray-800" : "font-bold text-gray-900")}>
                  {notification.title}
                </h3>
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">{notification.description}</p>
                <div className="text-[10px] text-gray-400 font-bold mt-2 uppercase tracking-wide">
                  {notification.time_label || 'Just now'}
                </div>
              </div>
            </div>
          ))
        )}
      </main>
    </PullToRefresh>
  );
}
