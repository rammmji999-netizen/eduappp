import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Search, Bell, Menu, ArrowLeft, User } from "lucide-react";
import { Button } from "../ui/button";

interface HeaderProps {
  onOpenMenu?: () => void;
}

export function Header({ onOpenMenu }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  
  const isHome = location.pathname === "/";

  const getPageTitle = (path: string) => {
    if (path.startsWith("/courses/")) return "Course Details";
    if (path.startsWith("/store/")) return "Product Info";
    if (path === "/library") return "My Library";
    if (path === "/courses") return "Courses";
    if (path === "/store") return "Store";
    if (path === "/community") return "Feed";
    if (path === "/profile") return "Profile";
    if (path === "/dashboard") return "Dashboard";
    if (path === "/test-series") return "Test Series";
    if (path === "/cart") return "Cart";
    if (path === "/notifications") return "Notifications";
    if (path === "/settings") return "Settings";
    if (path === "/support") return "Help & Support";
    return "";
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--color-border)] bg-[var(--color-card)] shadow-sm h-14 sm:h-16">
      <div className="container mx-auto flex h-full items-center justify-between px-4">
        {isHome ? (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="-ml-2 h-10 w-10 md:hidden" onClick={onOpenMenu}>
              <Menu className="h-6 w-6 text-[var(--color-foreground)]" />
            </Button>
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-[var(--color-primary)] p-1.5 rounded-lg hidden sm:flex">
                <BookOpen className="h-4 w-4 text-[var(--color-primary-foreground)]" />
              </div>
              <span className="text-lg sm:text-xl font-heading font-bold tracking-tight text-[var(--color-foreground)]">STUDY 24/7</span>
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-1 sm:gap-3">
             <Button variant="ghost" size="icon" className="-ml-2 h-10 w-10 md:hidden" onClick={() => navigate(-1)}>
               <ArrowLeft className="h-6 w-6 text-[var(--color-foreground)]" />
             </Button>
             {/* Desktop hidden sidebar toggle placeholder */}
             <Button variant="ghost" size="icon" className="-ml-2 h-10 w-10 hidden md:flex" onClick={onOpenMenu}>
                <Menu className="h-5 w-5" />
             </Button>
             <h1 className="text-lg font-heading font-semibold text-[var(--color-foreground)] truncate max-w-[160px] sm:max-w-xs">
               {getPageTitle(location.pathname)}
             </h1>
          </div>
        )}

        <div className="flex items-center gap-1 sm:gap-4">
          <Button variant="ghost" size="icon" className="md:hidden h-10 w-10">
            <Search className="h-5 w-5 text-[var(--color-foreground)]" />
          </Button>

          {/* Desktop Nav Search */}
          <div className="hidden md:flex relative mr-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-foreground)]" />
            <input
              type="text"
              placeholder="Search courses..."
              className="h-10 w-[240px] lg:w-[320px] rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition-all"
            />
          </div>

          <Button variant="ghost" size="icon" asChild className="h-10 w-10 relative">
            <Link to="/notifications">
              <Bell className="h-5 w-5 text-[var(--color-foreground)]" />
              {/* Notification badge dot */}
              <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-red-500 border border-[var(--color-card)]"></span>
            </Link>
          </Button>

          <Button className="hidden sm:inline-flex font-semibold text-sm rounded-xl px-6" asChild>
            <Link to="/auth/login">Login</Link>
          </Button>
          
          <Link to="/profile" className="sm:hidden h-7 w-7 ml-1 rounded-full bg-[var(--color-muted)] flex items-center justify-center overflow-hidden border border-[var(--color-border)]">
             <User className="h-4 w-4 text-[var(--color-muted-foreground)]" />
          </Link>
        </div>
      </div>
    </header>
  );
}
